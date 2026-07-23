#!/usr/bin/env bash
# Builds lambda.zip — ready to upload to an AWS Lambda function.
#
# Usage:   bash build.sh
# Output:  server/lambda.zip
#
# The zip contains src/, node_modules/ (production deps incl. the
# better-sqlite3 linux-x64 native binary), and package.json. Local dev files
# (.env, .data, secrets) are excluded.
#
# IMPORTANT: build this on a Linux x86-64 machine so the better-sqlite3 native
# binary matches the Lambda runtime (Amazon Linux, glibc). This script
# reinstalls deps with --omit=dev to keep the zip lean.

set -euo pipefail

cd "$(dirname "$0")"

echo ">> installing production dependencies"
npm install --omit=dev --no-audit --no-fund

echo ">> ensuring better-sqlite3 native binary is present"
node -e "require('better-sqlite3'); console.log('better-sqlite3 OK')" \
  || npm rebuild better-sqlite3

echo ">> packaging lambda.zip"
rm -f lambda.zip
zip -rq lambda.zip \
  src \
  node_modules \
  package.json \
  -x "*/.DS_Store" "*/test/*" "*/tests/*" "*/*.md"

echo ">> done: $(pwd)/lambda.zip ($(du -h lambda.zip | cut -f1))"
echo "   Lambda handler: src/index.handler"
echo "   Runtime: nodejs22.x (or nodejs20.x)"
echo "   Env vars to set: BREEZ_API_KEY, MNEMONIC"
