#!/bin/bash
# Gather every spoken line of all four levels into a fresh lines.jsonl
set -e
cd /home/user/testenv
N=$(command -v node)
L=/home/user/tts/lines.jsonl
mv "$L" /home/user/tts/lines-prev.jsonl 2>/dev/null || true
touch "$L"
export VOLOG="$L" OUT="$L" PRELOAD="window.__nomobs=true;window.__cbfast=true"
$N static.js >/dev/null 2>&1
for s in 1 2 3 4 5 6; do SEED=$s $N fuzz.js >/dev/null 2>&1; done
for i in 1 2 3; do $N play.js >/dev/null 2>&1; done
$N play2.js >/dev/null 2>&1 || true
$N title.js >/dev/null 2>&1 || true
$N static-lv.js >/dev/null 2>&1
for lv in hs col pre; do
 for s in 1 2 3 4 5 6; do LV=$lv SEED=$s $N fuzz.js >/dev/null 2>&1; done
 if [ $lv != pre ]; then for a in 1 2; do for s in 1 2 3 4 5 6; do ACT=$a LV=$lv SEED=$s $N fuzz.js >/dev/null 2>&1; done; done; fi
 for i in 1 2 3; do LV=$lv $N play.js >/dev/null 2>&1; done
done
$N static-pre.js >/dev/null 2>&1
$N pretest.js >/dev/null 2>&1
wc -l "$L"
