// Read the research tables as CSV, then initialize the existing prototype.
let DATA;
(() => {
  const scriptURL = document.currentScript.src;
  const directory = new URL('../data/', scriptURL);

  // RFC 4180-style CSV: retain embedded commas, double quotes, line breaks,
  // empty fields, Unicode, and source order.
  function parseCSV(text) {
    const rows = [];
    let row = [], field = '', quoted = false;
    text = text.replace(/^\uFEFF/, '');
    function finishRow() {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    }
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c === '"' && text[i + 1] === '"') {
          field += '"';
          i++;
        } else if (c === '"') {
          quoted = false;
        } else {
          field += c;
        }
      } else if (c === '"' && field === '') {
        quoted = true;
      } else if (c === ',') {
        row.push(field);
        field = '';
      } else if (c === '\r' || c === '\n') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        finishRow();
      } else {
        field += c;
      }
    }
    if (quoted) throw new Error('Unclosed CSV quotation');
    if (field || row.length) finishRow();
    const headers = rows.shift();
    if (!headers) throw new Error('Empty CSV file');
    return rows.map(values => {
      if (values.length !== headers.length) throw new Error('Invalid CSV row');
      return Object.fromEntries(headers.map((h, i) => [h, values[i]]));
    });
  }

  async function readCSV(name) {
    const response = await fetch(new URL(name, directory));
    if (!response.ok) throw new Error(name + ': HTTP ' + response.status);
    return parseCSV(await response.text());
  }

  async function loadCorpus() {
    const [clauses, excerpts, history, platforms, metadata] = await Promise.all([
      readCSV('policy-corpus.csv'),
      readCSV('policy-pools.csv'),
      readCSV('policy-history.csv'),
      readCSV('policy-platforms.csv'),
      readCSV('policy-metadata.csv')
    ]);
    const pools = {}, hist = {}, plat = {}, clabel = {}, corpus = {};
    const months = [...new Set(history.map(r => r.month))];

    for (const r of excerpts) {
      (pools[r.category] ||= []).push({p:r.platform, d:r.version_date, q:r.excerpt});
    }
    for (const r of history) {
      const counts = hist[r.platform] ||= [];
      counts[months.indexOf(r.month)] = Number(r.count);
    }
    for (const r of platforms) {
      const p = plat[r.platform] ||= {d:r.version_date, r:{}, c:{}};
      p[r.section][r.category] = r.excerpt;
    }
    const stats = {};
    for (const r of metadata) {
      if (r.section === 'statistics') stats[r.key] = Number(r.value);
      else if (r.section === 'category_label') clabel[r.key] = r.value;
    }
    for (const r of clauses) {
      const group = corpus[r.term] ||= {
        n:Number(r.term), h:r.heading, cat:r.category,
        found_in:Number(r.found_in), companies:Number(r.companies), s:[]
      };
      group.s.push({
        p:r.platform, d:r.version_date, para:Number(r.paragraph),
        q:r.display_text, o:r.original_text, pick:Number(r.pick)
      });
    }
    if (Object.keys(corpus).length !== 13 || !Object.values(corpus).every(g => g.s.length) ||
        Object.keys(hist).length !== stats.nplat || !months.length ||
        !Object.values(hist).every(counts => counts.length === months.length && counts.every(Number.isFinite)) ||
        !Object.keys(pools).length) {
      throw new Error('Incomplete policy tables');
    }
    // Reconstruct exactly the data shape expected by room.js.
    return {pools, months, hist, nplat:stats.nplat, nlines:stats.nlines, plat, clabel, corpus};
  }

  function reportError(error) {
    console.error('Could not load My Room policy data:', error);
    const notice = document.createElement('p');
    notice.setAttribute('role', 'alert');
    notice.textContent = 'My Room could not load its policy CSVs. Open this page through a web server and reload.';
    notice.style.cssText = 'position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);padding:1em;background:white;color:black;border:2px solid black;z-index:9999;max-width:80%;';
    document.body.appendChild(notice);
  }

  loadCorpus().then(data => {
    DATA = data;
    const script = document.createElement('script');
    script.src = new URL('room.js', scriptURL).href;
    script.onerror = () => reportError(new Error('room.js failed to load'));
    document.body.appendChild(script);
  }).catch(reportError);
})();
