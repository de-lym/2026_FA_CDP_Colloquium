# My Room · clause dataset

The 13 terms in *My Room* are based on selected sentences from the privacy policies of 24 platforms (21 companies, with Meta's four apps counted as one company). This folder holds the source data, the scripts that pick the 13 clauses, and the tables they produce.

## Folder

```
data/
  source/clauses_latest_coded.csv   coded paragraphs, 27 policies (4,121 paragraphs)
  clauses_13.csv                    the 13 clauses: heading, selected sentence, source, prevalence, matching rule
  platform_matrix.csv               which of the 13 practices appear in each platform's policy (1/0)
  platforms.csv                     each policy: company, version date, paragraphs, in or out of the corpus
  prototype_terms.csv               how the prototype uses each term (required/optional, what agreeing or refusing does)
  derived/
    sentences_all.csv               every readable sentence (2,451) with its practice tags
    clause_corpus.csv               275 retained practice–sentence entries, selected ones flagged
    corpus_for_prototype.json       what the My Room HTML embeds (company names replaced by "My Room")
    selection_13.json               the 13 selections with counts
    stage1_candidates.json          all candidates per practice
    stage1_shortlist.json           top 6 candidates per practice, ranked
    stage1_log.txt, stage2_log.txt  console output of the last run
scripts/
  01_extract_and_rank.py            stage 1: sentences, practice tags, ranking
  02_select_13.py                   stage 2: the 13 choices, de-duplication, prototype corpus
  03_tables.py                      stage 3: the CSV tables above
  04_export_runtime_csv.py          stage 4: generate the CSV read by My Room
```

## How the 13 clauses were chosen

1. **Corpus.** 27 privacy policies, coded paragraph by paragraph. Telegram, Expedia and Twitter were left out (Twitter's older policy overlaps with X), leaving 24 platforms from 21 companies. The original scripts do not record why Telegram and Expedia were excluded; those reasons remain undocumented.
2. **Sentences.** Paragraphs are cleaned (links and markup removed) and split into sentences. A sentence is kept only if it is complete, 8–50 words, starts with a capital, has no link or ellipsis, and is not a navigation line ("Learn more", "See …", "This section …"). Sentences cut off by the archive are dropped. Result: 2,451 readable sentences.
3. **Practices.** Each sentence is tagged with any of 13 practices by two keyword rules, one for the topic and one for the verb (both listed in `clauses_13.csv`), and it must speak as the company ("we", "our", the platform's name) or about "your information".
4. **Prevalence.** "Found in" counts a platform when any paragraph of its policy matches the practice. This gives the counts in the table below.
5. **Ranking.** Within each practice, sentences are compared with TF-IDF (company names masked). Candidates rank first by how many other companies use near-identical wording (cosine ≥ 0.6), then by how typical the sentence is of the practice, with a preference for 12–32 words. The top six per practice are in `stage1_shortlist.json`.
6. **Choice.** One sentence per practice was chosen by hand from the shortlist, readable on its own, with no platform used more than twice. The choice is recorded in the `PICK` table in `02_select_13.py`, so the run is repeatable.
7. **For the prototype.** Duplicates within each practice and question-form sentences are removed: 286 initial practice–sentence matches become 278 after deduplication, then 275 retained entries (corresponding to 257 distinct source sentences, because a sentence can match more than one practice). Recognized company names are replaced by "My Room" in the displayed text, while `clause_corpus.csv` keeps the original wording and source. The display-ready CSV read by the prototype is generated at `../data/policy-corpus.csv`.

| # | Heading | Term | Selected from | Found in (platforms · companies) | Matching sentences |
|---|---|---|---|---|---|
| 1 | Device data | required | Pinterest (2026-09-04) | 16/24 · 15/21 | 13 |
| 2 | Service usage | required | X (2026-09-22) | 21/24 · 18/21 | 27 |
| 3 | Location | optional | Facebook (2026-09-02) | 17/24 · 15/21 | 29 |
| 4 | Face and body | optional | X (2026-09-22) | 2/24 · 2/21 | 2 |
| 5 | Inferences | required | Moltbook (2026-09-24) | 13/24 · 13/21 | 8 |
| 6 | Interests | optional | Instagram (2026-09-04) | 16/24 · 13/21 | 40 |
| 7 | Sharing | required | Snapchat (2026-08-05) | 23/24 · 20/21 | 62 |
| 8 | Retention | required | TikTok (2026-09-22) | 20/24 · 17/21 | 29 |
| 9 | Change of ownership | required | BeReal (2026-07-07) | 11/24 · 11/21 | 8 |
| 10 | Data copy | required | BeReal (2026-07-07) | 16/24 · 15/21 | 16 |
| 11 | Deletion | required | Upscrolled (2026-07-27) | 15/24 · 13/21 | 18 |
| 12 | Residual data | required | Spotify (2026-07-01) | 10/24 · 9/21 | 10 |
| 13 | External sources | optional | Twitch (2026-08-13) | 14/24 · 11/21 | 13 |

Prevalence comes from keyword rules, so it measures where a practice is *mentioned*, not how a company carries it out. The matching-sentence counts in the table are the retained counts after question filtering. `clauses_13.csv` also preserves the pre-filter counts for comparison.

## Run it again

```
pip install -r requirements.txt
python scripts/01_extract_and_rank.py
python scripts/02_select_13.py
python scripts/03_tables.py
python scripts/04_export_runtime_csv.py
```

The pipeline was re-run from the supplied source CSV and verified against the policy corpus in the final My Room prototype. Stage 4 exports the same clause corpus to the CSV loaded by the web interface. The supporting runtime tables (introductory excerpts, history, platform references and metadata) were preserved from the final prototype and are not rebuilt by this pipeline.

## Note on the text

The sentences are quoted from the companies' published privacy policies (version dates in `platforms.csv`) for research and critique. Keep the source columns when reusing them. The supplied full policy-paragraph file is included for reproducibility; review its suitability for public redistribution before publishing the repository.
