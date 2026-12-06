#!/bin/sh
# Syntax-check every shared script before pushing.
for f in *.js; do node -e "new Function(require('fs').readFileSync('$f','utf8'))" || { echo "SYNTAX ERROR in $f"; exit 1; }; done; echo "js ok"
