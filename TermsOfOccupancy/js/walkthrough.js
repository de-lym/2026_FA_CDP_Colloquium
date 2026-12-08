// Review-only walkthrough: each cue invokes the actual prototype, not a screenshot.
const WALK=[
 {name:'Consent',steps:[
  ['opening','My Room.exe','Open the platform before accepting its terms.'],
  ['intro','Before entering','13 terms define the conditions of entry.'],
  ['required','Required clause','Leave ends the visit. Agree to all skips the remaining terms.'],
  ['refusal','Refusal card','A required refusal produces a record of the terms not accepted.'],
  ['optional','Optional clause','No thanks refuses precise location without ending the visit.'],
  ['conditions','Search · entry','Available inputs reflect the consent choice. Search remains available.']
 ]},
 {name:'Room generation',steps:[
  ['searchResults','Search · results','Simulated public-data search retrieves records associated with a sample name.'],
  ['generate','Furnished room','Skip the generation animation and inspect the completed room.']
 ]},
 {name:'System operations',steps:[
  ['tracking','Tracking','Session activity and collection become measurable.'],
  ['log','System log','The system records what it receives, observes and infers.'],
  ['activity','Activity trace','Move the pointer in the room to reveal its live trace.'],
  ['terms','Terms and updates','A simulated policy update changes the conditions after entry.'],
  ['give','Give something','More information becomes another object in the room.']
 ]},
 {name:'Inspect / contest',steps:[
  ['sides','Records and consents','Compare the collected records with the conditions of consent.'],
  ['rough','Rough location','Refused location can still be derived from the device time zone.'],
  ['guess','Inferred attribute','One observation becomes an inference.'],
  ['contest','Contest an inference','A dispute records a disagreement, but does not erase the inference.']
 ]},
 {name:'Copy / delete',steps:[
  ['copy','Request copy','Not every record is returned.'],
  ['export','Export view','The copy is a partial version of the room.'],
  ['original','Original room','The system retains its own version.'],
  ['delete','Request deletion','Compare what is copied, deleted and retained.']
 ]},
 {name:'Custody record',steps:[
  ['front','Custody record · front','The record traces the visit and its data history.'],
  ['back','Custody record · back','The reverse reveals the resulting distribution of custody.']
 ]},
 {name:'Simulation records',steps:[
  ['rooms','Rooms · individual records','Compare the current room with 48 prebuilt simulated visitors.'],
  ['cluster','Map · cluster','Room sizes and data compositions become a collective spatial pattern.'],
  ['geography','Map · geography','Refused location is represented by time zone rather than a precise place.']
 ]}
];
const WALK_STEPS=WALK.flatMap((c,i)=>c.steps.map((s,j)=>({key:s[0],label:s[1],cue:s[2],chapter:i,sub:j,total:c.steps.length})));
