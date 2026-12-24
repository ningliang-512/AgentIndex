#!/bin/sh
set -eu

export NPM_CONFIG_REGISTRY='https://registry.npmjs.org/'
npm ci --registry='https://registry.npmjs.org/'
npm run build

mkdir -p dist/server
cp server/*.mjs dist/server/
cp run.sh dist/run.sh
chmod 755 dist/run.sh
