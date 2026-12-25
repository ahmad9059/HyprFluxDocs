#!/usr/bin/env bash
# Casts DistroWatch "Recommend" votes for a project on the waiting list.
# DistroWatch counts one vote per IP address, so each vote uses a new Tor exit.
#
# Usage: scripts/distrowatch-vote.sh [target-count] [waitingdistro-id]
#   target-count      stop when the page shows this many votes (default: 500)
#   waitingdistro-id  the value in the Recommend form (HyprFlux: 1025)
#
# Needs tor and curl. The Tor process it starts is removed on exit.
set -euo pipefail

target=${1:-1058}
distro=${2:-1025}
url="https://distrowatch.com/dwres.php?resource=links"
ip_url="https://check.torproject.org/api/ip"
ua="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
socks="127.0.0.1:9065"
state=${HYPRFLUX_VOTE_STATE:-${XDG_STATE_HOME:-$HOME/.local/state}/hyprflux-distrowatch-votes.txt}
tmp=$(mktemp -d)
tor_pid=
cleanup() { [[ -n $tor_pid ]] && kill "$tor_pid" 2>/dev/null || true; rm -rf "$tmp"; }
trap cleanup EXIT

mkdir -p "$(dirname "$state")"
touch "$state"

votes() {
  curl -fsS -m 30 -A "$ua" "$url&t=$RANDOM$RANDOM" |
    python3 -I -c '
import re, sys
distro = sys.argv[1]
t = sys.stdin.read()
i = t.find("waitingdistro value=\"%s\"" % distro)
for m in re.finditer(r"(\d+) votes", t[i:]):
    print(m.group(1)); break
' "$distro"
}

if ! curl -fsS -m 10 --socks5-hostname "probe:x@$socks" https://check.torproject.org/api/ip >/dev/null 2>&1; then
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

count=$(votes)
echo "Start: $count votes, target $target"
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
    echo "Vote via $ip failed (HTTP $code), retrying"; sleep 2; continue
  fi
  echo "$ip" >> "$state"
  new=$(votes)
  if (( new > count )); then
    count=$new
    echo "$(date -u +%H:%M:%S) vote via ${ip//./-} -> $count"
  else
    echo "$(date -u +%H:%M:%S) vote via ${ip//./-} not counted (page still $count)"
  fi
  sleep 1
done
echo "Done: $count votes"
