"""Suno song numbers for the "Songs on Suno" tab of stats.html. Run by collect.py every 30 min.
Reads the public profile named by stats.html's SUNO (no sign-in, so only published songs and albums are seen;
a new one is picked up by itself).

Saved in suno.json:
  songs   id: {t: title, first: first save, made: when Suno says it was made}
  albums  id: {t, first, ids: songs in album order}
  now     id: [plays, likes, comments]          al  id: [album plays, album likes]     me [plays, likes, followers]
  rows    history for the graphs: {t, s: now, a: al, m: me}, a row only when something changed
Suno keeps only all-time numbers, so anything about a period comes from "rows".

usage by hand: suno.py stats.html suno.json"""
import json, os, re, sys, time, urllib.parse, urllib.request

HOST = 'https://studio-api-prod.suno.com'
# The reading taken as "Ruined for Good" went out (Jan 1 2027, about 00:12 Pacific), before the saver existed:
# plays already on the songs then, so "since release" has a true starting line. [plays, likes, comments]
SEED_T = 1798791150
SEED_ALBUM = 'ba5f4658-f5b3-4905-9d78-03a7e8b6a8c4'
SEED_SONGS = ['9a781830-aa36-438d-a871-b96f834b8021', 'dcd1015a-c65b-491c-a09a-2a075108801e',
              '104b2b58-daae-48bf-9801-081ed4acd851', '65f1c60a-fe37-4d2c-a5fe-128fe2407dca',
              '1527a27d-a2db-4ed0-97fc-0ea310e97159', '911d8d71-d257-41a6-9249-7b3d16daaab9',
              '231e77b8-93bc-4a9b-a7cc-4b2094643e16', '497387bc-d84b-44cd-915c-29f179a5be4d',
              'b1f2fd14-0166-4643-82e9-8f53fb94d1ff', '3c8bd4b8-57e0-4a0f-accf-33adc7513b6b',
              '1c060dad-1ed5-4a87-a138-f4ce883a5fd2']
SEED_PLAYS = [16, 10, 3, 6, 4, 2, 4, 3, 2, 6, 2]


def seed():
    s = {i: [p, 1, 0] for i, p in zip(SEED_SONGS, SEED_PLAYS)}
    return {'t': SEED_T, 's': s, 'a': {SEED_ALBUM: [6, 0]}, 'm': [58, 11, 0]}


def get(path):
    for i in range(4):
        try:
            req = urllib.request.Request(HOST + path, headers={'User-Agent': 'Mozilla/5.0 (stats-snapshot)',
                                                               'Accept': 'application/json'})
            with urllib.request.urlopen(req, timeout=20) as r:
                return json.loads(r.read().decode())
        except Exception as e:
            print('suno: try %d failed: %s %s' % (i + 1, type(e).__name__, getattr(e, 'code', '')))
            time.sleep(2 + i * 3)
    return None


def fetch(handle):
    """The whole profile (all pages) or None: a half-read profile must never look like songs vanished."""
    clips, lists, page, first = {}, {}, 1, None
    while page <= 50:
        d = get('/api/profiles/%s?clips_sort_by=created_at&playlists_sort_by=created_at&page=%d'
                % (urllib.parse.quote(handle), page))
        if not d or 'clips' not in d:
            return None
        first = first or d
        new = [c for c in d['clips'] if c['id'] not in clips]
        clips.update({c['id']: c for c in new})
        lists.update({p['id']: p for p in d.get('playlists') or []})
        if not new or len(clips) >= (first.get('num_total_clips') or 0):
            break
        page += 1
    tracks = {}
    for pid in lists:
        ids, pg, seen = [], 1, 0
        while pg <= 10:
            d = get('/api/playlist/%s/?page=%d' % (pid, pg))
            got = (d or {}).get('playlist_clips') or []
            if not got:
                break
            ids += [c['clip']['id'] for c in got if c['clip']['id'] not in ids]
            if len(ids) >= (d.get('num_total_results') or 0) or len(ids) == seen:
                break
            seen, pg = len(ids), pg + 1
        tracks[pid] = ids
    return {'stats': first.get('stats') or {}, 'clips': list(clips.values()), 'lists': list(lists.values()), 'tracks': tracks}


def update(H, data, now):
    """Adds one reading to the saved record H (changed in place)."""
    n = lambda d, k: int(d.get(k) or 0)
    songs, albums = H.setdefault('songs', {}), H.setdefault('albums', {})
    rows = H.setdefault('rows', [])
    cur, al = {}, {}
    for c in data['clips']:
        s = songs.setdefault(c['id'], {'first': now})
        s['t'], s['made'] = c.get('title') or 'Untitled', c.get('created_at')
        cur[c['id']] = [n(c, 'play_count'), n(c, 'upvote_count'), n(c, 'comment_count')]
    for p in data['lists']:
        a = albums.setdefault(p['id'], {'first': now})
        a['t'] = p.get('name') or 'Untitled'
        a['ids'] = data['tracks'].get(p['id']) or a.get('ids') or []
        al[p['id']] = [n(p, 'play_count'), n(p, 'upvote_count')]
    st = data['stats']
    # added up from the songs: Suno's own profile totals can lag a play behind them
    me = [sum(v[0] for v in cur.values()), sum(v[1] for v in cur.values()), n(st, 'followers_count')]
    row = {'t': now, 's': cur, 'a': al, 'm': me}
    same = lambda r: (r['s'], r['a'], r['m']) == (cur, al, me)
    if len(rows) >= 2 and same(rows[-1]) and same(rows[-2]):
        rows[-1]['t'] = now
    else:
        rows.append(row)
    H['now'], H['al'], H['me'], H['checked'] = cur, al, me, now


def run(html, out, now=None, fetch=fetch):
    m = re.search(r"var SUNO='([^']+)'", html)
    if not m:
        return
    try:
        with open(out) as f:
            H = json.load(f)
    except FileNotFoundError:
        H = {'rows': [seed()]}
    data = fetch(m.group(1))
    if not data or not data['clips']:
        print('suno: profile not read, keeping the saved numbers')
        return
    update(H, data, int(now or time.time()))
    print('suno:', len(H['now']), 'songs,', len(H['al']), 'albums, plays', H['me'][0], 'likes', H['me'][1])
    tmp = out + '.tmp'
    with open(tmp, 'w') as f:
        json.dump(H, f, separators=(',', ':'), ensure_ascii=False)
    os.replace(tmp, out)


if __name__ == '__main__':
    with open(sys.argv[1], encoding='utf-8') as f:
        run(f.read(), sys.argv[2])
