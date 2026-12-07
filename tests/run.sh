#!/bin/zsh
# Runs every hi.html test in headless Chrome.
#   ./run.sh                 all three suites
#   ./run.sh "text|LAB"      only compat cases whose name matches
# Needs Node 22+ and Google Chrome; nothing to install.
cd "${0:A:h}" || exit 1

# The p5 builds the sketches run on. Missing ones are downloaded once.
# To test a newer release, add it here and to TARGETS in compat.mjs.
mkdir -p p5lib
for v in 1.11.13 2.0.5 2.4.0; do
  f="p5lib/p5-$v.js"
  [[ -s "$f" ]] && continue
  echo "downloading p5 $v"
  curl -fsSL -o "$f" "https://cdn.jsdelivr.net/npm/p5@$v/lib/p5.min.js" || { echo "could not download p5 $v"; exit 1; }
done

failed=0
echo "== compat: generated code vs the editor, on real p5 =="
node compat.mjs "$@" || failed=1
if [[ -z "$1" ]]; then
  echo "\n== appcheck: the editor itself =="
  node appcheck.mjs || failed=1
  echo "\n== editing: colour picker, saving, grid snap, copy/paste, duplicate =="
  node editing.mjs || failed=1
fi
rm -rf run   # the throwaway sketch pages compat.mjs wrote

(( failed )) && echo "\nSOME TESTS FAILED" || echo "\nall tests passed"
exit $failed
