#!/bin/sh
# Run before committing a change to a CSS or JavaScript file. It puts a hash of each
# file in every page, so that browsers never mix a new page with an old cached file.
set -e
cd "$(dirname "$0")"
for file in style.css script.js home.css home.js hobbies.css hobbies.js projects.css projects.js; do
    hash=$(git hash-object "$file" | cut -c1-8)
    perl -pi -e "s/((?:\.\.\/)?\Q$file\E)(\?v=[0-9a-f]+)?\"/\$1?v=$hash\"/" index.html projects/index.html skills/index.html about-me/index.html cv/index.html
done
