#!/usr/bin/env bash
set -euo pipefail
origin=${1%/}
case "$origin" in https://*) ;; *) echo 'An HTTPS deployment URL is required.' >&2; exit 2 ;; esac
route() {
  curl -fsSL --retry 4 --retry-all-errors --max-time 20 "${origin}$1"
}
home=$(route /)
[[ "$home" == *'<h1>Password '* ]]
for slug in pattern-lab analyzer security privacy; do
  body=$(route "/$slug/")
  [[ "$body" == *"https://passmorph.hamidshelf.com/$slug/"* ]]
done
map=$(route /sitemap.xml)
[[ "$map" == *'<urlset'* ]]
route /robots.txt >/dev/null
code=$(curl -sSL -o /dev/null -w '%{http_code}' --max-time 20 "${origin}/passmorph-missing-page-check/")
[[ "$code" == 404 ]]
echo "HTTPS, tool routes, sitemap, robots and HTTP 404 passed."
