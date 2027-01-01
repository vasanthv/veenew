#!/usr/bin/env bash
# Development commands for Hello. Run ./hello.sh to list them. Needs Node.js and npm.
set -euo pipefail

root="$(cd "$(dirname "$0")" && pwd)"

usage() {
	cat <<EOF
Usage: ./hello.sh <command>

  --run-dev       Run the app at http://localhost:8000 (set PORT to change the port)
  --install-deps  Update the libraries in assets/vendor to their latest versions
EOF
}

run_dev() {
	local port="${PORT:-8000}"
	local server=(http-server)
	command -v http-server > /dev/null || server=(npx --yes http-server)

	cd "$root"
	# -c-1 turns off caching. -P serves room.html for paths that match no file,
	# which is what makes room URLs work. It needs the ? at the end.
	exec "${server[@]}" -p "$port" -c-1 -P "http://localhost:$port/room.html?"
}

install_deps() {
	# Not local, so the cleanup on exit can still see it.
	tmp="$(mktemp -d)"
	trap 'rm -rf "$tmp"' EXIT
	cd "$tmp"

	echo "Downloading the latest versions..."
	npm install --silent --prefix "$tmp" vue@latest unique-names-generator@latest trystero@latest esbuild@latest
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
	cp out/*.js "$root/assets/vendor/"

	for name in vue unique-names-generator trystero; do
		echo "$name $(version "$name")"
	done
	echo "Done. Test a call in two tabs before committing."
}

version() {
	node -p "require('$tmp/node_modules/$1/package.json').version"
}

case "${1:-}" in
	--run-dev) run_dev ;;
	--install-deps) install_deps ;;
	"" | -h | --help) usage ;;
	*)
		echo "Unknown command: $1" >&2
		usage >&2
		exit 1
		;;
esac
