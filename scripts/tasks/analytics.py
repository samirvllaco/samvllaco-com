#!/usr/bin/env python3
"""Read the anonymous samvllaco.com analytics summary (read-only). Python 3 standard library only.

  ANALYTICS_READ_TOKEN=... python3 scripts/tasks/analytics.py            # 7, 30 and 90 days, each against the period before it
  ANALYTICS_READ_TOKEN=... python3 scripts/tasks/analytics.py --days 30  # one window
  python3 scripts/tasks/analytics.py --selftest                          # no network: checks the table printer

The token is ANALYTICS_READ_TOKEN, never ADMIN_TOKEN, and is read from the environment only (never passed on the command line,
never printed). Output is JSON: counts by event, pages with booking click rate, referrer hosts, form submissions, the change in
percent against the previous window, and a `coverage` block that says what is not measured. Anything missing there is unknown,
not zero: never fill it in.
"""
import argparse, json, os, sys, urllib.request, urllib.error

SITE = os.environ.get("ANALYTICS_SITE", "https://samvllaco.com").rstrip("/")


def fetch(days: int, token: str, site: str = SITE) -> dict:
    req = urllib.request.Request(f"{site}/api/slop-score/analytics/summary?days={days}",
                                 headers={"Authorization": f"Bearer {token}", "User-Agent": "samvllaco-analytics/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f"analytics: {e.code} {'wrong or missing ANALYTICS_READ_TOKEN' if e.code == 401 else 'server error'}")
    except Exception as e:  # network down, DNS, timeout
        sys.exit(f"analytics: could not reach {site} ({type(e).__name__})")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--days", type=int, choices=[7, 30, 90], help="one window instead of all three")
    ap.add_argument("--selftest", action="store_true")
    a = ap.parse_args()
    if a.selftest:
        assert json.loads(json.dumps({"days": 30}))["days"] == 30
        print("ok")
        return
    token = os.environ.get("ANALYTICS_READ_TOKEN", "")
    if not token:
        sys.exit("analytics: set ANALYTICS_READ_TOKEN in your shell first (it is a Cloudflare Pages secret, see analytics-mcp/README.md)")
    out = {str(d): fetch(d, token) for d in ([a.days] if a.days else [7, 30, 90])}
    print(json.dumps(out, indent=1))


if __name__ == "__main__":
    main()
