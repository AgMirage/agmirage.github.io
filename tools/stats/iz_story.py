"""IsekaiZero story numbers for the "Story on IsekaiZero" tab of stats.html. Run by collect.py every 30 min.
Reads the public story page data only (no sign-in). Stories come from IZST in stats.html.

IZ shows running totals and no public history, so each reading is kept as a row. Rows are IZ's own fields, unchanged:
n = all-time totals in the order of TOTAL, c = IZ's calendar counts [chats, messages] as [today, this week, this month]
(these don't match the totals and IZ doesn't say why), p = [popularityScore, trendingScore], all time."""
import json, os, re, time, urllib.error, urllib.request

HOSTS = ['https://api-global.isekaizero.ai', 'https://api.isekaizero.ai']
TOTAL = ['impressionCount', 'feedViewCount', 'uniqueUserCount', 'chatCount', 'messageCount', 'likeCount', 'collectCount', 'commentCount']
CAL = ['calendarChatCount', 'calendarMessageCount']
FULL_DAYS = 30        # every row is kept this long, then one per THIN seconds
THIN = 3 * 3600
# Real readings taken before the saver knew about a story, added to its history once. None = not noted at the time.
SEED = {'6b2b1f13d277f9e7f9bf5be6': [  # mechanic story, published 2026-12-28 11:40Z
    {'t': 1798477680, 'n': [1905, 63, 0, None, None, 3, 7, 1], 'c': [[None] * 3, [None] * 3], 'p': None},
    {'t': 1798491738, 'n': [2768, 86, 0, 0, 0, 5, 8, 1], 'c': [[0, 0, 0], [4, 4, 639]], 'p': [62, 0]},
]}


def fetch_story(sid):
    for i in range(4):
        try:
            req = urllib.request.Request('%s/api/storylines/%s' % (HOSTS[i % 2], sid), headers={'User-Agent': 'stats-snapshot'})
            with urllib.request.urlopen(req, timeout=20) as r:
                d = json.loads(r.read().decode()).get('data') or {}
            if d.get('title') and isinstance(d.get('engagement'), dict) and 'chatCount' in d['engagement']:
                return d
            print('iz story: try %d had no numbers' % (i + 1))
        except urllib.error.HTTPError as e:
            if 400 <= e.code < 500 and e.code != 429:  # private or gone: nothing to read until it's public again
                return None
            print('iz story: try %d failed: HTTP %d' % (i + 1, e.code))
        except Exception as e:
            print('iz story: try %d failed: %s' % (i + 1, type(e).__name__))
        time.sleep(2 + i * 3)
    return None


def update(A, d, now):
    """Adds one reading to a story's saved record A (changed in place)."""
    e = d['engagement']
    n = [int(e.get(f) or 0) for f in TOTAL]
    c = [[int((e.get(f) or {}).get(k) or 0) for k in ('today', 'thisWeek', 'thisMonth')] for f in CAL]
    p = [round((e.get(f) or {}).get('allTime') or 0, 2) for f in ('popularityScore', 'trendingScore')]
    A.update(title=d['title'], published=d.get('publishedAt') or A.get('published'), version=d.get('version'), checked=now)
    rows = A.setdefault('rows', [])
    same = lambda r: r['n'] == n and r['c'] == c and r['p'] == p
    if len(rows) >= 2 and same(rows[-1]) and same(rows[-2]):
        rows[-1]['t'] = now  # nothing changed: stretch the last point instead of adding one
    else:
        rows.append({'t': now, 'n': n, 'c': c, 'p': p})
    old, keep, seen = now - FULL_DAYS * 86400, [], set()
    for i, r in enumerate(rows):
        b = r['t'] // THIN
        if r['t'] >= old or b not in seen or i == 0:
            keep.append(r)
        seen.add(b)
    A['rows'] = keep


def run(html, out, now=None, fetch=fetch_story):
    try:
        with open(out) as f:
            H = json.load(f)
    except FileNotFoundError:
        H = {'stories': {}}
    block = re.search(r'var IZST=\[(.*?)\];', html, re.S)
    for sid in re.findall(r"\bid:'([0-9a-f]{24})'", block.group(1) if block else ''):
        d = fetch(sid)
        if not d:
            print('iz story: not read, keeping the saved numbers')
            continue
        A = H['stories'].setdefault(sid, {})
        have = {r['t'] for r in A.get('rows', [])}
        missing = [r for r in SEED.get(sid, []) if r['t'] not in have]
        if missing:
            A['rows'] = sorted(A.get('rows', []) + missing, key=lambda r: r['t'])
        update(A, d, int(now or time.time()))
        print('iz story:', dict(zip(TOTAL, A['rows'][-1]['n'])), 'rows', len(A['rows']))
    tmp = out + '.tmp'
    with open(tmp, 'w') as f:
        json.dump(H, f, separators=(',', ':'), ensure_ascii=False)
    os.replace(tmp, out)
