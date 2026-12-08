/* Illustrative framing never substitutes for the actual, stateful prototype. */
const guideArt={
1:`<div class="guide-kicker">01 · CONSENT / CONCEPT ILLUSTRATION</div><div class="guide-visual"><img src="img/template-room-empty.svg" alt="Original empty isometric room concept"></div><h1>Before the room is furnished.</h1>`,
2:`<div class="guide-kicker">02 · INSPECTION / CONCEPT ILLUSTRATION</div><div class="guide-visual"><img src="img/template-room-full.svg" alt="Original filled isometric room concept"></div><h1>Provided. Observed. Derived.</h1>`,
3:`<div class="guide-kicker">03 · COPY / DELETE · CONCEPT ILLUSTRATION</div><div class="guide-export"><figure class="visual-card"><img src="img/template-room-copy.svg" alt="Original illustration of a grey returned copy"><figcaption><b>Copy</b></figcaption></figure><figure class="visual-card"><img src="img/template-room-full.svg" alt="Original illustration of the coloured system room"><figcaption><b>Original</b></figcaption></figure></div><div class="export-source">Assigned Explore categories in some Instagram downloads · <a href="https://about.fb.com/news/2020/03/data-access-tools/" target="_blank" rel="noopener">META ANNOUNCEMENT, 2020</a></div><h1>A copy is not control of the original.</h1>`,
4:`<div class="guide-kicker">04 · RESULT / CONCEPT ILLUSTRATION</div><div class="guide-visual"><img src="img/template-room-full.svg" alt="Concept illustration of a system-held room, not a deletion result"></div><h1>What remains?</h1>`
};
function renderGuide(n){$('guideBody').innerHTML=guideArt[n]||'';$('guideRun').textContent=n===3?'Run live export →':'Continue to live demo →';}
function showGuide(on){$('liveGuide').hidden=!on;$('guideToggle').textContent=on?'VIEW LIVE':'ILLUSTRATED FRAME';$('guideToggle').setAttribute('aria-pressed',String(on));}
$('guideToggle').onclick=()=>showGuide($('liveGuide').hidden);
$('guideRun').onclick=()=>showGuide(false);
