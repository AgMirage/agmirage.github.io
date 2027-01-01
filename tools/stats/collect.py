"""Hourly stats snapshot for agmirage.github.io/stats.html graphs.
Reads every story (OOC id + site counter name) straight from stats.html, so a new
story added there is tracked automatically. Appends one row to history.json."""
import json, re, sys, time, urllib.request

OUT = sys.argv[2]
html = open(sys.argv[1], encoding='utf-8').read()
stories = re.findall(r"\{id:'([^']+)',t:'([^']+)',ooc:'([0-9a-f]+)'(?:,site:'[^']*')?(?:,ns:'([^']+)')?(?:,songs:(true))?", html)
hub = re.search(r"HUB=\{ns:'([^']+)'", html).group(1)
F = ['chatUserCount', 'chatCount', 'totalMessageCount', 'likeCount', 'commentCount']

def get(url):
    for i in range(4):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'stats-snapshot'})
            with urllib.request.urlopen(req, timeout=20) as r:
                return json.loads(r.read().decode())
        except urllib.error.HTTPError as e:
            if e.code == 404: return {'_404': True}
            time.sleep(3 + i * 3)
        except Exception:
            time.sleep(3 + i * 3)
    return None

try: H = json.load(open(OUT))
except Exception: H = {'meta': {}, 'rows': []}

row = {'t': int(time.time()), 'o': {}, 'a': {}}
for sid, title, ooc, ns, songs in stories:
    j = get('https://api.ooc.ai/ooc-api/stories/' + ooc)
    d = (j or {}).get('data') or {}  # a 404 here means the story is gone
    if d:
        row['o'][sid] = [d.get(f) for f in F]
        m = H['meta'].setdefault(sid, {})
        m['title'] = title
        if d.get('visibility') == 'public' and not m.get('public'):
            m['public'] = row['t']  # first snapshot where it was public
        if d.get('visibility') != 'public' or (d.get('chatUserCount') or 0) <= 1:
            # while private, or while Kaia is still the only player, every chat is her own testing;
            # frozen as soon as a second player shows up
            m['own'] = [max(d.get(f) or 0, (m.get('own') or [0] * 5)[i] or 0) if i < 3 else 0 for i, f in enumerate(F)]  # likes/comments never assumed hers
        for k in ('publishedAt', 'publishTime', 'firstPublishedAt', 'createdAt', 'createTime', 'updatedAt'):
            if d.get(k) and k not in m: m[k] = d.get(k)
        if '--keys' in sys.argv:
            print(sid, {k: v for k, v in d.items() if not isinstance(v, (dict, list)) and not (isinstance(v, str) and len(v) > 80)})
    time.sleep(0.4)

def ab(ns, k):
    j = get('https://abacus.jasoncameron.dev/get/%s/%s' % (ns, k)); time.sleep(0.45)
    if j and j.get('_404'): return 0  # counter never clicked yet = 0, same as the stats page
    return (j or {}).get('value')

for sid, title, ooc, ns, songs in stories:
    if ns: row['a'][sid] = [ab(ns, 'visitors'), ab(ns, 'visits')] + ([ab(ns, 'plays')] if songs else [])
row['a']['hub'] = [ab(hub, 'visitors'), ab(hub, 'visits'), ab(hub, 'plays')]

# followers on her OOC profile
pj = get('https://api.ooc.ai/ooc-api/profiles/' + re.search(r"PROFILE='([^']+)'", html).group(1))
if pj and (pj.get('data') or {}).get('followerCount') is not None: row['f'] = pj['data']['followerCount']
# character titles: listed in stats.html + any public ones on her profile
chars = re.findall(r"\{id:'([^']+)',t:'[^']*',src:'([0-9a-f]+)'\}", html)
uid = re.search(r"USERID='([^']+)'", html).group(1)
cj = get('https://api.ooc.ai/ooc-api/content/%s?limit=30' % uid) or {}
for x in ((cj.get('data') or {}).get('contents') or []):
    if x.get('type') == 'character' and not any(src == x.get('sourceId') for _, src in chars):
        chars.append(('c' + x['sourceId'][-6:], x['sourceId']))
row['c'] = {}
for cid, src in chars:
    j = get('https://api.ooc.ai/ooc-api/characters/' + src); d = (j or {}).get('data') or {}
    if d.get('visibility') == 'public': row['c'][cid] = [d.get('totalMessageCount'), d.get('likeCount'), d.get('commentCount')]
    time.sleep(0.4)

H['fields'] = {'o': ['players', 'chats', 'messages', 'likes', 'comments'], 'a': ['visitors', 'visits', 'plays']}
H['rows'].append(row)
json.dump(H, open(OUT, 'w'), separators=(',', ':'))
print('rows:', len(H['rows']), 'stories:', len(stories), json.dumps(row)[:600])

# IsekaiZero song numbers go to their own file; a problem there must never cost the numbers above
try:
    import os, iz_songs
    iz_songs.run(html, os.path.join(os.path.dirname(os.path.abspath(OUT)), 'iz-songs.json'))
except Exception as e:
    print('iz songs failed:', repr(e))
try:
    import os, iz_story
    iz_story.run(html, os.path.join(os.path.dirname(os.path.abspath(OUT)), 'iz-story.json'))
except Exception as e:
    print('iz story failed:', repr(e))
try:
    import os, suno
    suno.run(html, os.path.join(os.path.dirname(os.path.abspath(OUT)), 'suno.json'))
except Exception as e:
    print('suno failed:', repr(e))
try:  # last: the playlist walk is the slow one, so everything above is already written
    import os, iz_lists
    iz_lists.run(html, os.path.join(os.path.dirname(os.path.abspath(OUT)), 'iz-lists.json'))
except Exception as e:
    print('iz lists failed:', repr(e))
