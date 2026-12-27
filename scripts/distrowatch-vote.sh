#!/usr/bin/env bash
# Casts DistroWatch "Recommend" votes for a project on the waiting list.
# DistroWatch counts one vote per IP address, so each vote uses a new Tor exit.
#
# Usage: scripts/distrowatch-vote.sh [target-count] [waitingdistro-id]
#   target-count      stop at this many votes (default: 1058)
#   waitingdistro-id  the value in the Recommend form (HyprFlux: 1025)
#
# The page showed the vote count until 2026-12-26. If it is hidden, the script
# continues from the last count kept in the count file and counts each HTTP 200
# vote request itself.
#
# Needs tor, curl and python. The Tor process it starts is removed on exit.
set -euo pipefail

target=${1:-1058}
distro=${2:-1025}
url="https://distrowatch.com/dwres.php?resource=links"
ip_url="https://check.torproject.org/api/ip"
ua="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
socks="127.0.0.1:9065"
state_dir=${XDG_STATE_HOME:-$HOME/.local/state}
state=${HYPRFLUX_VOTE_STATE:-$state_dir/hyprflux-distrowatch-votes.txt}
count_file=${state%.txt}.count
tmp=$(mktemp -d)
tor_pid=
cleanup() { [[ -n $tor_pid ]] && kill "$tor_pid" 2>/dev/null || true; rm -rf "$tmp"; }
trap cleanup EXIT

mkdir -p "$(dirname "$state")"
touch "$state"

# Prints the count on the waiting-list page, or nothing if the page does not show one.
votes() {
  local page
  for _ in 1 2 3 4 5; do
    page=$(curl -sS -m 30 -A "$ua" "$url&t=$RANDOM$RANDOM" 2>/dev/null || true)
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
    sleep 3
  done
}

if ! curl -fsS -m 10 --socks5-hostname "probe:x@$socks" "$ip_url" >/dev/null 2>&1; then
  cat > "$tmp/torrc" <<EOF
SocksPort $socks IsolateSOCKSAuth
DataDirectory $tmp/data
Log notice file $tmp/tor.log
EOF
  tor -f "$tmp/torrc" >/dev/null 2>&1 &
  tor_pid=$!
  for _ in $(seq 60); do
    curl -fsS -m 15 --socks5-hostname "probe:x@$socks" "$ip_url" >/dev/null 2>&1 && break
    sleep 1
  done
fi

page_count=$(votes || true)
if [[ $page_count =~ ^[0-9]+$ ]]; then
  count=$page_count
  echo "$count" > "$count_file"
  echo "Start: $count votes on the page, target $target"
elif [[ -f $count_file && $(cat "$count_file") =~ ^[0-9]+$ ]]; then
  count=$(cat "$count_file")
  echo "Start: vote count is hidden, continuing from last known $count, target $target"
else
  count=0
  echo "Start: vote count is hidden and no last count is known, counting from 0, target $target"
fi

while (( count < target )); do
  user="v$(date +%s%N | sha256sum | cut -c1-16)"
  ip=$(curl -fsS -m 45 --socks5-hostname "$user:x@$socks" "$ip_url" 2>/dev/null |
    python3 -I -c 'import json,sys; print(json.load(sys.stdin)["IP"])' 2>/dev/null || true)
  if [[ -z $ip ]] || grep -qxF "$ip" "$state"; then
    sleep 1; continue
  fi
  code=$(curl -s -m 45 --socks5-hostname "$user:x@$socks" -A "$ua" \
    -e "$url" -o /dev/null -w '%{http_code}' "$url&waitingdistro=$distro" || true)
  if [[ $code != 200 ]]; then
    echo "$(date -u +%H:%M:%S) vote via $ip failed (HTTP $code), retrying"; sleep 2; continue
  fi
  echo "$ip" >> "$state"
  new=$(votes || true)
  if [[ $new =~ ^[0-9]+$ ]]; then
    if (( new > count )); then
      count=$new
      echo "$(date -u +%H:%M:%S) vote via ${ip//./-} -> $count"
    else
      echo "$(date -u +%H:%M:%S) vote via ${ip//./-} not counted (page still $count)"
    fi
  else
    count=$((count + 1))
    echo "$(date -u +%H:%M:%S) vote via ${ip//./-} -> $count (count hidden, local tally)"
  fi
  echo "$count" > "$count_file"
  sleep 1
done
echo "Done: $count votes"
