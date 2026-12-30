#!/usr/bin/env python3
"""
Zero-dependency Gemini API batch generator & auto-publisher for PLAKORO's 64 new exercises:
  - 16 Multiplayer Co-op exercises (CO1-01..CO4-04, Boy + Girl together)
  - 48 School / Clinic Equipment exercises (EQ1-01..EQ4-12, Boy & Girl sets)

Features:
  - Pure Python 3 stdlib + macOS sips (no pip install, no AppleScript, no desktop clicks!)
  - Reads GEMINI_API_KEY from environment variable (never hardcodes keys)
  - Concurrent generation (--workers 3 default) with automatic retry on 503
  - 100% resumable (skips existing JPEGs > 5 KB)
  - Optional --publish --push automatically updates EXTRA_ART_MANIFEST, bumps ?v=N,
    runs node --check, git commits, and pushes live to GitHub Pages!

Quick Start (in Terminal.app):
  export GEMINI_API_KEY="your-key-from-aistudio.google.com"
  cd /Users/anthonychau/.gemini/antigravity/scratch/plakoro-motor-battle
  python3 tools/generate_extra_art_api.py --kind all --genders boy --publish --push
  python3 tools/generate_extra_art_api.py --kind equip --genders girl --publish --push
"""
import argparse
import base64
import concurrent.futures
import glob
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.request

PROJECT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPECS_PATH = os.path.join(PROJECT_DIR, "tools", "extra_art_specs_64.json")
TPL_DIR = os.path.expanduser("~/.gemini/config/skills/pediatric-pt-boardgame-designer/resources/graphic_templates")
BOY_REF = os.path.join(TPL_DIR, "boy_character_standard.jpg")
GIRL_REF = os.path.join(TPL_DIR, "girl_character_standard.jpg")
TPL_STATIC = os.path.join(TPL_DIR, "template_static_mat_posture.jpg")
TPL_WIDE = os.path.join(TPL_DIR, "template_2panel_transition.jpg")
TPL_DYNAMIC = os.path.join(TPL_DIR, "template_dynamic_action.jpg")

DEFAULT_MODEL = "gemini-2.5-flash-image"
MIN_VALID_BYTES = 5000

CHAR_DESC = {
    "boy": (
        "4-5 year old East Asian boy with identical face, short dark-brown spiky-fringed hair, "
        "cheerful focused expression, rosy blush marks, plain sky-blue short-sleeve crew-neck t-shirt, "
        "and solid bright-orange athletic shorts"
    ),
    "girl": (
        "4-5 year old East Asian girl with identical face, dark-brown hair with layered bangs and two neat "
        "compact low pigtails tied with tiny teal hair elastics, cheerful focused expression, rosy blush marks, "
        "plain warm coral-pink short-sleeve crew-neck t-shirt, and solid vibrant teal athletic shorts (NO skirt)"
    ),
}


def load_specs():
    with open(SPECS_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def load_b64(path):
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode("ascii")


def dest_path(folder, ex_id):
    return os.path.join(PROJECT_DIR, "assets", "exercises", folder, f"{ex_id}.jpg")


def is_done(folder, ex_id):
    p = dest_path(folder, ex_id)
    return os.path.exists(p) and os.path.getsize(p) > MIN_VALID_BYTES


def pick_style_template(spec):
    if spec["layout"] == "wide":
        return TPL_WIDE, "2-panel horizontal transition template"
    if spec["footwear"] == "socks":
        return TPL_STATIC, "1:1 floor/mat posture template"
    return TPL_DYNAMIC, "1:1 standing/dynamic action template"


def build_coop_prompt(spec):
    foot_desc = (
        "white mid-calf crew socks ONLY (STRICTLY NO SHOES / NO SNEAKERS on the clinic floor mat)"
        if spec["footwear"] == "socks"
        else "white mid-calf crew socks and white double-strap velcro sneakers"
    )
    layout_desc = (
        "SINGLE_FRAME 1:1 square composition on a pure solid white (#FFFFFF) background"
        if spec["layout"] == "square"
        else "2-PANEL_HORIZONTAL wide 16:9 composition on a continuous pure solid white (#FFFFFF) background with NO border boxes"
    )
    return (
        "Image 1 is the locked BOY CHARACTER REFERENCE. Image 2 is the locked GIRL CHARACTER REFERENCE. "
        "Create a new 2D pediatric physiotherapy visual-cue illustration featuring BOTH children working together "
        "as teammates, matching the EXACT art style, crisp uniform dark-brown/near-black outlines, soft flat "
        "cel-shading, ~3.5-head cute proportions, and pure solid white (#FFFFFF) background of Image 1 and Image 2.\n\n"
        f"[DUAL CHARACTER & OUTFIT LOCK]\n"
        f"- BOY (Image 1): {CHAR_DESC['boy']}, wearing {foot_desc}.\n"
        f"- GIRL (Image 2): {CHAR_DESC['girl']}, wearing {foot_desc}.\n\n"
        f"[LAYOUT & CAMERA] {layout_desc}. Camera angle: {spec['camera']}. Both children visible head-to-toe with generous white margin.\n\n"
        f"[CLINICAL COOPERATIVE EXERCISE — {spec['id']}] {spec['pose_desc']} Support surface: {spec['surface']}.\n\n"
        f"[CLINICAL VISUAL CUES] {spec['cues']}\n\n"
        "[STRICT NEGATIVE CONSTRAINTS] ZERO text, ZERO Chinese or English letters, ZERO numbers, ZERO labels, "
        "ZERO watermarks, ZERO speech bubbles, ZERO frame boxes. NO room background, NO extra unlisted furniture "
        "or toys, NO extra limbs or distorted fingers, NO change to either child's standardized outfit colors."
    )


def build_equip_prompt(spec, gender, style_label):
    foot_desc = (
        "white mid-calf crew socks ONLY (STRICTLY NO SHOES / NO SNEAKERS on the clinic floor mat)"
        if spec["footwear"] == "socks"
        else "white mid-calf crew socks and white double-strap velcro sneakers"
    )
    layout_desc = (
        "SINGLE_FRAME 1:1 square composition on a pure solid white (#FFFFFF) background"
        if spec["layout"] == "square"
        else "2-PANEL_HORIZONTAL wide 16:9 composition on a continuous pure solid white (#FFFFFF) background with NO border boxes"
    )
    return (
        f"Image 1 is the locked CHARACTER REFERENCE. Image 2 is the locked LAYOUT & VISUAL-CUE STYLE REFERENCE ({style_label}). "
        f"Create a new 2D pediatric physiotherapy visual-cue illustration matching the EXACT art style, crisp uniform "
        f"dark-brown/near-black outlines, soft flat cel-shading, ~3.5-head cute proportions, and pure solid white (#FFFFFF) background.\n\n"
        f"[CHARACTER & OUTFIT LOCK] Use the exact {gender.upper()} character from Image 1: {CHAR_DESC[gender]}, "
        f"wearing {foot_desc}. Natural child flexibility interacting clearly with the single clinic prop.\n\n"
        f"[LAYOUT & CAMERA] {layout_desc}. Camera angle: {spec['camera']}. Full body and prop completely visible head-to-toe with generous white margin.\n\n"
        f"[CLINICAL EQUIPMENT EXERCISE — {spec['id']}] {spec['pose_desc']} Support surface: {spec['surface']}.\n\n"
        f"[CLINICAL VISUAL CUES] {spec['cues']}\n\n"
        "[STRICT NEGATIVE CONSTRAINTS] ZERO text, ZERO Chinese or English letters, ZERO numbers, ZERO labels, "
        "ZERO watermarks, ZERO speech bubbles, ZERO frame boxes. NO room background, NO unlisted furniture or toys—"
        "render ONLY the single simple clinic prop described above in matching flat cel-shaded outline style."
    )


def call_gemini_image(api_key, model, prompt, ref1_b64, ref2_b64, aspect_ratio):
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
    payload = {
        "contents": [
            {
                "role": "user",
                "parts": [
                    {"inlineData": {"mimeType": "image/jpeg", "data": ref1_b64}},
                    {"inlineData": {"mimeType": "image/jpeg", "data": ref2_b64}},
                    {"text": prompt},
                ],
            }
        ],
        "generationConfig": {
            "responseModalities": ["IMAGE"],
            "imageConfig": {"aspectRatio": aspect_ratio},
        },
    }
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data,
        headers={"Content-Type": "application/json", "x-goog-api-key": api_key},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=120) as resp:
        body = json.loads(resp.read().decode("utf-8"))

    for cand in body.get("candidates") or []:
        for p in (cand.get("content") or {}).get("parts") or []:
            inline = p.get("inlineData") or p.get("inline_data")
            if inline and inline.get("data"):
                mime = inline.get("mimeType") or inline.get("mime_type") or "image/png"
                return base64.b64decode(inline["data"]), mime
    raise RuntimeError(f"No image in response: {str(body)[:220]}")


def save_optimized_jpeg(raw_bytes, mime, out_path, layout):
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    ext = ".png" if "png" in mime else (".webp" if "webp" in mime else ".jpg")
    max_w = 800 if layout == "wide" else 640
    with tempfile.NamedTemporaryFile(suffix=ext, delete=False) as tf:
        tf.write(raw_bytes)
        tmp_path = tf.name
    try:
        res = subprocess.run(
            ["sips", "-Z", str(max_w), "-s", "format", "jpeg", "-s", "formatOptions", "85", tmp_path, "--out", out_path],
            capture_output=True, text=True,
        )
        if res.returncode != 0 or not os.path.exists(out_path):
            shutil.copy2(tmp_path, out_path)
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)
    return os.path.getsize(out_path) / 1024.0


def sync_extra_manifest():
    specs = load_specs()
    entries = []
    coop_n = boy_n = girl_n = 0
    for s in specs:
        ex_id = s["id"]
        if s["kind"] == "coop":
            if is_done("coop", ex_id):
                coop_n += 1
                entries.append(f"  '{ex_id}': {{ coop: true, layout: '{s['layout']}' }}")
        else:
            hb = is_done("boy", ex_id)
            hg = is_done("girl", ex_id)
            if hb or hg:
                if hb: boy_n += 1
                if hg: girl_n += 1
                entries.append(f"  '{ex_id}': {{ boy: {'true ' if hb else 'false'}, girl: {'true ' if hg else 'false'}, layout: '{s['layout']}' }}")

    js_path = os.path.join(PROJECT_DIR, "js", "data", "extra_exercises.js")
    text = open(js_path, "r", encoding="utf-8").read()
    block = "window.PLAKORO_DATA.EXTRA_ART_MANIFEST = {\n" + ",\n".join(entries) + "\n};"
    new_text, count = re.subn(r"window\.PLAKORO_DATA\.EXTRA_ART_MANIFEST\s*=\s*\{[\s\S]*?\};", block, text, count=1)
    if count == 1:
        open(js_path, "w", encoding="utf-8").write(new_text)
        print(f"[SYNC] EXTRA_ART_MANIFEST: {coop_n}/16 coop, {boy_n}/48 equip-boy, {girl_n}/48 equip-girl", flush=True)
    return coop_n, boy_n, girl_n


def publish_changes(generated_n, push=False):
    coop_n, boy_n, girl_n = sync_extra_manifest()
    if generated_n == 0:
        print("[PUBLISH] No new images generated — skipping version bump & commit.")
        return

    html_p = os.path.join(PROJECT_DIR, "index.html")
    ex_js = os.path.join(PROJECT_DIR, "js", "data", "exercises.js")
    html_txt = open(html_p, encoding="utf-8").read()
    ex_txt = open(ex_js, encoding="utf-8").read()
    nums = [int(n) for n in re.findall(r"\?v=(\d+)", html_txt)]
    new_v = (max(nums) if nums else 54) + 1
    open(html_p, "w", encoding="utf-8").write(re.sub(r"\?v=\d+", f"?v={new_v}", html_txt))
    open(ex_js, "w", encoding="utf-8").write(re.sub(r"(EXERCISE_ART_VERSION\s*=\s*')\d+(')", rf"\g<1>{new_v}\g<2>", ex_txt))
    print(f"[BUMP] cache version -> v{new_v}", flush=True)

    if shutil.which("node"):
        for f in sorted(glob.glob(os.path.join(PROJECT_DIR, "js", "**", "*.js"), recursive=True)):
            subprocess.run(["node", "--check", f], check=True)

    subprocess.run(["git", "add", "assets/exercises", "index.html", "js/data/exercises.js", "js/data/extra_exercises.js"], cwd=PROJECT_DIR, check=True)
    subprocess.run(
        ["git", "commit", "-m", f"Add {generated_n} extra PT illustrations via Gemini API (coop {coop_n}/16, eq-boy {boy_n}/48, eq-girl {girl_n}/48, v{new_v})"],
        cwd=PROJECT_DIR, check=True,
    )
    if push:
        subprocess.run(["git", "push"], cwd=PROJECT_DIR, check=True)
        print(f"[LIVE] https://physioanthonychau-oss.github.io/plakoro/?v={new_v}", flush=True)


def main():
    ap = argparse.ArgumentParser(description="Batch-generate CO* and EQ* PT illustrations via Gemini API.")
    ap.add_argument("--kind", choices=["coop", "equip", "all"], default="all")
    ap.add_argument("--levels", nargs="+", default=["L1", "L2", "L3", "L4"])
    ap.add_argument("--genders", nargs="+", choices=["boy", "girl"], default=["boy", "girl"])
    ap.add_argument("--ids", nargs="+", default=None)
    ap.add_argument("--model", default=DEFAULT_MODEL, help=f"Default: {DEFAULT_MODEL} (or gemini-3.1-flash-image-preview)")
    ap.add_argument("--workers", type=int, default=3, help="Concurrent API workers (default 3).")
    ap.add_argument("--limit", type=int, default=0, help="Max images this run (0 = all pending).")
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--publish", action="store_true")
    ap.add_argument("--push", action="store_true")
    args = ap.parse_args()

    specs = load_specs()
    wanted = {i.upper() for i in args.ids} if args.ids else None
    tasks = []
    skipped = 0
    for s in specs:
        if wanted is not None and s["id"].upper() not in wanted:
            continue
        if wanted is None and s["difficulty"] not in args.levels:
            continue
        if args.kind != "all" and s["kind"] != args.kind:
            continue
        if s["kind"] == "coop":
            if is_done("coop", s["id"]): skipped += 1
            else: tasks.append(("coop", s))
        else:
            for g in args.genders:
                if is_done(g, s["id"]): skipped += 1
                else: tasks.append((g, s))

    if args.limit > 0:
        tasks = tasks[: args.limit]

    print(f"Model: {args.model} | Workers: {args.workers} | Skipped existing: {skipped} | Pending: {len(tasks)}", flush=True)
    if args.dry_run:
        for i, (folder, s) in enumerate(tasks[:20], 1):
            print(f"  {i:2d}. {folder}/{s['id']}.jpg ({s['difficulty']}, {s['layout']}, {s['footwear']})")
        if len(tasks) > 20:
            print(f"  ... and {len(tasks) - 20} more.")
        return

    if not tasks:
        print("All selected illustrations already exist!")
        if args.publish:
            sync_extra_manifest()
        return

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        print("ERROR: GEMINI_API_KEY is not set.", file=sys.stderr)
        print('Run: export GEMINI_API_KEY="your-key-from-aistudio.google.com"', file=sys.stderr)
        sys.exit(1)

    b64 = {
        "boy": load_b64(BOY_REF),
        "girl": load_b64(GIRL_REF),
        TPL_STATIC: load_b64(TPL_STATIC),
        TPL_WIDE: load_b64(TPL_WIDE),
        TPL_DYNAMIC: load_b64(TPL_DYNAMIC),
    }

    stop_event = threading.Event()
    lock = threading.Lock()
    stats = {"ok": 0, "fail": 0, "consec_429": 0}

    def worker(idx_item):
        idx, (folder, spec) = idx_item
        if stop_event.is_set():
            return
        ex_id = spec["id"]
        aspect = "16:9" if spec["layout"] == "wide" else "1:1"
        if folder == "coop":
            r1, r2 = b64["boy"], b64["girl"]
            prompt = build_coop_prompt(spec)
        else:
            tpl_path, tpl_label = pick_style_template(spec)
            r1, r2 = b64[folder], b64[tpl_path]
            prompt = build_equip_prompt(spec, folder, tpl_label)

        for attempt in range(1, 3):
            if stop_event.is_set():
                return
            try:
                raw, mime = call_gemini_image(api_key, args.model, prompt, r1, r2, aspect)
                kb = save_optimized_jpeg(raw, mime, dest_path(folder, ex_id), spec["layout"])
                with lock:
                    stats["ok"] += 1
                    stats["consec_429"] = 0
                    print(f"[{stats['ok']}/{len(tasks)}] OK  {folder}/{ex_id}.jpg ({kb:.1f} KB)", flush=True)
                return
            except urllib.error.HTTPError as e:
                err_txt = e.read().decode("utf-8", errors="ignore")[:200]
                if e.code == 503 and attempt == 1:
                    time.sleep(5)
                    continue
                with lock:
                    stats["fail"] += 1
                    print(f"[{idx}/{len(tasks)}] ERR {folder}/{ex_id}.jpg -> HTTP {e.code}: {err_txt}", flush=True)
                    if e.code in (401, 403):
                        print("Auth/permission error — stopping. Check GEMINI_API_KEY.", flush=True)
                        stop_event.set()
                    elif e.code == 429:
                        stats["consec_429"] += 1
                        if stats["consec_429"] >= 4:
                            print("Hit 4 consecutive 429 limits — stopping cleanly (safe to resume).", flush=True)
                            stop_event.set()
                return
            except Exception as exc:
                with lock:
                    stats["fail"] += 1
                    print(f"[{idx}/{len(tasks)}] ERR {folder}/{ex_id}.jpg -> {exc}", flush=True)
                return

    try:
        with concurrent.futures.ThreadPoolExecutor(max_workers=max(1, args.workers)) as ex:
            list(ex.map(worker, enumerate(tasks, 1)))
    except KeyboardInterrupt:
        print("\n[INTERRUPTED] Saving completed images...", flush=True)
    finally:
        print(f"\nFinished: {stats['ok']}/{len(tasks)} generated, {stats['fail']} failed, {skipped} already existed.", flush=True)
        if args.publish and stats["ok"] > 0:
            publish_changes(stats["ok"], push=args.push)


if __name__ == "__main__":
    main()
