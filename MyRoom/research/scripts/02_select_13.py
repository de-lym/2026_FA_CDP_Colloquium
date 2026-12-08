"""
Stage 2 · My Room clause corpus
Fixes one sentence per practice. The PICK table below records the editorial choice
made from the stage-1 shortlist (data/derived/stage1_shortlist.json): one sentence per
practice, no platform used more than twice, readable at a glance.
Removes duplicates and questions, then writes:
  data/derived/selection_13.json         the 13 selected clauses with counts
  data/derived/clause_corpus.csv         every matching sentence, selected ones flagged
  data/derived/corpus_for_prototype.json what the My Room HTML embeds (company names -> "My Room")
"""
import json,csv,re,os
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DER=os.path.join(ROOT,'data','derived')
D=json.load(open(os.path.join(DER,'stage1_candidates.json')))
PICK={1:('Pinterest','Device information: We collect'),2:('X','When you use our services, we collect'),3:('Facebook','We also receive and use some location'),
 4:('X','Based on your consent'),5:('Moltbook','Inferences: We may make'),6:('Instagram','Our systems automatically process'),
 7:('Snapchat','We share your information with our service'),8:('TikTok','We retain information for as long as necessary'),
 9:('BeReal','Change in Ownership'),10:('BeReal','Right to receive a copy'),11:('Upscrolled','When you delete your account'),12:('Spotify','After your account is deleted'),13:('Twitch','Information from Other Sources')}
OWN={'Facebook':'Meta','Instagram':'Meta','Threads':'Meta','WhatsApp':'Meta','YouTube':'Google'}
norm=lambda t:re.sub(r'\W+',' ',t.lower()).strip()
out=[];rows=[]
for c in D['clauses']:
    seen=set(); allu=[]
    for s in c['all']:
        k=(s['p'],norm(s['text']))
        if k in seen: continue
        seen.add(k); allu.append(s)
    p,start=PICK[c['n']]
    pk=[s for s in allu if s['p']==p and s['text'].startswith(start)][0]
    same=sorted({s['p'] for s in allu if s['p']!=p and len(set(norm(s['text']).split())&set(norm(pk['text']).split()))/max(1,len(set(norm(pk['text']).split())))>0.85})
    out.append({'n':c['n'],'h':c['h'],'cat':c['cat'],'p':pk['p'],'d':pk['d'],'para':pk['para'],'q':pk['text'],'same_wording':same,
                'found_in':c['platforms_n'],'companies':c['companies_n'],'platforms':c['platforms'],'sentences':len(allu)})
    allu=[x for x in allu if not x['text'].rstrip().endswith('?')]
    for s in allu: rows.append([c['n'],c['h'],s['p'],OWN.get(s['p'],s['p']),s['d'],s['para'],s['text'],'yes' if s is pk else ''])
json.dump(out,open(os.path.join(DER,'selection_13.json'),'w'),indent=1,ensure_ascii=False)
with open(os.path.join(DER,'clause_corpus.csv'),'w',newline='') as f:
    w=csv.writer(f); w.writerow(['clause_no','practice','platform','company','version_date','paragraph','sentence','selected']); w.writerows(rows)
print(len(rows),'sentences in accumulation file')
for o in out: print(o['n'],o['p'],o['d'],o['found_in'],o['companies'],o['sentences'],o['same_wording'],'|',o['q'])
print(sorted({o['p'] for o in out}), len({o['p'] for o in out}), len({OWN.get(o['p'],o['p']) for o in out}))

NAMES=['Truth Social','TruthSocial','Meta Platforms','Meta','Facebook','Instagram','Threads','WhatsApp','YouTube','Google','BeReal','Bluesky','LINE','LinkedIn','Mastodon','Moltbook','Parler','Pinterest','Quora','Reddit','Snapchat','Snap','Spotify','TikTok','Tumblr','Automattic','Twitch','Upscrolled','WeChat','Tencent','X Corp']
RX=re.compile(r'\b('+'|'.join(re.escape(n) for n in sorted(NAMES,key=len,reverse=True))+r')\b')
corp={}
for c,o in zip(D['clauses'],out):
    seen=set(); L=[]
    for x in c['all']:
        k=(x['p'],norm(x['text']))
        if k in seen or x['text'].rstrip().endswith('?'): continue
        seen.add(k); L.append({'p':x['p'],'d':x['d'],'para':x['para'],'q':RX.sub('My Room',x['text']),'o':x['text'],'pick':int(x['p']==o['p'] and x['text']==o['q'])})
    L.sort(key=lambda x:(-x['pick'],len(x['o'].split())))
    corp[c['n']]={'n':c['n'],'h':c['h'],'cat':c['cat'],'found_in':o['found_in'],'companies':o['companies'],'s':L}
json.dump(corp,open(os.path.join(DER,'corpus_for_prototype.json'),'w'),ensure_ascii=False)
print('corpus17 sentences',sum(len(v['s']) for v in corp.values()), 'picks',sum(x['pick'] for v in corp.values() for x in v['s']))
