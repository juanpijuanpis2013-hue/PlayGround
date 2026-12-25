#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd -P)"
cd "$PROJECT_DIR"
PORT="${PORT:-3000}"
: "${OPENCODE_WEB_DIR:?OPENCODE_WEB_DIR must point to worker metadata storage}"
export PORT

timed() { /usr/bin/time -p "$@"; }

timed npm ci --no-audit --no-fund

needs_build=false
if [[ ! -s "$PROJECT_DIR/dist/index.html" ]]; then
  needs_build=true
else
  for input in "$PROJECT_DIR/index.html" "$PROJECT_DIR/package.json" "$PROJECT_DIR/package-lock.json"; do
    if [[ -f "$input" && "$input" -nt "$PROJECT_DIR/dist/index.html" ]]; then
      needs_build=true
      break
    fi
  done
  if [[ "$needs_build" == false ]] && timed find "$PROJECT_DIR/src" -type f -newer "$PROJECT_DIR/dist/index.html" -print -quit | grep -q .; then
    needs_build=true
  fi
fi
if [[ "$needs_build" == true ]]; then
  timed npm run build
else
  echo "Production build is current; skipping build."
fi

# The deployment manifest belongs to worker metadata; all served files stay in the project.
timed mkdir -p "$OPENCODE_WEB_DIR"
timed node --input-type=commonjs -e 'const fs=require("node:fs"); const path=require("node:path"); const project=process.argv[1]; const directory=path.join(project,"dist"); if (!directory.startsWith(project + path.sep)) process.exit(1); fs.writeFileSync(path.join(process.env.OPENCODE_WEB_DIR,"deployment-output.json"),JSON.stringify({project,directory}));' "$PROJECT_DIR"

# Keep the static production server in the foreground for the controller-owned app-server.
timed npm run preview -- --host 0.0.0.0 --port "$PORT" --strictPort
