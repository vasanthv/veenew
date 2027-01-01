#!/usr/bin/env bash
# Updates the libraries in assets/vendor to their latest versions.
# Usage: ./update-vendor.sh (needs Node.js and npm)
set -euo pipefail

vendor="$(cd "$(dirname "$0")" && pwd)/assets/vendor"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
cd "$tmp"

echo "Downloading the latest versions..."
npm install --silent --prefix "$tmp" vue@latest unique-names-generator@latest trystero@latest esbuild@latest

version() {
	node -p "require('$tmp/node_modules/$1/package.json').version"
}

mkdir out

# Already minified, and has its own licence comment.
cp node_modules/vue/dist/vue.esm-browser.prod.js out/vue.js

# Already minified. Add the licence, and drop the link to a source map we don't ship.
{
	echo "/*! unique-names-generator v$(version unique-names-generator) | MIT License */"
	sed '/^\/\/# sourceMappingURL=/d' node_modules/unique-names-generator/dist/index.modern.js
} > out/unique-names-generator.js

# Ships as many files, so bundle it into one.
echo 'export { joinRoom } from "trystero"' > entry.js
node_modules/.bin/esbuild entry.js --bundle --minify --format=esm --log-level=warning \
	--banner:js="/*! trystero v$(version trystero) | MIT License | https://github.com/dmotz/trystero */" \
	--outfile=out/trystero.js

# Only replace the files once everything above has worked.
cp out/*.js "$vendor/"

for name in vue unique-names-generator trystero; do
	echo "$name $(version "$name")"
done
echo "Done. Test a call in two tabs before committing."
