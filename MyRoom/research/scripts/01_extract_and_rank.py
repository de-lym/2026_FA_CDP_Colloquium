"""
Stage 1 · My Room clause corpus
Reads the coded privacy-policy paragraphs (data/source/clauses_latest_coded.csv),
splits them into complete readable sentences, assigns each sentence to one or more
of the 13 practices with keyword rules, and ranks candidates per practice
(shared wording across companies first, then how typical the sentence is).
Outputs: data/derived/stage1_candidates.json, data/derived/stage1_shortlist.json,
         data/derived/sentences_all.csv
Requires: Python 3.9+, scikit-learn, numpy
"""
import csv, re, json, collections, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DER = os.path.join(ROOT, 'data', 'derived')
os.makedirs(DER, exist_ok=True)
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

F = os.path.join(ROOT, 'data', 'source', 'clauses_latest_coded.csv')
EXCL = {'Telegram', 'Expedia', 'Twitter'}
rows = [r for r in csv.DictReader(open(F)) if r['platform'] not in EXCL]
PLATS = sorted({r['platform'] for r in rows})
OWNER = {'Facebook': 'Meta', 'Instagram': 'Meta', 'Threads': 'Meta', 'WhatsApp': 'Meta', 'YouTube': 'Google'}
owner = lambda p: OWNER.get(p, p)
NAMES = ['Truth Social', 'TruthSocial', 'Meta Platforms', 'Meta', 'Facebook', 'Instagram', 'Threads', 'WhatsApp', 'YouTube', 'Google',
         'BeReal', 'Bluesky', 'LINE', 'LinkedIn', 'Mastodon', 'Moltbook', 'Parler', 'Pinterest', 'Quora', 'Reddit', 'Snapchat', 'Snap',
         'Spotify', 'TikTok', 'Tumblr', 'Automattic', 'Twitch', 'Upscrolled', 'WeChat', 'Tencent', 'X Corp', 'Twitter', 'Medium', 'Discord']
NAMERX = re.compile(r'\b(' + '|'.join(re.escape(n) for n in sorted(NAMES, key=len, reverse=True)) + r')\b')

def clean(t):
    t = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', t)          # markdown links
    t = re.sub(r'[*_#>`]+', '', t)
    t = t.replace('|', ' ')
    t = re.sub(r'-{3,}', ' ', t)
    return re.sub(r'\s+', ' ', t).strip()

# ---- 1. split paragraphs into complete, readable sentences ----
sents = []
for r in rows:
    raw = r['text']; t = clean(raw)
    truncated = len(raw.split()) < int(r['words']) * 0.95
    parts = re.split(r'(?<=[.!?])\s+(?=[A-Z“"(])', t)
    for i, s in enumerate(parts):
        s = s.strip()
        if truncated and i == len(parts) - 1: continue          # cut off by the archive
        if not re.search(r'[.!?]["”)]?$', s): continue           # not a finished sentence
        n = len(s.split())
        if n < 8 or n > 50: continue
        if not s[0].isupper(): continue
        if re.search(r'https?://|www\.|@\w|\.\.\.|…|\[|\]', s): continue
        if re.match(r'^(Please note|Note:|For example|E\.g\.|Learn more|See |Click|Visit|Read more|Please (see|visit|read)|This (section|policy)|Section \d|In this)', s): continue
        if re.search(r'\b(this Privacy Policy|this policy|this section|below|above)\b', s, re.I) and n < 14: continue
        sents.append({'p': r['platform'], 'o': owner(r['platform']), 'd': r['version_date'], 'para': int(r['paragraph']), 'cat': r['categories'], 's': s})

# ---- 2. assign sentences to the room's twelve practices ----
WE = r'\b(we|our|us)\b'
SLOTS = [
 (1, 'What we collect from your device', 'collect', r'\b(device (information|identifiers?|data)|operating system|browser type|hardware|IP address|advertising (ID|identifier)|device ID|screen (size|resolution))\b', r'\b(collect|receive|gather|obtain|log)'),
 (2, 'How you use the service', 'usage', r'\b(how you use|your (use|usage) of|interact(ions?)? with|features you use|time (spent|you spend)|duration|pages you (visit|view)|content you (view|engage)|usage (data|information)|activity on)\b', r'\b(collect|receive|gather|log|record)'),
 (3, 'Where you are', 'location', r'\b(location|geolocation|GPS|where you are)\b', r'\b(collect|receive|use|infer|derive|determine|obtain)'),
 (4, 'Your face and body', 'face', r'\b(biometric|facial|face (geometry|data|recognition|scan|template)|faceprint|voiceprint)\w*', r'.'),
 (5, 'What we work out about you', 'infer', r'\b(infer|inferences?|inferred)\b', r'.'),
 (6, 'Your interests', 'interests', r'\b(your interests|interests and preferences|personali[sz]e|tailor|recommend)\w*', r'\b(use|process|collect|show|provide)'),
 (7, 'Who we share it with', 'sharing', r'\b(share|disclose|provide)\w*\b.*\b(service providers|vendors|partners|third[- ]parties|advertisers|affiliates)\b', r'^(?!.*\b(merger|acquisition|bankruptcy)\b)'),
 (8, 'How long we keep it', 'retention', r'\b(retain|keep|store)\w*\b.*\b(as long as|for (as long|the (period|time))|until|necessary)\b', r'.'),
 (9, 'If the company changes hands', 'buyer', r'\b(merger|acquisition|sale of (all|some|substantially|assets|our|the)|bankruptcy|reorgani[sz]ation|change (of|in) (control|ownership)|corporate transaction|business transfers?)\b', r'.'),
 (10, 'Your copy', 'copy', r'\b(copy of (your|the) (data|information|personal)|download (a copy|your)|portab\w*|export (your|a copy))\b', r'.'),
 (11, 'Deleting', 'erase', r'\b(you (can|may) (also )?(delete|request (the )?deletion|ask us to delete|erase)|delete your (account|information|data|personal))', r'.'),
 (12, 'What stays', 'kept', r'\b(backup|back-up|after (you|your account) (delete|close|is deleted)|residual|remain(s)? (in|on|visible)|continue to (retain|store|keep)|may (still )?be retained|even after)\b', r'.'),
 (13, 'What we get from elsewhere', 'sources', r'\b(from (other|third[- ]party|third parties|our) (sources|services|partners|companies|users)|other sources|information (we receive|we get|that we receive) from|partners (share|provide|give))', r'\b(receive|collect|obtain|get|share|provide)'),
]
for s in sents: s['slots'] = []
for n, h, k, rx, rx2 in SLOTS:
    for s in sents:
        if re.search(rx, s['s'], re.I) and re.search(rx2, s['s'], re.I) and (re.search(WE + r'|\b(company|platform|service)\b|\byour (information|data|personal)', s['s'], re.I) or NAMERX.search(s['s'])):
            s['slots'].append(n)

# ---- 2b. prevalence at paragraph level (long sentences count too) ----
para_hits={}
for n,h,k,rx,rx2 in SLOTS:
    ps=set()
    for r in rows:
        t=clean(r['text'])
        for sx in re.split(r'(?<=[.!?])\s+',t):
            if re.search(rx,sx,re.I) and re.search(rx2,sx,re.I) and (re.search(WE+r'|\b(company|platform|service)\b|\byour (information|data|personal)',sx,re.I) or NAMERX.search(sx)): ps.add(r['platform']); break
    para_hits[n]=sorted(ps)

# ---- 3. near-duplicates across platforms (shared wording) ----
def norm(s): return re.sub(r'[^a-z ]', ' ', NAMERX.sub('COMPANY', s).lower())
out = {}
for n, h, k, rx, rx2 in SLOTS:
    S = [s for s in sents if n in s['slots']]
    if not S: out[n] = None; continue
    X = TfidfVectorizer(ngram_range=(1, 2), min_df=1, stop_words='english').fit_transform([norm(s['s']) for s in S])
    sim = cosine_similarity(X)
    cen = np.asarray(X.mean(axis=0)); central = cosine_similarity(X, cen).ravel()
    for i, s in enumerate(S):
        near = [j for j in range(len(S)) if j != i and sim[i, j] >= 0.6 and S[j]['p'] != s['p']]
        s_near_p = sorted({S[j]['p'] for j in near} | {s['p']})
        S[i]['_shared'] = s_near_p; S[i]['_central'] = float(central[i])
    plats = sorted({s['p'] for s in S}); owners = sorted({s['o'] for s in S})
    out[n] = {'n': n, 'h': h, 'cat': k, 'platforms': plats, 'owners': owners, 'nsent': len(S), 'S': S}

# ---- 4. pick one sentence per practice ----
use = collections.Counter(); picks = {}
def score(s):
    w = len(s['s'].split())
    readable = 1.0 if 12 <= w <= 32 else 0.6
    return (len({owner(p) for p in s['_shared']}), round(s['_central'] * readable, 3))
for n in sorted(out):
    o = out[n]
    if not o: continue
    cand = sorted(o['S'], key=score, reverse=True)
    for s in cand:
        if use[s['p']] < 2:
            picks[n] = s; use[s['p']] += 1; break

res = []
for n, h, k, *_ in SLOTS:
    o = out[n]; p = picks.get(n)
    res.append({'n': n, 'h': h, 'cat': k, 'platforms_n': len(para_hits[n]), 'companies_n': len({owner(x) for x in para_hits[n]}), 'platforms': para_hits[n],
                'sentences_n': o['nsent'],
                'pick': {'p': p['p'], 'd': p['d'], 'para': p['para'], 'text': p['s'], 'shared_with': p['_shared']},
                'all': [{'p': s['p'], 'd': s['d'], 'para': s['para'], 'text': s['s']} for s in sorted(o['S'], key=lambda s: (s['p'], s['para']))]})
json.dump({'platforms': PLATS, 'sentences_total': len(sents), 'clauses': res}, open(os.path.join(DER, 'stage1_candidates.json'), 'w'), indent=1, ensure_ascii=False)
print('readable sentences:', len(sents))
for c in res:
    print(f"\n{c['n']:>2}. {c['h']}  — in {c['platforms_n']}/24 platforms ({c['companies_n']} companies), {c['sentences_n']} sentences")
    print(f"    PICK [{c['pick']['p']} {c['pick']['d']} ¶{c['pick']['para']}] shared wording with: {', '.join(c['pick']['shared_with'])}")
    print('    ', c['pick']['text'])

SL={}
for n,h,k,*_ in SLOTS:
    o=out[n]
    cand=[x for x in sorted(o['S'],key=score,reverse=True)][:6]
    SL[n]=[{'p':x['p'],'d':x['d'],'para':x['para'],'w':len(x['s'].split()),'shared':x['_shared'],'central':round(x['_central'],3),'text':x['s']} for x in cand]
json.dump(SL,open(os.path.join(DER, 'stage1_shortlist.json'),'w'),indent=1,ensure_ascii=False)

# ---- export every readable sentence with its practice tags ----
with open(os.path.join(DER, 'sentences_all.csv'), 'w', newline='') as f:
    w = csv.writer(f); w.writerow(['platform', 'company', 'version_date', 'paragraph', 'source_categories', 'practices', 'sentence'])
    for s in sents: w.writerow([s['p'], s['o'], s['d'], s['para'], s['cat'], ';'.join(map(str, s['slots'])), s['s']])
