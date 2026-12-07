#!/usr/bin/env bash
# usage: scripts/run-jmeter.sh <smoke|load|stress|spike> [local|public]
set -euo pipefail

SCENARIO="${1:-smoke}"
TARGET="${2:-local}"
JMETER="${JMETER_BIN:-jmeter}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/reports/jmeter/$SCENARIO"

case "$TARGET" in
  local)  TARGET_ARGS=(-Jprotocol=http -Jhost=localhost -Jport=3001); PROFILE=ci ;;
  public)
    if [[ "$SCENARIO" != "smoke" ]]; then
      echo "Refusing to run '$SCENARIO' against the shared public API. Use the local Docker target." >&2
      exit 2
    fi
    TARGET_ARGS=(-Jprotocol=https -Jhost=restful-booker.herokuapp.com -Jport=443); PROFILE=public ;;
  *) echo "Unknown target '$TARGET' (use local or public)" >&2; exit 2 ;;
esac

rm -rf "$OUT" && mkdir -p "$OUT"
echo "Running '$SCENARIO' against '$TARGET'..."
"$JMETER" -n \
  -t "$ROOT/jmeter/plans/booking-journey.jmx" \
  -q "$ROOT/jmeter/scenarios/$SCENARIO.properties" \
  "${TARGET_ARGS[@]}" \
  -l "$OUT/results.jtl" \
  -j "$OUT/jmeter.log" \
  -e -o "$OUT/dashboard"

if [[ "$SCENARIO" == "stress" || "$SCENARIO" == "spike" ]]; then export SLA_MODE="${SLA_MODE:-report}"; fi
node "$ROOT/scripts/check-thresholds.mjs" "$OUT/results.jtl" "$PROFILE"
