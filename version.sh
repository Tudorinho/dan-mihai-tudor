#!/bin/sh
# Run before committing a change to style.css or script.js. It puts a hash of each
# file in index.html, so that browsers never mix a new page with an old cached file.
set -e
cd "$(dirname "$0")"
for file in style.css script.js; do
    hash=$(git hash-object "$file" | cut -c1-8)
    perl -pi -e "s/\"\Q$file\E(\?v=[0-9a-f]+)?\"/\"$file?v=$hash\"/" index.html
done
