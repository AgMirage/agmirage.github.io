"""Which song gets played first after an album goes out (stats.html, "Songs on IsekaiZero").

Run by .github/workflows/iz-first.yml. Watches the albums in stats.html's IZFIRST (and any it has already started on) and reads their public
page every minute (every 5 minutes after the first 2 days, stops after 7). Saved in data/iz-first.json on the
stats-first branch:
  pub     when IZ says the album was published
  first   per song: lo = last look with no play yet, hi = first look with one, at = IZ's "last activity" time when
          the song had exactly one play at that look (that is when it was played), n = plays at that look,
          rec = found after a gap in watching, so worked out from IZ's times and not seen live
  rows    [plays, listens] per song, a new row only when something changed (for the graph)
IZ counts a play after 30 seconds of listening, so this is the first PLAY, not the first click. No sign-in is used.

usage: iz_first.py stats.html datadir seconds     (commits and pushes datadir as it goes)"""
import datetime, json, os, re, subprocess, sys, time, urllib.error, urllib.request

HOSTS = ['https://api-global.isekaizero.ai', 'https://api.isekaizero.ai']
FAST, SLOW, FAST_FOR, KEEP_FOR = 60, 300, 2 * 86400, 7 * 86400


def stamp(s):
    try:
        return int(datetime.datetime.fromisoformat(s.replace('Z', '+00:00')).timestamp())
    except (AttributeError, ValueError):
        return None


def watched(html):
    block = re.search(r'var IZFIRST=\[(.*?)\];', html, re.S)
    return re.findall(r"'([0-9a-f]{24})'", block.group(1) if block else '')


def fetch(album):
    """('ok', data), ('private', None) or ('error', None). An album read only in part counts as an error."""
    tracks, page, pages, first = [], 1, 1, None
    while page <= min(pages, 10):
        d = None
        for host in HOSTS:
            try:
                req = urllib.request.Request('%s/api/music/playlists/%s?page=%d' % (host, album, page),
                                             headers={'User-Agent': 'stats-snapshot'})
                with urllib.request.urlopen(req, timeout=15) as r:
                    d = json.loads(r.read().decode()).get('data') or {}
                break
            except urllib.error.HTTPError as e:
                if 400 <= e.code < 500 and e.code != 429:
                    return 'private', None
            except Exception as e:
                print('iz first: %s' % type(e).__name__)
        if not d or not d.get('playlist') or not isinstance(d.get('tracks'), list):
            return 'error', None
        first = first or d['playlist']
        tracks += d['tracks']
        pages, page = d.get('totalPages') or 1, page + 1
    return 'ok', {'playlist': first, 'tracks': tracks}


def update(A, data, now):
    """Adds one look at a public album to its record. Returns True if it is news (just went out, or a new first play)."""
    pl = data['playlist']
    news = 'start' not in A
    if news:
        A['start'], A['pub'] = now, stamp(pl.get('publishedAt')) or now
    A['title'] = pl.get('title') or A.get('title')
    songs, first, rows = A.setdefault('songs', {}), A.setdefault('first', {}), A.setdefault('rows', [])
    before = A.get('checked') or A['pub']  # nothing can have been played before the album went out
    row = dict(rows[-1]['s']) if rows else {}
    missed = now - before > 3 * (every(A, now) or SLOW)  # nobody was looking for a while
    found = []
    A['order'] = []
    for t in data['tracks']:
        sid, e = t['_id'], t.get('engagement')
        A['order'].append(sid)
        songs[sid] = t.get('songTitle') or 'Untitled'
        if not e:
            continue
        plays, listens = int(e.get('playCount') or 0), int(e.get('uniquePlayCount') or 0)
        if plays or listens:
            row[sid] = [plays, listens]
        if (plays or listens) and sid not in first:
            f = {'lo': min(before, now), 'hi': now, 'n': plays}
            at = stamp(e.get('lastActivityAt'))
            if at and at < A['pub'] - 60:
                f['old'] = 1  # it had a play before the album went out (the song was public on its own)
            elif at and plays == 1 and at <= now + 60:
                f['at'] = at
            if missed:
                f['rec'] = 1
                if 'at' in f:
                    found.append((at, sid))
            first[sid] = f
            news = True
    if not rows:
        rows.append({'t': A['pub'], 's': {}})
    for at, sid in sorted(found):  # put the graph's steps where IZ says those plays happened
        if at > rows[-1]['t']:
            rows.append({'t': at - 1, 's': rows[-1]['s']})
            rows.append({'t': at, 's': dict(rows[-1]['s'], **{sid: row[sid]})})
            before = at
    if row != rows[-1]['s']:
        if rows[-1]['t'] < before:
            rows.append({'t': before, 's': rows[-1]['s']})  # so the graph steps at the right time
        rows.append({'t': now, 's': row})
    A['checked'] = now
    return news


def every(A, now):
    """Seconds between looks at this album; None = finished."""
    if 'pub' not in A or now - A['pub'] < FAST_FOR:
        return FAST
    return SLOW if now - A['pub'] < KEEP_FOR else None


def save(H, datadir, push):
    path = os.path.join(datadir, 'iz-first.json')
    with open(path + '.tmp', 'w') as f:
        json.dump(H, f, separators=(',', ':'), ensure_ascii=False)
    os.replace(path + '.tmp', path)
    if push:
        git = lambda *a: subprocess.run(['git', '-C', datadir] + list(a)).returncode
        git('add', 'iz-first.json')
        if git('diff', '--cached', '--quiet'):
            git('commit', '-q', '-m', 'first plays')
        git('push', '-q', 'origin', 'stats-first')


def main(html_path, datadir, seconds):
    try:
        with open(os.path.join(datadir, 'iz-first.json')) as f:
            H = json.load(f)
    except FileNotFoundError:
        H = {'albums': {}}
    with open(html_path) as f:
        ids = watched(f.read())
    ids += [a for a in H['albums'] if a not in ids]  # once started, keep going even if the list is edited
    end, due, pushed = time.time() + seconds, {}, 0
    while True:
        now, news = int(time.time()), False
        live = [a for a in ids if every(H['albums'].get(a, {}), now)]
        for a in live:
            if now < due.get(a, 0):
                continue
            A = H['albums'].setdefault(a, {})
            due[a] = now + every(A, now) - 5
            state, data = fetch(a)
            if state == 'ok':
                news = update(A, data, int(time.time())) or news
            elif state == 'private' and 'start' not in A:
                A['private'] = int(time.time())
        if news or time.time() - pushed > 600:
            save(H, datadir, True)
            pushed = time.time()
        if not live or time.time() + FAST > end:
            break
        time.sleep(FAST)
    save(H, datadir, True)
    more = any(every(H['albums'].get(a, {}), int(time.time())) for a in ids)
    print('iz first: %d albums, %s' % (len(ids), 'still watching' if more else 'nothing left to watch'))
    return more


if __name__ == '__main__':
    more = main(sys.argv[1], sys.argv[2], int(sys.argv[3]))
    if os.environ.get('GITHUB_OUTPUT'):
        with open(os.environ['GITHUB_OUTPUT'], 'a') as f:
            f.write('more=%s\n' % ('yes' if more else 'no'))
