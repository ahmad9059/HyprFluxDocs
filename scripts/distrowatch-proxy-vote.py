#!/usr/bin/env python3
"""Cast DistroWatch Recommend votes through free public proxies.

DistroWatch counts one vote per IP address. Each working proxy gives a new IP.
The page hides the vote count (since 2026-12-26), so this script continues from
~/.local/state/hyprflux-distrowatch-votes.count and increments it after each
HTTP 200 vote. Every IP that is tried is appended to the shared state file
~/.local/state/hyprflux-distrowatch-votes.txt so it is not tried again.

Usage: distrowatch-proxy-vote.py [target-count] [waitingdistro-id]
Environment: HYPRFLUX_VOTE_WORKERS (default 300)
"""
import concurrent.futures
import fcntl
import os
import random
import re
import subprocess
import sys
import time
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

TARGET = int(sys.argv[1]) if len(sys.argv) > 1 else 1058
DISTRO = sys.argv[2] if len(sys.argv) > 2 else "1025"
WORKERS = int(os.environ.get("HYPRFLUX_VOTE_WORKERS", "300"))
STATE_DIR = Path(os.environ.get("XDG_STATE_HOME", str(Path.home() / ".local/state")))
STATE = Path(os.environ.get("HYPRFLUX_VOTE_STATE", str(STATE_DIR / "hyprflux-distrowatch-votes.txt")))
COUNT_FILE = STATE.with_suffix(".count")
LOCK_FILE = STATE.with_suffix(".lock")
PAGE = "https://distrowatch.com/dwres.php?resource=links"
VOTE_URL = f"{PAGE}&waitingdistro={DISTRO}"
IP_URL = "https://api.ipify.org"
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
BASE = "https://raw.githubusercontent.com"
LISTS = [
    ("http", f"{BASE}/monosans/proxy-list/main/proxies/http.txt"),
    ("socks5h", f"{BASE}/monosans/proxy-list/main/proxies/socks5.txt"),
    ("http", f"{BASE}/zloi-user/hideip.me/refs/heads/main/http.txt"),
    ("http", f"{BASE}/zloi-user/hideip.me/refs/heads/main/https.txt"),
    ("socks5h", f"{BASE}/zloi-user/hideip.me/refs/heads/main/socks5.txt"),
    ("socks5h", f"{BASE}/hookzof/socks5_list/master/proxy.txt"),
    ("http", f"{BASE}/roosterkid/openproxylist/main/HTTPS_RAW.txt"),
    ("socks4a", f"{BASE}/roosterkid/openproxylist/main/SOCKS4_RAW.txt"),
    ("http", f"{BASE}/clarketm/proxy-list/master/proxy-list-raw.txt"),
    ("http", f"{BASE}/jetkai/proxy-list/main/online-proxies/txt/proxies-http.txt"),
    ("http", f"{BASE}/jetkai/proxy-list/main/online-proxies/txt/proxies-https.txt"),
    ("socks5h", f"{BASE}/jetkai/proxy-list/main/online-proxies/txt/proxies-socks5.txt"),
    ("socks4a", f"{BASE}/jetkai/proxy-list/main/online-proxies/txt/proxies-socks4.txt"),
    ("http", "https://api.openproxylist.xyz/http.txt"),
    ("socks5h", "https://api.openproxylist.xyz/socks5.txt"),
    ("http", "https://proxyspace.pro/http.txt"),
    ("http", "https://proxyspace.pro/https.txt"),
    ("socks5h", "https://proxyspace.pro/socks5.txt"),
    ("http", f"{BASE}/mmpx12/proxy-list/master/http.txt"),
    ("socks5h", f"{BASE}/mmpx12/proxy-list/master/socks5.txt"),
    ("socks4a", f"{BASE}/mmpx12/proxy-list/master/socks4.txt"),
    ("http", f"{BASE}/rdavydov/proxy-list/main/proxies/http.txt"),
    ("socks5h", f"{BASE}/rdavydov/proxy-list/main/proxies/socks5.txt"),
    ("http", f"{BASE}/ALIILAPRO/Proxy/main/http.txt"),
    ("socks5h", f"{BASE}/ALIILAPRO/Proxy/main/socks5.txt"),
    ("http", f"{BASE}/proxy4parsing/proxy-list/main/http.txt"),
    ("http", f"{BASE}/sunny9577/proxy-scraper/master/proxies.txt"),
    ("http", f"{BASE}/TheSpeedX/PROXY-List/master/http.txt"),
    ("socks5h", f"{BASE}/TheSpeedX/PROXY-List/master/socks5.txt"),
    ("socks4a", f"{BASE}/TheSpeedX/PROXY-List/master/socks4.txt"),
    ("http", f"{BASE}/ErcinDedeoglu/proxies/main/proxies/http.txt"),
    ("socks5h", f"{BASE}/ErcinDedeoglu/proxies/main/proxies/socks5.txt"),
    ("http", f"{BASE}/proxifly/free-proxy-list/main/proxies/protocols/http/data.txt"),
    ("socks5h", f"{BASE}/proxifly/free-proxy-list/main/proxies/protocols/socks5/data.txt"),
]
SAMPLE = 20000
PROXY_RE = re.compile(r"^\d{1,3}(?:\.\d{1,3}){3}:\d{1,5}$")
IP_RE = re.compile(r"^\d{1,3}(?:\.\d{1,3}){3}$")


def log(text: str) -> None:
    stamp = datetime.now(timezone.utc).strftime("%H:%M:%S")
    print(f"{stamp} {text}", flush=True)


def read_count() -> int:
    try:
        value = int(COUNT_FILE.read_text().strip())
    except (OSError, ValueError):
        value = 0
    return value


def reserve(ip: str) -> bool:
    """Records an IP under a lock. Returns False if it was already tried."""
    with open(LOCK_FILE, "a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        seen = set(STATE.read_text().split()) if STATE.exists() else set()
        if ip in seen:
            return False
        with open(STATE, "a") as state:
            state.write(ip + "\n")
    return True


def increment_count() -> int:
    with open(LOCK_FILE, "a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        value = read_count() + 1
        tmp = COUNT_FILE.with_suffix(".tmp")
        tmp.write_text(f"{value}\n")
        os.replace(tmp, COUNT_FILE)
    return value


def curl(args: list[str], timeout: int) -> str:
    try:
        result = subprocess.run(
            ["curl", "-sS", "--max-time", str(timeout), *args],
            capture_output=True, text=True, timeout=timeout + 3,
        )
        return result.stdout.strip()
    except Exception:
        return ""


def fetch_lists() -> list[tuple[str, str]]:
    def fetch_one(item: tuple[str, str]) -> list[tuple[str, str]]:
        scheme, url = item
        found: list[tuple[str, str]] = []
        try:
            with urllib.request.urlopen(url, timeout=15) as response:
                for line in response.read().decode("utf-8", "replace").splitlines():
                    line = line.strip()
                    if PROXY_RE.match(line):
                        found.append((scheme, line))
        except Exception as error:
            log(f"could not fetch {url}: {error}")
        if len(found) > SAMPLE:
            found = random.sample(found, SAMPLE)
        return found

    proxies: set[tuple[str, str]] = set()
    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
        for found in pool.map(fetch_one, LISTS):
            proxies.update(found)
    found = sorted(proxies)
    random.shuffle(found)
    return found


def worker(proxy: tuple[str, str]) -> tuple[str, str, str]:
    scheme, addr = proxy
    if read_count() >= TARGET:
        return ("done", addr, "")
    ip = curl(["--proxy", f"{scheme}://{addr}", IP_URL], 4)
    if not IP_RE.match(ip):
        return ("dead", addr, "")
    if not reserve(ip):
        return ("seen", ip, addr)
    code = curl(
        ["--proxy", f"{scheme}://{addr}", "-A", UA, "-e", PAGE,
         "-o", "/dev/null", "-w", "%{http_code}", VOTE_URL],
        10,
    )
    if code == "200":
        count = increment_count()
        return ("vote", ip, str(count))
    return ("rejected", ip, code or "000")


def main() -> None:
    STATE.parent.mkdir(parents=True, exist_ok=True)
    STATE.touch(exist_ok=True)
    print(f"Start: {read_count()} votes (local tally), target {TARGET}, {WORKERS} workers, proxies loading", flush=True)
    proxies = fetch_lists()
    print(f"Loaded {len(proxies)} proxy candidates", flush=True)
    dead = seen = votes = rejected = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=WORKERS) as pool:
        futures = {pool.submit(worker, proxy): proxy for proxy in proxies}
        for future in concurrent.futures.as_completed(futures):
            try:
                kind, ip, extra = future.result()
            except Exception as error:
                kind, ip, extra = "error", "", str(error)
            if kind == "vote":
                votes += 1
                log(f"vote via {ip.replace('.', '-')} -> {extra} (worker proxy)")
                if int(extra) >= TARGET:
                    for pending in futures:
                        pending.cancel()
            elif kind == "rejected":
                rejected += 1
                log(f"proxy exit {ip.replace('.', '-')} failed (HTTP {extra}), skipped")
            elif kind == "dead":
                dead += 1
            elif kind == "seen":
                seen += 1
            if read_count() >= TARGET:
                break
    log(f"Done: {read_count()} votes (local tally). votes {votes}, rejected {rejected}, dead {dead}, already seen {seen}")


if __name__ == "__main__":
    main()
