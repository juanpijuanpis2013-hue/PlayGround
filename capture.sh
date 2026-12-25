#!/usr/bin/env bash
set -uo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")"

timed() {
  /usr/bin/time -p "$@"
}

: "${CAPTURE_URL:?Set CAPTURE_URL}" 
: "${CAPTURE_DIR:?Set CAPTURE_DIR}"
export CAPTURE_URL CAPTURE_DIR
export CAPTURE_AUTO_START="${CAPTURE_AUTO_START:-true}"
export CAPTURE_STRICT="${CAPTURE_STRICT:-1}"

timed mkdir -p "$CAPTURE_DIR"

RUNTIME_CAPTURE="${RUNTIME_DIR:-/home/runner/work/_temp/omgithub-runtime}/scripts/default-capture.mjs"
if [[ ! -f "$RUNTIME_CAPTURE" ]]; then
  echo "Capture infrastructure script is missing: $RUNTIME_CAPTURE" >&2
  exit 75
fi

# The runtime capture implementation owns browser launch, navigation, screenshots,
# and closes its own browser. /usr/bin/time reports this command's elapsed time.
/usr/bin/time -p node "$RUNTIME_CAPTURE"
status=$?

if [[ $status -ne 0 ]]; then
  if [[ $status -eq 75 ]]; then
    echo "Temporary browser/navigation infrastructure failure (exit 75)." >&2
  else
    echo "Capture or rendering defect (exit 1)." >&2
  fi
  exit "$status"
fi

for image in final-desktop.png final-mobile.png; do
  if [[ ! -s "$CAPTURE_DIR/$image" ]]; then
    echo "Capture defect: missing or empty $CAPTURE_DIR/$image" >&2
    exit 1
  fi
done

echo "Captured $CAPTURE_DIR/final-desktop.png and $CAPTURE_DIR/final-mobile.png"
