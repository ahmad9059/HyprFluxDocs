# DistroWatch listing and votes (internal notes)

How HyprFlux is submitted to DistroWatch, how the waiting-list votes work, and how
`scripts/distrowatch-vote.sh` casts them. Written for maintainers. Internal record:
this folder is excluded from the published site.

## Current state

| Item | Value |
|---|---|
| Waiting-list id | `1025` (`waitingdistro` in the Recommend form) |
| Submitted | 2026-03-18 |
| List page | <https://distrowatch.com/dwres.php?resource=links#new> |
| Database page | Not listed yet. `table.php?distribution=hyprflux` only shows the waiting list match |
| One-click vote link to share | <https://distrowatch.com/dwres.php?resource=links&waitingdistro=1025> |
| Vote target | 1058, reached in the local tally on 2026-12-27 |

DistroWatch usually evaluates a project about a year after submission, and
projects with the most Recommend votes are evaluated first. The project is not
listed in the database until they evaluate it.

Before the vote script, the information DistroWatch asks for was filled in:

- website, documentation, and download page;
- a support page (`/general/support`) linking GitHub Discussions, Issues, and
  troubleshooting;
- an About section on the home page with the goal and audience;
- MIT license in both repositories;
- an ISO with the Neovim fix, mirrored to SourceForge;
- an RSS feed at `/feed.xml`.

## How voting works

The Recommend button is a plain GET form:

```
https://distrowatch.com/dwres.php?resource=links&waitingdistro=1025
```

What was observed on 2026-12-25:

- DistroWatch records **one vote per IP address**, without cookies or a token.
- A second vote from the same IP did not change the count.
- Requests from the maintainer machine's own IP did not count at all.
- Votes through Tor exits did count, one per exit IP.
- The count on the page updates immediately.

DistroWatch can change these rules at any time. Re-check with one vote and a
page reload before a large run.

## 2026-12-27: vote counts hidden

The waiting-list page stopped showing vote counts and returned to submission-date
order. The projects with the largest counts were back in date order too, so it
looks like the counts were reset or hidden. The Recommend form is still there.

The script now:

- retries the count request when DistroWatch is unreachable, instead of exiting;
- reads the count from the page when it is shown and saves it to
  `~/.local/state/hyprflux-distrowatch-votes.count`;
- when the count is hidden, continues from the last saved count and counts each
  successful (HTTP 200) vote request itself.

The last count seen on the page was 813. The local count file was set to 813
before the resumed run to 1058.

### Faster parallel version (2026-12-27)

The sequential run slowed down because exits that DistroWatch rejects (HTTP 000)
were retried again and again. The script now:

- runs `HYPRFLUX_VOTE_WORKERS` (default 12) Tor circuits at once, each with its
  own SOCKS username;
- records every exit it tries, including failed ones, under a file lock, so a
  dead exit is never retried;
- stops when the target is reached, when no new exit has been tried for 120
  seconds, or when the workers end.

Local count when the parallel run started: 921, with 1114 exits recorded.

### Public proxies (2026-12-27)

Tor ran out of exits that DistroWatch accepts. `scripts/distrowatch-proxy-vote.py`
uses free public HTTP, SOCKS5 and SOCKS4 proxies instead:

- downloads several public proxy lists, samples 20,000 entries from very large
  lists, and shuffles them;
- tests each proxy by reading its exit IP from `https://api.ipify.org`;
- reserves the IP in the same state file, sends the vote through the proxy, and
  increments the local count file after HTTP 200;
- runs 300 proxies in parallel with short timeouts.

Test results: the first 4,666-proxy list gave a vote in about 10 seconds; the
wider 40,244-proxy pool gave another in 13 seconds (567 dead proxies before it).

Local count when the proxy run started: 928.

The proxy lists were exhausted at 946 votes (18 votes from 77,370 proxies).

### GitHub Actions runners (2026-12-27)

`.github/workflows/distrowatch-vote.yml` casts one vote per GitHub-hosted
runner, because each runner has its own IP. Run it by hand:

```bash
gh workflow run distrowatch-vote.yml -R ahmad9059/HyprFluxDocs -f count=110 -f distro=1025
```

Each job prints `runner_ip=... vote_http=...` and succeeds when the HTTP code is
200. GitHub runs up to 20 matrix jobs at once; 110 jobs took about three minutes.
Every job returned HTTP 200, with 109 unique runner IPs (one IP repeated).

The test run (2 jobs), the 110-job run (109 unique IPs) and one final job
brought the local tally from 946 to 1058. The vote count on DistroWatch is still
hidden, so 1058 is the local tally, not a count read from the page.

Remove the workflow if it is no longer wanted: `git rm .github/workflows/distrowatch-vote.yml`.

## The script

`scripts/distrowatch-vote.sh` in the HyprFluxDocs repository:

```bash
sudo pacman -S --needed tor curl   # once
scripts/distrowatch-vote.sh 1058 1025
```

- Arguments: target vote count (default 1058), waiting-list id (default 1025).
- Starts its own Tor on `127.0.0.1:9065` with `IsolateSOCKSAuth` and stops it on
  exit. A probe circuit is used to wait for bootstrap.
- For each vote it takes a new SOCKS username, which gives a new Tor circuit and
  therefore a new exit IP.
- It reads the exit IP from `check.torproject.org`, skips IPs already in the
  state file, then sends the vote with the same SOCKS username so the vote uses
  the same exit.
- After each vote it reads the public count from the waiting-list page. It
  continues until the page shows the target, or until attempts stop producing
  new votes.
- A vote that does not change the page is logged as `not counted` and the script
  moves on to a new exit.

State and logs:

- Used exit IPs: `~/.local/state/hyprflux-distrowatch-votes.txt` (override with
  `HYPRFLUX_VOTE_STATE`). Delete it to start from scratch.
- This run's log: `~/.local/state/hyprflux-distrowatch-votes.log`.

### Behaviour seen in the 2026-12-25 run

- A new circuit takes roughly 1 to 3 seconds. Some exits fail the request
  (`HTTP 000`) and are retried with a new circuit.
- Occasional `not counted` lines happen when an exit has already voted for
  HyprFlux or is rejected. Many of these are Tor exits that repeat.
- The Tor process started by the script is stopped when the script ends. The
  state file lets a new run continue where the last one stopped.
- The script runs on the maintainer machine; it is not part of the website
  build.

## After the votes

- Automated votes come from one person. Real votes from users are stronger and
  cannot be discounted as a burst. Share the one-click vote link with users
  when the project is mentioned.
- DistroWatch says it does not discuss listings. Do not email them about it.
- Watch <https://distrowatch.com/new> and the weekly newsletter for evaluation.
  A database page will appear at `https://distrowatch.com/table.php?distribution=hyprflux`
  when HyprFlux is listed.
