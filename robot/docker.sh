#!/usr/bin/env bash
# Runs a command in Playwright's own box, which already has the three browsers.
# The same box draws letters the same way on every computer, and the picture tests need that.
#   robot/docker.sh npx playwright test pictures
set -euo pipefail
version=$(node -p "require('@playwright/test/package.json').version")
exec docker run --rm --init --ipc=host --network=host --user "$(id -u):$(id -g)" -e HOME=/tmp \
  -e CI -e ROBOTS -e BANK_URL -e JONAKI_URL -e BANK_SERVER -e JONAKI_SERVER -e RUN_ID -e RUN_NAME -e RUN_WHERE -e RUN_FAULTS \
  -v "$PWD:/robot" -w /robot "mcr.microsoft.com/playwright:v$version-noble" "$@"
