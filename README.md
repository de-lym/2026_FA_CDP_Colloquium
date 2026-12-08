# Terms of Occupancy

*Computational Design Practices · Fall 2026*

## Research

Providing data is not the same as controlling what it becomes. Digital platforms collect information through users' interactions and produce representations of them through inference and classification. The project asks what authority a person has over these representations, both while occupying a space and after leaving it.

Drawing on Obar and Oeldorf-Hirsch's *The Biggest Lie on the Internet* and Wachter and Mittelstadt's *A Right to Reasonable Inferences*, the research treats consent as a condition of entry rather than a guarantee of control over the inferences a system makes. Dunne and Raby's *Speculative Everything* informs the use of a fictional platform as a research method.

A comparative reading of privacy policies from 24 platforms produces 275 practice–sentence entries across 13 categories, from which one representative clause is selected per category. Selected statements are translated into computational rules to examine how policy language can shape the experience of an interface. These rules are design interpretations, not reconstructions of the platforms' actual algorithms. The [13 selected clauses](MyRoom/research/data/clauses_13.csv), [platform comparison matrix](MyRoom/research/data/platform_matrix.csv), and [research methodology](MyRoom/research/README.md) document the selection process. The [full curated corpus](MyRoom/data/policy-corpus.csv) is generated from that research pipeline and read by the prototype.

## [Terms of Occupancy](TermsOfOccupancy/index.html)

The title borrows from the language of spatial occupation to ask under what conditions a person inhabits an environment that collects and interprets their data. Cyworld's mini-room provides a point of comparison: a digital interior that its inhabitant could furnish as a form of self-expression. In *My Room*, this relationship is reversed. The room is furnished by a system that constructs a representation of its visitor.

The project develops this reversal through three acts:

- **Production:** How information becomes a representation of a person.
- **Authority:** What that person can inspect, contest, copy, or request to remove.
- **Custody:** What remains under the system's control after the person leaves.

## [My Room](MyRoom/index.html)

*My Room* is an interactive prototype in which a virtual room takes shape through information supplied by the visitor, browser observations, face imagery, and simulated retrieval of publicly available data. The system applies authored rules to produce attributes and inferences about its visitor.

Visitors can refuse certain forms of collection, inspect and dispute the resulting representation, request a copy, and attempt deletion. The simulation examines the difference between accessing one's data and having authority over what the system has made from it. Its profiles, public-data search, and retention outcomes are illustrative rather than records of actual platform behavior.

## [Spring Proposal](SpringProposal/index.html)

The proposed spring experiment extends these questions into a physical installation. Entry becomes a decision to participate in or bypass sensing; movement and position determine which parts of the resulting representation become visible. At the exit, the visitor receives a printed copy while a separate record remains within the space.

A second scenario introduces the transfer of the archive to another holder, while the visitor's copy remains unchanged. The two interactive proposal sheets simulate these conditions using synthetic records. The spring experiment asks whether translating collection, access, and departure into physical actions can make the consequences of occupancy more perceptible.

**Does leaving a space end its custody over what it has produced about a person?**

## Repository structure

```
index.html                       # Opens the presentation from the repository root
.nojekyll                        # Serve static files directly on GitHub Pages
TermsOfOccupancy/
  index.html                     # Presentation (title + 14 numbered slides)
  css/                           # Desktop, slide and walkthrough styles
  js/                            # Navigation, slide content, matrix, sequence and configuration
  img/                           # Presentation images, diagrams, cursor
  fonts/                         # Local fonts and credits
MyRoom/
  index.html                     # Standalone My Room prototype
  css/room.css                   # Prototype styling
  js/room.js                     # Prototype logic, consent, data and records UI
  js/policy-loader.js            # Loads the research CSVs
  data/                          # Policy corpus and supporting tables
    policy-corpus.csv            # 275 retained entries across 13 terms
    policy-pools.csv             # Introductory policy excerpts
    policy-history.csv           # Month-by-month policy history
    policy-platforms.csv         # Platform-level reference excerpts
    policy-metadata.csv          # Corpus counts and category labels
  research/                      # Reproducible clause-selection methodology
    README.md                    # Research process and selected clauses
    requirements.txt             # Python research dependencies
    scripts/                     # Extraction, ranking, selection and CSV export
    data/                        # Source, derived tables and 13-clause summary
  js/facefinder.js               # Embedded face-detection cascade
  js/vendor/                     # JSZip and pico.js (original license notices retained)
  img/                           # Interface assets
  fonts/                         # Local fonts and credits
SpringProposal/
  index.html                     # Two interactive proposal sheets
  css/proposal.css               # Proposal styling
  js/embed-mode.js               # Standalone / single-sheet embedding mode
  js/proposal.js                 # Drawing, visitor simulation and custody logic
  img/                           # Cursor asset
  fonts/                         # Local fonts and credits
```
