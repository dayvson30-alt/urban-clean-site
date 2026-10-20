#!/usr/bin/env bash
# Renderiza tools/social/cards/<slug>.html em assets/social/<slug>.jpg (1080x1350).
# Sem argumentos: todos os cards. Requer Chrome + Python com Pillow (a Graph API do IG so aceita JPEG).
set -e
cd "$(dirname "$0")"
CH="/c/Program Files/Google/Chrome/Application/chrome.exe"
PROF="${TMP:-/tmp}/urban-social-chprof"
OUT="$(cd ../../assets/social && pwd)"
if [ $# -gt 0 ]; then set -- "${@/#/cards/}"; set -- "${@/%/.html}"; else set -- cards/*.html; fi
for h in "$@"; do
  f=$(basename "$h" .html)
  "$CH" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$PROF" --window-size=1080,1350 \
    --virtual-time-budget=5000 --screenshot="$(cygpath -w "$OUT/$f.png")" "file:///$(cygpath -m "$PWD/$h")" >/dev/null 2>&1
done
python -c "
import glob, os
from PIL import Image
n = 0
for p in glob.glob(r'$(cygpath -m "$OUT")/*.png'):
    Image.open(p).convert('RGB').save(p[:-4] + '.jpg', quality=92); os.remove(p); n += 1
print(n, 'cards')"
