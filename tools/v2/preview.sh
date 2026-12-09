#!/bin/bash
# Build preview-v2-<guide>.html for all six from the live pages + cleanup v2 + the preview scripts.
set -e
for g in shaman paladin hunter mage warrior druid; do
  python3 tools/v2/apply.py $g /tmp/v2-$g.html >/dev/null
  sed -e 's#Wow-Character-Guides/dungeon.js?v=24"#Wow-Character-Guides/dungeon-gp.js?v=24"#' \
      -e 's#Wow-Character-Guides/reagents.js?v=7"#Wow-Character-Guides/reagents-gp.js?v=2"#' \
      -e 's#window.GEARCTX={gsc:GSC,#window.GEARCTX={profs:PROF.map(p=>({n:p.n,cur:p.cur})),gsc:GSC,#' /tmp/v2-$g.html > preview-v2-$g.html
  grep -q 'dungeon-gp.js?v=24' preview-v2-$g.html && grep -q 'GEARCTX={profs' preview-v2-$g.html || { echo "sed failed $g"; exit 1; }
done
echo built
