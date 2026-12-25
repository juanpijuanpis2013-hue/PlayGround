#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
PROJECT_DIR="$(pwd)"
export PROJECT_DIR
PORT="${PORT:-3000}"
export PORT
OPENCODE_WEB_DIR="${OPENCODE_WEB_DIR:-/home/runner/work/_temp/omgithub-web}"
export OPENCODE_WEB_DIR

/usr/bin/time -p npm install --no-audit --no-fund
/usr/bin/time -p npm run build
/usr/bin/time -p mkdir -p "$OPENCODE_WEB_DIR"
/usr/bin/time -p node --input-type=module -e 'import { writeFileSync } from "node:fs"; const project = process.env.PROJECT_DIR; writeFileSync(`${process.env.OPENCODE_WEB_DIR}/deployment-output.json`, JSON.stringify({ project, directory: `${project}/dist` }))'
/usr/bin/time -p node "$PROJECT_DIR/server.mjs"
