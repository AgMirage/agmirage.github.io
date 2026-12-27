"""Looks through IsekaiZero's public playlists for our songs, for the "Songs on IsekaiZero" tab of stats.html.
Run by collect.py; only does the walk when the saved one is over 6 hours old (a walk is a few hundred requests).

IZ doesn't say who added a song anywhere. What it does have, without sign-in, is the list of public playlists and
their tracks. Private playlists can't be seen, so whatever is found here is "at least this many".
Our own playlists are skipped, and only playlists that hold one of our songs are saved (title and id, no usernames).

Saved: "checked", "listed" playlists, "unread" (couldn't be read this time), "found": {playlist id: {"t": title,
"songs": {song id: {"t": title, "first": seen, "last": seen}}}}. A song is in the playlist now if "last" is the
playlist's "seen" time; an unreadable playlist keeps what it had."""
import json, os, re, time, urllib.error, urllib.request

HOSTS = ['https://api.isekaizero.ai', 'https://api-global.isekaizero.ai']
EVERY = 6 * 3600
PAUSE = 0.6
BUDGET = 900  # seconds; a walk that runs longer is dropped rather than saved half done


def fetch(path):
    for i in range(3):
        try:
            req = urllib.request.Request(HOSTS[i % 2] + '/api/music/playlists/' + path, headers={'User-Agent': 'stats-snapshot'})
            with urllib.request.urlopen(req, timeout=20) as r:
                return json.loads(r.read().decode()).get('data') or None
        except urllib.error.HTTPError as e:
            if 400 <= e.code < 500 and e.code != 429:
                return None
        except Exception as e:
            print('iz lists: try %d failed: %s' % (i + 1, type(e).__name__))
        time.sleep(3 + i * 5)
    return None


def walk(albums, get, pause=PAUSE, clock=time.time):
    """(listed, unread ids, {playlist id: (title, {song id: song title})}) or None if the list itself couldn't be read."""
    start, ours, me = clock(), set(), set()
    for a in albums:
        d = get(a + '?page=1')
        if d and d.get('tracks'):
            ours |= {t['_id'] for t in d['tracks']}
            me.add((d.get('playlist') or {}).get('user', {}).get('_id'))
    me.discard(None)
    if not me:
        return None
    lists, p = {}, 1
    while True:
        d = get('discover?type=playlist&nsfw=true&page=%d' % p)  # nsfw=true also lists the mature ones
        if not d or 'playlists' not in d:
            return None
        lists.update((x['_id'], x) for x in d['playlists'])
        if p >= (d.get('totalPages') or 1):
            break
        p += 1
        time.sleep(pause)
    unread, found = [], {}
    for pid, x in lists.items():
        if x.get('_userId') in me:
            continue
        songs, q = {}, 1
        while True:
            if clock() - start > BUDGET:
                return None
            d = get('%s?page=%d' % (pid, q))
            time.sleep(pause)
            if not d or not isinstance(d.get('tracks'), list):
                unread.append(pid)
                break
            for t in d['tracks']:
                if t.get('_userId') in me or t.get('_id') in ours:
                    songs[t['_id']] = t.get('songTitle') or 'Untitled'
            if q >= (d.get('totalPages') or 1):
                break
            q += 1
        if songs:
            found[pid] = (x.get('title') or 'Untitled', songs)
    return len(lists), unread, found


def update(H, result, now):
    """Adds one finished walk to the saved record H (changed in place)."""
    listed, unread, found = result
    saved = H.setdefault('found', {})
    for pid, P in saved.items():
        if pid not in unread:
            continue
        for s in P['songs'].values():  # couldn't look, so don't call them removed
            if s['last'] == P.get('seen'):
                s['last'] = now
        P['seen'] = now
    for pid, (title, songs) in found.items():
        P = saved.setdefault(pid, {'songs': {}})
        P['t'], P['seen'] = title, now
        for sid, name in songs.items():
            S = P['songs'].setdefault(sid, {'first': now})
            S['t'], S['last'] = name, now
    H['checked'], H['listed'], H['unread'] = now, listed, len(unread)


def run(html, out, now=None, get=fetch):
    try:
        with open(out) as f:
            H = json.load(f)
    except FileNotFoundError:
        H = {}
    now = int(now or time.time())
    if now - H.get('checked', 0) < EVERY:
        return
    block = re.search(r'var IZALB=\[(.*?)\];', html, re.S)
    result = walk(re.findall(r"id:'([0-9a-f]{24})'", block.group(1) if block else ''), get)
    if not result or len(result[1]) > result[0] / 10:
        print('iz lists: walk not finished, keeping what was saved')
        return
    update(H, result, now)
    tmp = out + '.tmp'
    with open(tmp, 'w') as f:
        json.dump(H, f, separators=(',', ':'), ensure_ascii=False)
    os.replace(tmp, out)
    print('iz lists: looked in', result[0], 'public playlists, unread', len(result[1]), ', with our songs', len(result[2]))
