"""IsekaiZero song numbers for the "Songs on IsekaiZero" tab of stats.html. Run by collect.py every 30 min.
Reads public album pages only (no sign-in). Albums come from IZALB in stats.html.

IZ keeps all-time plays and listeners, but finishes only as "today" numbers that start over every IZ day, so each
day's highest value per song is kept in "days". When IZ's day turns over isn't documented, so it is detected: right
after a turnover no song can have more plays today than it gained since the last check. Each turnover time is saved
in "resets"; a drop that is not a turnover is counted in "odd" (it would mean the numbers are a rolling window).

Also saved, per day: "r" = returning listeners today (returnListenersDaily, highest of the day; a day without the
"r" key is from before this was saved, "rsince" = first save) and "q" = IZ's unexplained song scores
[return, completion, listener, rank] (kept, not shown). Per song: "last" = last played, "len" = seconds.
IZ's uniquePlayCount appears to count a person again on each new day, so the page calls it listens, not people.

IZ's own charts are read too, but only the positions of songs from our albums are saved ("charts"), nobody else's."""
import json, os, re, time, urllib.error, urllib.request

HOSTS = ['https://api.isekaizero.ai', 'https://api-global.isekaizero.ai']
TOTAL = ['playCount', 'uniquePlayCount', 'likeCount']
TODAY = ['playCountDaily', 'uniqueListenersDaily', 'completedListenersDaily']
MAX_PAGES = 10
CHARTS = {'viral': '6a538c9392a61b2f540234c8', 'fresh': '6a538c9392a61b2f540234ca'}  # Viral 50, Fresh 50


def fetch_page(album, page):
    for i in range(4):
        try:
            url = '%s/api/music/playlists/%s?page=%d' % (HOSTS[i % 2], album, page)
            req = urllib.request.Request(url, headers={'User-Agent': 'stats-snapshot'})
            with urllib.request.urlopen(req, timeout=20) as r:
                d = json.loads(r.read().decode()).get('data') or {}
            if d.get('playlist') and isinstance(d.get('tracks'), list):
                return d
        except urllib.error.HTTPError as e:
            if 400 <= e.code < 500 and e.code != 429:  # private or gone: nothing to read until it's public again
                return None
            print('iz songs: try %d failed: HTTP %d' % (i + 1, e.code))
        except Exception as e:
            print('iz songs: try %d failed: %s' % (i + 1, type(e).__name__))
        time.sleep(2 + i * 3)
    return None


def fetch_album(album):
    """The whole album or None: a half-read album must never be saved as if songs had vanished."""
    first = fetch_page(album, 1)
    if not first:
        return None
    tracks = list(first['tracks'])
    for p in range(2, min(first.get('totalPages') or 1, MAX_PAGES) + 1):
        d = fetch_page(album, p)
        if not d:
            return None
        tracks += d['tracks']
    return {'playlist': first['playlist'], 'tracks': tracks}


def nums(eng, fields):
    return [int((eng or {}).get(f) or 0) for f in fields]


def update(A, data, now):
    """Adds one reading to an album's saved record A (changed in place)."""
    pl = data['playlist']
    pe = pl.get('engagement') or {}
    A['title'] = pl.get('title') or A.get('title')
    meta = A.setdefault('songs', {})
    tot, day = {}, {}
    for i, t in enumerate(data['tracks']):
        sid = t['_id']
        meta.setdefault(sid, {'first': now})['t'] = t.get('songTitle') or 'Untitled'
        if not t.get('engagement') and sid in (A.get('now') or {}):  # numbers missing for a known song: keep what we had
            tot[sid], day[sid] = A['now'][sid], A['today'][sid]
            continue
        tot[sid] = nums(t.get('engagement'), TOTAL)
        day[sid] = nums(t.get('engagement'), TODAY)
    A['order'] = list(tot)
    back, score = {}, {}
    for t in data['tracks']:
        sid, e = t['_id'], t.get('engagement')
        length = (t.get('media') or {}).get('duration')
        if length:
            meta[sid]['len'] = round(length)
        if not e:
            continue
        if e.get('lastActivityAt'):
            A.setdefault('last', {})[sid] = e['lastActivityAt']
        if e.get('returnListenersDaily') is not None:
            back[sid] = int(e['returnListenersDaily'])
        score[sid] = [round(float(e.get(f) or 0), 3) for f in ('returnScore', 'completionScore', 'listenerScore', 'rankScore')]
    album = [int(pe.get(f) or 0) for f in ('playCount', 'uniquePlayCount', 'collectCount')]

    last, lastday = A.get('now') or {}, A.get('today') or {}
    known = [s for s in day if s in last and s in lastday]
    dropped = any(day[s][k] < lastday[s][k] for s in known for k in range(3))
    turned = dropped and all(day[s][0] <= tot[s][0] - last[s][0] for s in known)
    days = A.setdefault('days', [])
    if turned or not days:
        if turned:
            A.setdefault('resets', []).append([A['checked'], now])
            A['resets'] = A['resets'][-60:]
        days.append({'from': now, 'to': now, 's': {}})
    elif dropped:
        A['odd'] = A.get('odd', 0) + 1
    D = days[-1]
    if not D['s'] and any(any(v) for v in day.values()):
        D['from'] = now  # quiet days have nothing to keep, so a day starts at its first play
    D['to'] = now
    for s, v in day.items():
        if any(v):
            D['s'][s] = [max(a, b) for a, b in zip(v, D['s'].get(s, [0, 0, 0]))]
    if back:
        A.setdefault('rsince', now)
        R = D.setdefault('r', {})
        for s, v in back.items():
            if v:
                R[s] = max(v, R.get(s, 0))
    Q = D.setdefault('q', {})
    for s, v in score.items():
        if any(v):
            Q[s] = v

    # history: a point only when something changed, plus the last check before the change so graphs step at the right time
    rows, row = A.setdefault('rows', []), {'t': now, 's': tot, 'a': album}
    same = lambda r: r['s'] == tot and r['a'] == album
    if len(rows) >= 2 and same(rows[-1]) and same(rows[-2]):
        rows[-1]['t'] = now
    else:
        rows.append(row)
    A['now'], A['today'], A['album'], A['checked'] = tot, day, album, now


def update_chart(C, data, ours, now):
    """Adds one reading of a chart to its record C: {song id: position} for our songs only."""
    pos = {t['_id']: i + 1 for i, t in enumerate(data['tracks']) if t['_id'] in ours}
    rows = C.setdefault('rows', [])
    if len(rows) >= 2 and rows[-1]['p'] == pos == rows[-2]['p']:
        rows[-1]['t'] = now
    else:
        rows.append({'t': now, 'p': pos})
    C['checked'], C['size'] = now, len(data['tracks'])


def run(html, out, now=None, fetch=fetch_album):
    try:
        with open(out) as f:
            H = json.load(f)
    except FileNotFoundError:
        H = {'albums': {}}
    block = re.search(r'var IZALB=\[(.*?)\];', html, re.S)
    for album in re.findall(r"id:'([0-9a-f]{24})'", block.group(1) if block else ''):
        data = fetch(album)
        if not data:
            print('iz songs: album not read, keeping the saved numbers')
            continue
        update(H['albums'].setdefault(album, {}), data, int(now or time.time()))
        A = H['albums'][album]
        print('iz songs:', len(A['order']), 'songs,', sum(v[0] for v in A['now'].values()), 'plays, days', len(A['days']), 'odd', A.get('odd', 0))
    ours = {s for A in H['albums'].values() for s in A.get('songs', {})}
    for name, cid in CHARTS.items():
        try:
            data = fetch(cid)
            if not data or not data['tracks']:
                print('iz chart', name, 'not read, keeping the saved positions')
                continue
            update_chart(H.setdefault('charts', {}).setdefault(name, {}), data, ours, int(now or time.time()))
            print('iz chart', name, len(data['tracks']), 'songs, ours:', sorted(H['charts'][name]['rows'][-1]['p'].values()))
        except Exception as e:  # a chart problem must not cost the album numbers
            print('iz chart', name, 'failed:', repr(e))
    tmp = out + '.tmp'
    with open(tmp, 'w') as f:
        json.dump(H, f, separators=(',', ':'), ensure_ascii=False)
    os.replace(tmp, out)
