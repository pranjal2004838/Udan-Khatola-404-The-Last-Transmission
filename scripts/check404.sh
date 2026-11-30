#!/usr/bin/env bash
# Usage: bash scripts/check404.sh https://your-site.example
# Real pages must return 200. Unknown URLs must return 404. Run after EVERY deploy.
BASE="${1:?usage: check404.sh <base-url>}"
fail=0
check() { # path expected
  code=$(curl -s -o /dev/null -w "%{http_code}" "$BASE$1")
  if [ "$code" = "$2" ]; then echo "PASS $1 -> $code"; else echo "FAIL $1 -> $code (expected $2)"; fail=1; fi
}
for p in / /about /projects /contact /search; do check "$p" 200; done
for p in /random-gibberish /a/b/c "/x?y=1" /contcat /about/nope; do check "$p" 404; done
exit $fail
