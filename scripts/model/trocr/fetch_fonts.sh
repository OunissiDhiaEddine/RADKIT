#!/bin/sh
# Downloads the training handwriting fonts (latin, 400) from npm @fontsource packages into ./fonts.
set -e
cd "$(dirname "$0")"; mkdir -p fonts tmp
grep -v '^#' train_fonts.txt | while read -r f; do
  (cd tmp && npm pack -q "@fontsource/$f" >/dev/null && tar xzf fontsource-$f-*.tgz --wildcards "package/files/$f-latin-400-normal.woff" && mv package/files/*.woff ../fonts/ && rm -rf package fontsource-$f-*.tgz)
done
rm -rf tmp; ls fonts | wc -l
