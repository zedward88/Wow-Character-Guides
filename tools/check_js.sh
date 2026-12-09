#!/bin/sh
# Syntax-check every shared script and every inline <script> block in the guide pages before pushing.
for f in *.js; do node -e "new Function(require('fs').readFileSync('$f','utf8'))" || { echo "SYNTAX ERROR in $f"; exit 1; }; done
node tools/check_pages.js *.html | grep -v " 0 bad" | grep . && { echo "SYNTAX ERROR in a page"; exit 1; }
echo "js ok"
