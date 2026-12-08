"""
Stage 3 · readable tables for the 13 clauses
Writes data/clauses_13.csv, data/platform_matrix.csv and data/platforms.csv
from the stage-1/2 outputs and the prototype's own settings (headings, required/optional, rules).
"""
import csv, json, os, re, collections
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DER = os.path.join(ROOT, 'data', 'derived')
SRC = os.path.join(ROOT, 'data', 'source', 'clauses_latest_coded.csv')
st1 = json.load(open(os.path.join(DER, 'stage1_candidates.json')))
sel = {c['n']: c for c in json.load(open(os.path.join(DER, 'selection_13.json')))}
proto = json.load(open(os.path.join(DER, 'corpus_for_prototype.json')))
spec = {r['n']: r for r in csv.DictReader(open(os.path.join(ROOT, 'data', 'prototype_terms.csv')))}
OWN = {'Facebook': 'Meta', 'Instagram': 'Meta', 'Threads': 'Meta', 'WhatsApp': 'Meta', 'YouTube': 'Google'}
rx = {}
for line in open(os.path.join(ROOT, 'scripts', '01_extract_and_rank.py')):
    m = re.match(r"\s*\((\d+), '[^']*', '(\w+)', r'(.*)', r'(.*)'\),$", line)
    if m: rx[int(m.group(1))] = (m.group(3), m.group(4))
with open(os.path.join(ROOT, 'data', 'clauses_13.csv'), 'w', newline='') as f:
    w = csv.writer(f)
    w.writerow(['clause_no', 'heading', 'category', 'required_or_optional', 'prototype_does', 'if_agreed', 'if_refused',
                'selected_sentence_original', 'selected_sentence_as_shown', 'platform', 'company', 'version_date', 'paragraph',
                'found_in_platforms_of_24', 'found_in_companies_of_21', 'matching_sentences', 'matching_sentences_before_question_filter', 'platforms', 'topic_rule_regex', 'verb_rule_regex'])
    for c in st1['clauses']:
        n = c['n']; s = sel[n]; sp = spec[str(n)]
        shown = next(x['q'] for x in proto[str(n)]['s'] if x['pick'])
        w.writerow([n, sp['heading'], c['cat'], sp['required_or_optional'], sp['prototype_does'], sp['if_agreed'], sp['if_refused'],
                    s['q'], shown, s['p'], OWN.get(s['p'], s['p']), s['d'], s['para'],
                    s['found_in'], s['companies'], len(proto[str(n)]['s']), s['sentences'], ';'.join(c['platforms']), rx[n][0], rx[n][1]])
plats = st1['platforms']
with open(os.path.join(ROOT, 'data', 'platform_matrix.csv'), 'w', newline='') as f:
    w = csv.writer(f); w.writerow(['platform', 'company'] + [f'c{c["n"]}_{c["cat"]}' for c in st1['clauses']] + ['total'])
    for p in plats:
        row = [1 if p in c['platforms'] else 0 for c in st1['clauses']]
        w.writerow([p, OWN.get(p, p)] + row + [sum(row)])
rows = list(csv.DictReader(open(SRC)))
info = collections.defaultdict(lambda: {'n': 0, 'dates': set(), 'docs': set()})
for r in rows:
    i = info[r['platform']]; i['n'] += 1; i['dates'].add(r['version_date']); i['docs'].add(r['document'])
EXCL = {'Telegram': 'left out in stage 1 (EXCL)', 'Expedia': 'left out in stage 1 (EXCL)', 'Twitter': 'left out in stage 1 (EXCL); X covers the same company'}
with open(os.path.join(ROOT, 'data', 'platforms.csv'), 'w', newline='') as f:
    w = csv.writer(f); w.writerow(['platform', 'company', 'documents', 'version_dates', 'paragraphs', 'in_corpus', 'note'])
    for p in sorted(info):
        i = info[p]; w.writerow([p, OWN.get(p, p), ';'.join(sorted(i['docs'])), ';'.join(sorted(i['dates'])), i['n'], 'no' if p in EXCL else 'yes', EXCL.get(p, '')])
print('tables written')
