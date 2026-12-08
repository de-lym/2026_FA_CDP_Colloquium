"""Export the reviewed clause corpus to the CSV loaded by My Room.

The other runtime tables (policy pools, policy history, platform excerpts and
metadata) are preserved from the final presentation and are not computed by
this sentence-selection pipeline.
"""
import csv
import json
from pathlib import Path

research = Path(__file__).resolve().parent.parent
source = research / 'data' / 'derived' / 'corpus_for_prototype.json'
destination = research.parent / 'data' / 'policy-corpus.csv'
corpus = json.loads(source.read_text(encoding='utf-8'))

fields = [
    'term', 'heading', 'category', 'found_in', 'companies',
    'platform', 'version_date', 'paragraph', 'display_text', 'original_text', 'pick',
]
destination.parent.mkdir(parents=True, exist_ok=True)
with destination.open('w', encoding='utf-8', newline='') as f:
    writer = csv.DictWriter(f, fieldnames=fields)
    writer.writeheader()
    for group in corpus.values():
        for sentence in group['s']:
            writer.writerow(dict(
                term=group['n'], heading=group['h'], category=group['cat'],
                found_in=group['found_in'], companies=group['companies'],
                platform=sentence['p'], version_date=sentence['d'],
                paragraph=sentence['para'], display_text=sentence['q'],
                original_text=sentence['o'], pick=sentence['pick'],
            ))
print(f'Exported {sum(len(group["s"]) for group in corpus.values())} entries to {destination}')
