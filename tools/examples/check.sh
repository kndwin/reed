#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/../.." && pwd)"
reed="$root/packages/reed/bin/reed.ts"

for example in "$root"/examples/*/; do
  name="$(basename "$example")"
  echo "examples/$name"
  for rule in "$example"+reed/*/; do
    id="$(basename "$rule")"
    if [ -d "$root/packages/reed/registry/$id" ]; then
      diff -r "$rule" "$root/packages/reed/registry/$id" > /dev/null || {
        echo "examples/$name/+reed/$id differs from the registry: run reed add $id --force in examples/$name"
        exit 1
      }
    fi
  done
  (cd "$example" && bun "$reed" check && bun "$reed" test)
done
