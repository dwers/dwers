// Request page: fill in the search words (?q=) and the page the visitor came from (?from=<calculator id>).
const p = new URLSearchParams(location.search);
const q = (p.get('q') || '').slice(0, 80);
const from = (p.get('from') || '').replace(/[^a-z0-9-]/g, '').slice(0, 80);
const calc = document.getElementById('rq-calc');
if (calc && q && !calc.value) calc.value = q;
const page = document.getElementById('rq-page');
if (page && from) page.value = '/' + from;
