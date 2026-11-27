#!/usr/bin/env bash
# Stops a commit from carrying the API token: fails if the API_TOKEN value from .env
# appears in any file git would commit (tracked files plus new files that are not ignored).
set -euo pipefail
cd "$(dirname "$0")/.."
if [ ! -f .env ]; then
  echo "check:secrets: no .env file, so there is no token to look for"
  exit 0
fi
token="$(grep -E '^API_TOKEN=' .env | head -n 1 | cut -d= -f2- || true)"
if [ -z "$token" ]; then
  echo "check:secrets: API_TOKEN is empty in .env, so there is no token to look for"
  exit 0
fi
mapfile -t files < <({ git ls-files; git ls-files --others --exclude-standard; } | sort -u)
hits=()
for f in "${files[@]}"; do
  if [ -f "$f" ] && grep -qF -- "$token" "$f"; then hits+=("$f"); fi
done
if [ "${#hits[@]}" -gt 0 ]; then
  echo "check:secrets: FAILED. The API token is in these files; remove it before you commit:"
  printf '  %s\n' "${hits[@]}"
  exit 1
fi
echo "check:secrets: OK. The API token is in none of the ${#files[@]} files git would commit."
