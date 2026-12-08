const S = [
  {
    "id": "01",
    "act": "",
    "t": "PRESENTATION",
    "ix": "Title",
    "win": "title",
    "time": "Silent",
    "say": "",
    "cue": "Open Presentation; let the loading window resolve. Hold title; click Start."
  },
  {
    "id": "02",
    "act": "I · PROBLEM",
    "t": "01 — WHAT BUILDS THE FEED?",
    "ix": "01 What builds the feed?",
    "win": "research",
    "time": "",
    "say": "Instagram uses activity to create a personalized feed. Its recommendation explanations reveal some of the signals used, but not the full picture of what data is collected, how it is used, or with whom it is shared.",
    "cue": "Show the post and reel explanations from Meta’s 29 June 2023 announcement. Point to the selected activity-based reasons. The screenshots illustrate recommendation explanations, not the full scope of data collection or sharing."
  },
  {
    "id": "03",
    "act": "I · PROBLEM",
    "t": "02 — WHAT REMAINS HIDDEN?",
    "ix": "02 What remains hidden?",
    "win": "research",
    "time": "",
    "say": "Facebook’s 2019 location notice gives a concrete example: limiting access to precise device location does not rule out location estimates based on other signals. Choosing what to provide is not the same as controlling what the system produces.\n\nTerms of Occupancy asks what a system produces from someone’s presence, and what authority that person retains over it.",
    "cue": "Show the two cropped settings screens, then point to Facebook’s own statement on the right. Historical Facebook notice (2019), not a claim about current Instagram settings or continuous precise tracking."
  },
  {
    "id": "04",
    "act": "I · PROBLEM",
    "t": "03 — WHO FURNISHES THE ROOM?",
    "ix": "03 Who furnishes the room?",
    "win": "research",
    "time": "",
    "say": "Cyworld allowed users to represent themselves by selecting and arranging virtual objects. My Room reverses this process: the system furnishes a room with information provided, observed or inferred about its occupant. Who has authority over that representation?",
    "cue": "Point to the selected furniture and decorative objects on the left, then the collection monitor, inference log and data-source gradient in the redrawn My Room prototype on the right. The left image is an annotated finished miniroom, not the editor. Cyworld offered a platform-defined selection of items for self-expression; see Park Ji-young, Cyworld design team leader, Design Jungle (9 Dec 2002), https://www.jungle.co.kr/magazine/6946. The comparison is about modes of authorship, not complete autonomy or ownership."
  },
  {
    "id": "05",
    "act": "II · METHOD",
    "t": "04 — WHO CONTROLS THE ROOM?",
    "ix": "04 Who controls the room?",
    "win": "research",
    "time": "",
    "say": "The project examines three connected questions: how a representation is produced, what authority its occupant has over it, and what remains under system control after departure.",
    "cue": "Read the three diagrams from left to right: collected and inferred data construct a room; inspection and contestation expose limits to authority; retention and circulation can persist beyond departure. These are connected research dimensions, not a chronological project history."
  },
  {
    "id": "06",
    "act": "II · METHOD",
    "t": "05 — PRECEDENTS",
    "ix": "05 Precedents",
    "win": "research",
    "time": "",
    "say": "I Agree makes the scale of agreements visible. Data Selfie visualizes an inferred profile, and Stealing Ur Feelings makes automated interpretation experiential. This project asks whether seeing a representation gives the person any authority over it.",
    "cue": "Show the three projects together: Dima Yarovinsky’s printed agreements; Hang Do Thi Duc and Regina Flores Mir’s Data Selfie installation (artist symposium PDF, p. 8); Noah Levenson’s facial-landmark still (It’s Nice That, 1 Nov 2019)."
  },
  {
    "id": "07",
    "act": "II · METHOD",
    "t": "06 — CORPUS",
    "ix": "06 Policy corpus",
    "win": "research",
    "time": "",
    "say": "The research assembled privacy-policy records from 24 platforms and retained 275 sentence entries. The following matrix maps reported keyword matches across these documents; it is not an audit of actual platform behavior.",
    "cue": "Show the three corpus counts."
  },
  {
    "id": "08",
    "act": "II · METHOD",
    "t": "07 — MATRIX",
    "ix": "07 The complete matrix",
    "win": "research",
    "time": "Silent",
    "say": "",
    "cue": "Hold the full matrix long enough to register the scale and variation. Each highlighted cell is a reported keyword match in that platform’s privacy-policy record; the total at the right is the number of matching platforms out of 24, not a count of sentences or verified platform behavior."
  },
  {
    "id": "09",
    "act": "II · METHOD",
    "t": "08 — 13 PRACTICES",
    "ix": "08 Thirteen practices",
    "win": "research",
    "time": "",
    "say": "The thirteen categories follow a record from collection and interpretation to circulation, retention, copying and deletion. A selected passage from each category informed a fictional term, then a rule.",
    "cue": "Show all 13 terms; do not read the list. Grouping is an editorial interpretation; original numbering is preserved."
  },
  {
    "id": "10",
    "act": "II · METHOD",
    "t": "09 — TRANSLATION",
    "ix": "09 From a clause to a rule",
    "win": "research",
    "time": "",
    "say": "For example, a policy describes inferring interests from activity. My Room translates that general practice into a deliberately simple rule: after 2.5 seconds of accumulated cursor dwell on an eligible object, the system adds an inferred interest as another object in the room. The inference is a guess, not the occupant’s expressed preference.",
    "cue": "Point across the Snapchat excerpt (corpus capture 5 August 2026, category 5), simplified dwell logic and illustrated example. My Room's existing Term 6 triggers the rule; the diagram is an authored interpretation, not Snapchat's algorithm. The pictured result uses an illustrative photo title, Boston, July, and example cursor duration of 2.6 seconds; it is not a screenshot or a claim that My Room reads filenames. The depicted profile record represents the actual general inference rule. Eligibility also requires active tracking, term 6 consent, no prior inference on the object and the prototype's inference limit."
  },
  {
    "id": "11",
    "act": "III · PROTOTYPE",
    "t": "10 — MY ROOM.EXE",
    "ix": "10 My Room.exe",
    "win": "research",
    "say": "My Room is a fictional platform built from those terms. Information becomes furniture, and a room is assembled around the visitor. The question is not simply what the room knows, but what the visitor can do about it.",
    "cue": "Introduce the fictional platform with the prototype concept illustration. Click Start simulation when ready for the live demo.",
    "time": ""
  },
  {
    "id": "12",
    "act": "III · PROTOTYPE",
    "t": "MY ROOM.EXE",
    "ix": "11 Live demonstration",
    "win": "exe",
    "live": true,
    "h": "Live demonstration",
    "say": "Two terms are required to enter. Location and camera access are declined. Some records are based on browser readings; outside-profile searches and transfers are simulated.",
    "cue": "Use a sample name. Read the terms; agree to 1–2, decline 3–4, accept 5–13. No GPS or camera. Proceed through the simulated search and enter.",
    "time": ""
  },
  {
    "id": "13",
    "act": "IV · PROPOSAL",
    "t": "12 — SPATIAL MECHANISMS",
    "ix": "12 Spatial mechanisms",
    "win": "research",
    "time": "",
    "say": "For the next stage, three spatial references inform different mechanisms: bodily interaction, mediated visibility, and a printed trace that can leave with the visitor. In Bruce Nauman’s corridor, approaching the monitors makes the visitor’s live image appear smaller rather than larger. Physical proximity does not guarantee greater access to a representation.",
    "cue": "Show Oscillo-Topia, Bruce Nauman’s Live-Taped Video Corridor (1970), and Choosatron. These are references for spatial mechanisms, not precedents for data governance."
  },
  {
    "id": "14",
    "act": "IV · PROPOSAL",
    "t": "13 — SPATIAL EXPERIMENT",
    "ix": "13 A spatial experiment",
    "win": "studies",
    "time": "",
    "say": "Next semester, the project will test whether a physical space can make these distinctions more legible. At entry, visitors can opt in to sensing or bypass it. A partition changes what they can see of the same representation. At exit, a receipt provides a copy. Under the same rules as the browser, the experiment asks whether visitors better understand what is collected, inferred, returned and retained.",
    "cue": "Choose Route 1 to demonstrate scanning, the generated room, exportable view, records cluster and the printed record; or Route 2 to bypass sensing and go straight to the record. This is a proposed installation, with no live sensors or real participant records.",
    "study": "input",
    "h": "A spatial experiment",
    "s": "Proposed installation"
  },
  {
    "id": "15",
    "act": "IV · PROPOSAL",
    "t": "14 — DEPARTURE / CUSTODY",
    "ix": "14 Departure and custody",
    "win": "studies",
    "time": "Silent hold",
    "say": "Leaving ends the visit, not the record. The visitor carries a printed copy while the platform retains its representation. If the platform changes hands, that copy stays exactly as issued and no longer identifies the current holder. The record stays, and can change hands without the visitor.",
    "cue": "Click Leave the room; once the visitor reaches the far side, click When the platform changes hands. Hold on the unchanged receipt, the Out of date stamp, the new owner segment and the Term 9 evidence. The figure 11/24 is the number of policies with a reported keyword match for transfer of ownership, not an audit of transfers.",
    "study": "custody",
    "h": "Departure and custody",
    "s": "Proposed · simulated custody"
  }
];
const DEMO_BEATS = {
  "A": {
    "say": "Two terms are required to enter. Location and camera access are declined. Some records are based on browser readings; outside-profile searches and transfers are simulated.",
    "cue": "Use a sample name. Read the terms; agree to 1–2, decline 3–4, accept 5–13. No GPS or camera. Proceed through the simulated search and enter.",
    "time": ""
  },
  "B": {
    "say": "",
    "cue": "Let the records populate and the room expand. Wait until the room has finished furnishing before inspecting anything.",
    "time": "Silent"
  },
  "C": {
    "say": "Despite refusal, a rough region appears. A single clock reading also becomes a behavioral guess: [read the live label]. The visitor can inspect its origin and dispute it, but the system retains the record, now marked as disputed.",
    "cue": "Focus Rough location; focus the clock-based guess; click Dispute. The label changes with the local time. Close the details.",
    "time": ""
  },
  "D": {
    "say": "Meta announced in 2020 that some Instagram downloads would include assigned Explore categories. A copy can contain inferences. Here, the export includes the region, but not the disputed guess; the system retains the original.",
    "cue": "Click Request copy. Compare the returned copy and original; keep the two records in view. The Meta announcement is historical, not a description of current export fields.",
    "time": ""
  },
  "E": {
    "say": "Deletion is a separate request. The region is marked deleted, although a backup may remain. The disputed guess stays. These are the prototype’s designed outcomes, not universal platform practices.",
    "cue": "Click Request deletion. Show Where everything went; compare the same two records. Do not imply inferred data are categorically excluded from real-world rights. Then open the data card.",
    "time": ""
  },
  "F": {
    "say": "The data card traces those same records back to their sources, governing terms and outcomes. Seeing what the room produces is not the same as controlling it.",
    "cue": "Click Result in Sequence or Record in the prototype. Point to the rough location and disputed behavioral guess in the custody record. Read the live copy and deletion totals; turn the card over if time allows.",
    "time": ""
  }
};
