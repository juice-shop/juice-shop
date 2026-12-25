import json
import re
import sys
from collections import defaultdict
from datetime import datetime, timedelta

WINDOW = timedelta(minutes=10)

# 1. Read the log and collect which baskets each user asked for
requests_by_user = defaultdict(list)
for line in sys.stdin:
    try:
        entry = json.loads(line)
    except ValueError:
        continue  # not one of our log lines
    if not isinstance(entry, dict) or entry.get("type") != "access":
        continue
    match = re.match(r"/rest/basket/(\d+)", entry["path"])
    if match and entry["userId"] is not None:
        time = datetime.fromisoformat(entry["time"])
        requests_by_user[entry["userId"]].append((time, match.group(1)))

# 2. Raise an alert if a user asked for more than one basket within 10 minutes
alerts = 0
for user, asked in requests_by_user.items():
    asked.sort()
    for start, _ in asked:
        baskets = {b for t, b in asked if start <= t <= start + WINDOW}
        if len(baskets) > 1:
            print(f"ALERT T-001: user {user} asked for baskets {', '.join(sorted(baskets, key=int))}")
            alerts += 1
            break

print(f"Checked {len(requests_by_user)} user(s), raised {alerts} alert(s)")