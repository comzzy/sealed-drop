#!/usr/bin/env bash
# Rewrite the dev namespace (kane) to a deployer address before a CLI deploy.
# usage: scripts/set-namespace.sh g1yourAddress
set -euo pipefail
addr="${1:?usage: set-namespace.sh g1address}"
[[ "$addr" =~ ^g1[02-9ac-hj-np-z]{38}$ ]] || { echo "not a g1 address" >&2; exit 1; }
cd "$(dirname "$0")/../gno"
grep -rl 'gno.land/[pr]/kane/' . | xargs sed -i "s#gno.land/p/kane/#gno.land/p/$addr/#g; s#gno.land/r/kane/#gno.land/r/$addr/#g"
echo "Namespace set to $addr. Revert with: git checkout gno/"
