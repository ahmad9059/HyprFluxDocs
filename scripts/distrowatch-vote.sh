#!/usr/bin/env bash
# Casts DistroWatch "Recommend" votes for a project on the waiting list.
# DistroWatch counts one vote per IP address, so each vote uses a new Tor exit.
#
# Usage: scripts/distrowatch-vote.sh [target-count] [waitingdistro-id]
#   target-count      stop at this many votes (default: 1058)
#   waitingdistro-id  the value in the Recommend form (HyprFlux: 1025)
#
# Environment:
#   HYPRFLUX_VOTE_WORKERS  parallel Tor circuits (default: 12)
#   HYPRFLUX_VOTE_STATE    file of attempted exit IPs
#
# The page showed the vote count until 2026-12-26. If it is hidden, the script
# continues from the last count kept in the count file and counts each HTTP 200
# vote request itself. Every exit IP that is tried is recorded, so dead exits
# are not retried.
#
# Needs tor, curl, flock and python. The Tor process it starts is removed on exit.
set -euo pipefail

target=${1:-1058}
distro=${2:-1025}
workers=${HYPRFLUX_VOTE_WORKERS:-12}
url="https://distrowatch.com/dwres.php?resource=links"
ip_url="https://check.torproject.org/api/ip"
ua="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
socks="127.0.0.1:9065"
state_dir=${XDG_STATE_HOME:-$HOME/.local/state}
state=${HYPRFLUX_VOTE_STATE:-$state_dir/hyprflux-distrowatch-votes.txt}
count_file=${state%.txt}.count
lock=${state}.lock
tmp=$(mktemp -d)
tor_pid=
pids=()
cleanup() {
  for p in "${pids[@]}"; do kill "$p" 2>/dev/null || true; done
  [[ -n $tor_pid ]] && kill "$tor_pid" 2>/dev/null || true
  rm -rf "$tmp"
}
trap cleanup EXIT

mkdir -p "$(dirname "$state")"
touch "$state" "$count_file"
rm -f "$lock"

# Prints the count on the waiting-list page, or nothing if the page does not show one.
votes() {
  local page
  for _ in 1 2 3; do
    page=$(curl -sS -m 20 -A "$ua" "$url&t=$RANDOM$RANDOM" 2>/dev/null || true)
    if [[ -n $page ]]; then
      python3 -I -c '
import re, sys
distro = sys.argv[1]
t = sys.stdin.read()
i = t.find("waitingdistro value=\"%s\"" % distro)
if i >= 0:
    m = re.search(r"(\d+) votes", t[i:])
    if m:
        print(m.group(1))
' "$distro" <<< "$page"
      return
    fi
    sleep 2
  done
}

if ! curl -fsS -m 10 --socks5-hostname "probe:x@$socks" "$ip_url" >/dev/null 2>&1; then
  cat > "$tmp/torrc" <<EOF
SocksPort $socks IsolateSOCKSAuth
DataDirectory $tmp/data
Log notice file $tmp/tor.log
MaxClientCircuitsPending 128
EOF
  tor -f "$tmp/torrc" >/dev/null 2>&1 &
  tor_pid=$!
  for _ in $(seq 90); do
    curl -fsS -m 15 --socks5-hostname "probe:x@$socks" "$ip_url" >/dev/null 2>&1 && break
    sleep 1
  done
fi

page_count=$(votes || true)
if [[ $page_count =~ ^[0-9]+$ ]]; then
  hidden=0
  count=$page_count
  echo "$count" > "$count_file"
  echo "Start: $count votes on the page, target $target, $workers workers"
elif [[ $(cat "$count_file" 2>/dev/null || true) =~ ^[0-9]+$ ]]; then
  hidden=1
  count=$(cat "$count_file")
  echo "Start: vote count is hidden, continuing from last known $count, target $target, $workers workers"
else
  hidden=1
  count=0
  echo "$count" > "$count_file"
  echo "Start: vote count is hidden and no last count is known, counting from 0, target $target"
fi

worker() {
  local id=$1 user ip code new
  while :; do
    local current
    current=$(cat "$count_file" 2>/dev/null || true)
    [[ $current =~ ^[0-9]+$ ]] || current=0
    (( current >= target )) && return
    user="v$(date +%s%N | sha256sum | cut -c1-10)w${id}r$RANDOM"
    ip=$(curl -fsS -m 20 --socks5-hostname "$user:x@$socks" "$ip_url" 2>/dev/null |
      python3 -I -c 'import json,sys; print(json.load(sys.stdin)["IP"])' 2>/dev/null || true)
    [[ -z $ip ]] && { sleep 0.5; continue; }
    # Reserve this exit. Failures are kept too, so dead exits are never retried.
    if ! flock "$lock" bash -c 'grep -qxF "$1" "$2" && exit 1; echo "$1" >> "$2"' _ "$ip" "$state"; then
      sleep 0.3; continue
    fi
    code=$(curl -s -m 25 --socks5-hostname "$user:x@$socks" -A "$ua" \
      -e "$url" -o /dev/null -w '%{http_code}' "$url&waitingdistro=$distro" || true)
    if [[ $code == 200 ]]; then
      if (( hidden )); then
        new=$(flock "$lock" bash -c 'c=$(cat "$1"); c=$((c + 1)); echo "$c" > "$1"; echo "$c"' _ "$count_file")
        echo "$(date -u +%H:%M:%S) vote via ${ip//./-} -> $new (worker $id)"
      else
        new=$(votes || true)
        if [[ $new =~ ^[0-9]+$ ]] && flock "$lock" bash -c 'if (( $1 > $(cat "$2") )); then echo "$1" > "$2"; echo "$1"; else echo "$(cat "$2")"; fi' _ "$new" "$count_file" >/dev/null; then
          echo "$(date -u +%H:%M:%S) vote via ${ip//./-} -> $new (worker $id)"
        else
          echo "$(date -u +%H:%M:%S) vote via ${ip//./-} not counted"
        fi
      fi
    else
      echo "$(date -u +%H:%M:%S) exit ${ip//./-} failed (HTTP $code), skipped (worker $id)"
    fi
  done
}

for i in $(seq "$workers"); do
  worker "$i" &
  pids+=($!)
done

last_size=$(wc -l < "$state")
last_change=$(date +%s)
while :; do
  sleep 10
  current=$(cat "$count_file" 2>/dev/null || true)
  [[ $current =~ ^[0-9]+$ ]] || current=0
  (( current >= target )) && break
  alive=0
  for p in "${pids[@]}"; do kill -0 "$p" 2>/dev/null && alive=1; done
  (( alive == 0 )) && break
  size=$(wc -l < "$state")
  if (( size > last_size )); then
    last_size=$size
    last_change=$(date +%s)
  elif (( $(date +%s) - last_change > 120 )); then
    echo "No fresh exit in 120 seconds, stopping"
    break
  fi
done
for p in "${pids[@]}"; do kill "$p" 2>/dev/null || true; done
wait 2>/dev/null || true
echo "Done: $(cat "$count_file") votes ($(( $(wc -l < "$state") )) exits tried)"
