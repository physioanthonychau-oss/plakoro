#!/usr/bin/env python3
"""
Gemini macOS App Autopilot & Publisher for PLAKORO's 64 Extra Exercises:
  - 16 Multiplayer Co-op exercises (CO1-01..CO4-04, Boy + Girl together in one frame)
  - 48 School / Clinic Equipment exercises (EQ1-01..EQ4-12, Boy & Girl sets)

Reuses the verified AppleScript / Download watcher helpers from the
`pediatric-pt-boardgame-designer` skill (`gemini_app_autopilot.py`).

Usage (run from Terminal.app with Accessibility + Automation enabled):
  python3 tools/extra_art_autopilot.py --dry-run
  python3 tools/extra_art_autopilot.py --kind coop --temp-chat --publish --push
  python3 tools/extra_art_autopilot.py --kind equip --genders boy --limit 25 --temp-chat --publish --push
  python3 tools/extra_art_autopilot.py --kind equip --genders girl --limit 25 --temp-chat --publish --push
  python3 tools/extra_art_autopilot.py --publish-only --push
"""
import argparse
import glob
import json
import os
import re
import shutil
import subprocess
import sys
import time

PROJECT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPECS_PATH = os.path.join(PROJECT_DIR, "tools", "extra_art_specs_64.json")
SKILL_SCRIPTS = os.path.expanduser("~/.gemini/config/skills/pediatric-pt-boardgame-designer/scripts")
sys.path.insert(0, SKILL_SCRIPTS)

import pt_art_common as C  # noqa: E402
import gemini_app_autopilot as G  # noqa: E402

DEFAULT_INBOX = os.path.expanduser("~/Downloads/pt_import_extra")


def load_extra_specs():
    with open(SPECS_PATH, "r", encoding="utf-8") as f:
        return json.load(f)


def dest_path(folder, ex_id):
    return os.path.join(PROJECT_DIR, "assets", "exercises", folder, f"{ex_id}.jpg")


def is_done(folder, ex_id):
    p = dest_path(folder, ex_id)
    return os.path.exists(p) and os.path.getsize(p) > C.MIN_VALID_BYTES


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
        "Generate ONE image (do not reply with text only). Image 1 is the locked BOY CHARACTER REFERENCE. "
        "Image 2 is the locked GIRL CHARACTER REFERENCE. Create a new 2D pediatric physiotherapy visual-cue "
        "illustration featuring BOTH children working together as teammates, matching the EXACT art style, "
        "crisp uniform dark-brown/near-black outlines, soft flat cel-shading, ~3.5-head cute proportions, "
        "and pure solid white (#FFFFFF) background of Image 1 and Image 2.\n\n"
        f"[DUAL CHARACTER & OUTFIT LOCK]\n"
        f"- BOY (Image 1): {C.CHAR_DESC['boy']}, wearing {foot_desc}.\n"
        f"- GIRL (Image 2): {C.CHAR_DESC['girl']}, wearing {foot_desc}.\n\n"
        f"[LAYOUT & CAMERA] {layout_desc}. Camera angle: {spec['camera']}. Both children visible head-to-toe with generous white margin.\n\n"
        f"[CLINICAL COOPERATIVE EXERCISE — {spec['id']}] {spec['pose_desc']} Support surface: {spec['surface']}.\n\n"
        f"[CLINICAL VISUAL CUES] {spec['cues']}\n\n"
        "[STRICT NEGATIVE CONSTRAINTS] ZERO text, ZERO Chinese or English letters, ZERO numbers, ZERO labels, "
        "ZERO speech bubbles, ZERO frame boxes. NO room background, NO extra unlisted furniture or toys, "
        "NO extra limbs or distorted fingers, NO change to either child's standardized outfit colors."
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
        f"Generate ONE image (do not reply with text only). Image 1 is the locked CHARACTER REFERENCE. "
        f"Image 2 is the locked LAYOUT & VISUAL-CUE STYLE REFERENCE ({style_label}). Create a new 2D pediatric "
        f"physiotherapy visual-cue illustration matching the EXACT art style, crisp uniform dark-brown/near-black "
        f"outlines, soft flat cel-shading, ~3.5-head cute proportions, and pure solid white (#FFFFFF) background.\n\n"
        f"[CHARACTER & OUTFIT LOCK] Use the exact {gender.upper()} character from Image 1: {C.CHAR_DESC[gender]}, "
        f"wearing {foot_desc}. Natural child flexibility interacting clearly with the single clinic prop.\n\n"
        f"[LAYOUT & CAMERA] {layout_desc}. Camera angle: {spec['camera']}. Full body and prop completely visible head-to-toe with generous white margin.\n\n"
        f"[CLINICAL EQUIPMENT EXERCISE — {spec['id']}] {spec['pose_desc']} Support surface: {spec['surface']}.\n\n"
        f"[CLINICAL VISUAL CUES] {spec['cues']}\n\n"
        "[STRICT NEGATIVE CONSTRAINTS] ZERO text, ZERO Chinese or English letters, ZERO numbers, ZERO labels, "
        "ZERO speech bubbles, ZERO frame boxes. NO room background, NO unlisted furniture or toys—render ONLY "
        "the single simple clinic prop described above in matching flat cel-shaded outline style."
    )


def in_inbox(inbox, folder, ex_id):
    if not os.path.isdir(inbox):
        return False
    for entry in os.listdir(inbox):
        low = entry.lower()
        if not (low == folder or low.startswith(folder + "_") or low.startswith(folder + "-")):
            continue
        sub = os.path.join(inbox, entry)
        if not os.path.isdir(sub):
            continue
        for fname in os.listdir(sub):
            if re.search(rf"{re.escape(ex_id)}\.(png|jpe?g|webp)$", fname, re.I):
                return True
    return False


def pending_extra_queue(kind="all", levels=("L1", "L2", "L3", "L4"), genders=("boy", "girl"), ids=None, inbox=None):
    specs = load_extra_specs()
    wanted = {i.upper() for i in ids} if ids else None
    q = []
    for s in specs:
        if wanted is not None and s["id"].upper() not in wanted:
            continue
        if wanted is None and s["difficulty"] not in levels:
            continue
        if kind != "all" and s["kind"] != kind:
            continue
        if s["kind"] == "coop":
            if not is_done("coop", s["id"]) and not (inbox and in_inbox(inbox, "coop", s["id"])):
                q.append(("coop", s))
        else:
            for g in genders:
                if not is_done(g, s["id"]) and not (inbox and in_inbox(inbox, g, s["id"])):
                    q.append((g, s))
    return q


def optimize_and_save(src_path, out_path, layout):
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    max_w = 800 if layout == "wide" else 640
    res = subprocess.run(
        ["sips", "-Z", str(max_w), "-s", "format", "jpeg", "-s", "formatOptions", "85", src_path, "--out", out_path],
        capture_output=True, text=True,
    )
    if res.returncode != 0 or not os.path.exists(out_path):
        shutil.copy2(src_path, out_path)
    return os.path.getsize(out_path) / 1024.0


def sync_extra_manifest():
    specs = load_extra_specs()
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
        print(f"[SYNC] EXTRA_ART_MANIFEST updated: {coop_n}/16 coop, {boy_n}/48 equip-boy, {girl_n}/48 equip-girl")
    return coop_n, boy_n, girl_n


def import_and_publish(inbox, push=False):
    specs_by_id = {s["id"].upper(): s for s in load_extra_specs()}
    imported = 0
    if os.path.isdir(inbox):
        for entry in sorted(os.listdir(inbox)):
            sub = os.path.join(inbox, entry)
            if not os.path.isdir(sub):
                continue
            low = entry.lower()
            if low.startswith("coop"): folder = "coop"
            elif low.startswith("boy"): folder = "boy"
            elif low.startswith("girl"): folder = "girl"
            else: continue
            for fname in sorted(os.listdir(sub)):
                if not re.search(r"\.(png|jpe?g|webp)$", fname, re.I):
                    continue
                m = re.search(r"((?:CO|EQ)[1-4]-\d{2})", fname, re.I)
                if not m:
                    continue
                ex_id = m.group(1).upper()
                spec = specs_by_id.get(ex_id)
                if not spec:
                    continue
                out_p = dest_path(folder, ex_id)
                if is_done(folder, ex_id):
                    continue
                kb = optimize_and_save(os.path.join(sub, fname), out_p, spec["layout"])
                print(f"  [OK] {entry}/{fname} -> assets/exercises/{folder}/{ex_id}.jpg ({kb:.1f} KB)")
                imported += 1

    coop_n, boy_n, girl_n = sync_extra_manifest()
    if imported == 0:
        print("[DONE] No new extra art images imported.")
        return

    # Bump ?v=N and EXERCISE_ART_VERSION (always read fully before opening for write!)
    html_p = os.path.join(PROJECT_DIR, "index.html")
    ex_js = os.path.join(PROJECT_DIR, "js", "data", "exercises.js")
    html_txt = open(html_p, encoding="utf-8").read()
    ex_txt = open(ex_js, encoding="utf-8").read()
    nums = [int(n) for n in re.findall(r"\?v=(\d+)", html_txt)]
    new_v = (max(nums) if nums else 54) + 1
    open(html_p, "w", encoding="utf-8").write(re.sub(r"\?v=\d+", f"?v={new_v}", html_txt))
    open(ex_js, "w", encoding="utf-8").write(re.sub(r"(EXERCISE_ART_VERSION\s*=\s*')\d+(')", rf"\g<1>{new_v}\g<2>", ex_txt))
    print(f"[BUMP] cache version -> v{new_v}")

    if shutil.which("node"):
        for f in sorted(glob.glob(os.path.join(PROJECT_DIR, "js", "**", "*.js"), recursive=True)):
            subprocess.run(["node", "--check", f], check=True)

    subprocess.run(["git", "add", "assets/exercises", "index.html", "js/data/exercises.js", "js/data/extra_exercises.js"], cwd=PROJECT_DIR, check=True)
    subprocess.run(["git", "commit", "-m", f"Add {imported} extra PT illustrations (coop {coop_n}/16, eq-boy {boy_n}/48, eq-girl {girl_n}/48, v{new_v})"], cwd=PROJECT_DIR, check=True)
    if push:
        subprocess.run(["git", "push"], cwd=PROJECT_DIR, check=True)
        print(f"[LIVE] https://physioanthonychau-oss.github.io/plakoro/?v={new_v}")


def run_item(folder, spec, args, log):
    ex_id = spec["id"]
    if folder == "coop":
        ref1, ref2 = C.CHAR_REF["boy"], C.CHAR_REF["girl"]
        prompt = build_coop_prompt(spec)
    else:
        ref1 = C.CHAR_REF[folder]
        ref2, style_label = C.pick_style_template(spec)
        prompt = build_equip_prompt(spec, folder, style_label)

    print(f"\n▶ [{folder}/{ex_id}] {spec['layout']} / {spec['footwear']}", flush=True)
    G.activate_app()
    new_key = "n" if args.temp_chat else "o"
    G.keystroke(new_key, ("shift", "command"))
    time.sleep(2.2)

    for label, img in (("ref1", ref1), ("ref2", ref2)):
        rc, _, err = G.clipboard_image(img)
        if rc != 0:
            print(f"  ✗ clipboard_image({label}) failed: {err}", flush=True)
            return False
        G.paste()
        time.sleep(args.ui_delay)

    G.clipboard_text(prompt)
    G.paste()
    time.sleep(args.ui_delay)

    before = G.snapshot_downloads()
    t0 = time.time()
    G.key_code(36)  # Return
    print(f"  sent prompt; waiting for image (mode={args.mode})...", flush=True)

    if args.mode == "assisted":
        G.notify(f"{folder}/{ex_id} sent — click Download once image appears", sound=False)

    deadline = t0 + args.max_wait
    next_click = t0 + args.min_wait
    found = None
    notfound_count = 0
    nudged = False
    while time.time() < deadline:
        found = G.find_new_image(before, t0)
        if found:
            break
        if args.mode == "auto" and time.time() >= next_click:
            try:
                r = G.click_download_button()
            except subprocess.TimeoutExpired:
                r = "TIMEOUT"
            except Exception as exc:
                r = f"ERR:{exc}"
            print(f"    download-button: {r}", flush=True)
            next_click = time.time() + args.retry_every
            if r in ("NOTFOUND", "TIMEOUT") or str(r).startswith("ERR"):
                notfound_count += 1
                if notfound_count >= 2 and not nudged:
                    G.notify(f"{folder}/{ex_id}: if image is ready, click Download in Gemini.app")
                    nudged = True
        time.sleep(2)

    if not found:
        print(f"  ✗ {folder}/{ex_id}: no download detected within {args.max_wait}s", flush=True)
        log.write(json.dumps({"t": time.time(), "id": ex_id, "folder": folder, "ok": False}) + "\n"); log.flush()
        return False

    dest_dir = os.path.join(args.inbox, f"{folder}_{spec['difficulty']}")
    os.makedirs(dest_dir, exist_ok=True)
    ext = os.path.splitext(found)[1].lower()
    dest = os.path.join(dest_dir, f"{ex_id}{ext}")
    shutil.move(found, dest)
    print(f"  ✓ {folder}/{ex_id} → {dest}", flush=True)
    log.write(json.dumps({"t": time.time(), "id": ex_id, "folder": folder, "ok": True, "file": dest}) + "\n"); log.flush()
    return True


def main():
    ap = argparse.ArgumentParser(description="Generate & publish CO* and EQ* standardized PT illustrations via Gemini.app")
    ap.add_argument("--kind", choices=["coop", "equip", "all"], default="all")
    ap.add_argument("--levels", nargs="+", default=["L1", "L2", "L3", "L4"])
    ap.add_argument("--genders", nargs="+", choices=["boy", "girl"], default=["boy", "girl"])
    ap.add_argument("--ids", nargs="+", default=None)
    ap.add_argument("--limit", type=int, default=20)
    ap.add_argument("--mode", choices=["auto", "assisted"], default="auto")
    ap.add_argument("--temp-chat", action="store_true")
    ap.add_argument("--min-wait", type=int, default=25)
    ap.add_argument("--retry-every", type=int, default=8)
    ap.add_argument("--max-wait", type=int, default=180)
    ap.add_argument("--ui-delay", type=float, default=1.2)
    ap.add_argument("--inbox", default=DEFAULT_INBOX)
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--publish", action="store_true")
    ap.add_argument("--publish-only", action="store_true")
    ap.add_argument("--push", action="store_true")
    args = ap.parse_args()

    inbox_path = os.path.expanduser(args.inbox)
    if args.publish_only:
        import_and_publish(inbox_path, push=args.push)
        return

    q = pending_extra_queue(args.kind, args.levels, args.genders, args.ids, inbox=inbox_path)
    print(f"Pending extra art queue: {len(q)} item(s) (kind={args.kind}, levels={args.levels}, genders={args.genders})")
    for idx, (folder, s) in enumerate(q[:25], 1):
        print(f"  {idx:2d}. {folder}/{s['id']} ({s['difficulty']}, {s['layout']}, {s['footwear']})")
    if len(q) > 25:
        print(f"  ... and {len(q) - 25} more")

    if args.dry_run or not q:
        if args.publish and not args.dry_run:
            import_and_publish(inbox_path, push=args.push)
        return

    os.makedirs(inbox_path, exist_ok=True)
    log_path = os.path.join(inbox_path, "_extra_autopilot_log.jsonl")
    ok_n = fail_streak = 0
    try:
        with open(log_path, "a", encoding="utf-8") as log:
            for folder, spec in q[:args.limit]:
                ok = run_item(folder, spec, args, log)
                if ok:
                    ok_n += 1
                    fail_streak = 0
                else:
                    fail_streak += 1
                    if fail_streak >= 3:
                        print("\n[STOP] 3 consecutive failures — stopping cleanly (daily cap or UI change).", flush=True)
                        break
                time.sleep(3)
    except KeyboardInterrupt:
        print("\n[INTERRUPTED] Stopped by user — saving any downloaded images...", flush=True)
    finally:
        print(f"\nRun summary: {ok_n}/{min(len(q), args.limit)} downloaded in this run.")
        if args.publish:
            import_and_publish(inbox_path, push=args.push)


if __name__ == "__main__":
    main()
