// Tests for engines/body-surface-area-calculator.js. Run: node tests/body-surface-area-calculator.test.mjs
// Expected values: a separate python3 computation of the published formulas (sources opened 2026-12-31:
// PMC5217729 Table 1, PubMed 650346 (Haycock), calculator.net and e-echocardiography.com formula lists):
//   python3 -c "import math
//   def all5(kg,cm): g=kg*1000; return [math.sqrt(cm*kg/3600), 0.007184*kg**0.425*cm**0.725, 0.024265*kg**0.5378*cm**0.3964,
//     0.0235*kg**0.51456*cm**0.42246, 0.0003207*cm**0.3*g**(0.7285-0.0188*math.log10(g))]
//   print([round(x,6) for x in all5(80,180)])"
// Order of each array: Mosteller, Du Bois, Haycock, Gehan-George, Boyd. Tolerance 0.000002 m² (6-decimal rounding of the python print).
import assert from 'node:assert/strict';
import { calculate } from '../engines/body-surface-area-calculator.js';

let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('PASS', name); };
const near = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol, `${msg}: got ${a}, expected ${b}`);
const IDS = ['mosteller', 'dubois', 'haycock', 'gehan', 'boyd'];
const run = (o) => calculate({ units: 'metric', height: 170, heightIn: '', weight: 70, formula: 'mosteller', ...o });
const c = (name, o, exp) => t(name, () => { const r = run(o); IDS.forEach((id, i) => near(r.bsa[id], exp[i], 2e-6, id)); });

c('80 kg, 180 cm (Mosteller exactly 2.00)', { weight: 80, height: 180 }, [2.0, 1.996421, 2.00656, 2.009483, 2.007355]);
c('70 kg, 170 cm', {}, [1.818119, 1.809708, 1.825677, 1.831289, 1.83467]);
c('newborn 3.5 kg, 50 cm', { weight: 3.5, height: 50 }, [0.220479, 0.208616, 0.224415, 0.23376, 0.229883]);
c('child 20 kg, 110 cm', { weight: 20, height: 110 }, [0.781736, 0.775022, 0.783217, 0.79971, 0.801749]);
c('55 kg, 160 cm', { weight: 55, height: 160 }, [1.563472, 1.563174, 1.565527, 1.576672, 1.57846]);
c('150 kg, 190 cm', { weight: 150, height: 190 }, [2.813657, 2.712074, 2.874618, 2.841055, 2.862987]);
c('very high 250 kg, 200 cm', { weight: 250, height: 200 }, [3.72678, 3.497338, 3.861186, 3.776113, 3.810811]);
// imperial: 150 lb = 68.0388555 kg, 5 ft 8 in = 172.72 cm (exact NIST factors 0.45359237 kg/lb, 2.54 cm/in)
c('imperial 150 lb, 5 ft 8 in', { units: 'imperial', weight: 150, height: 5, heightIn: 8 }, [1.806752, 1.808679, 1.809338, 1.81685, 1.815019]);
c('imperial height typed as 68 total inches', { units: 'imperial', weight: 150, height: 68, heightIn: '' }, [1.806752, 1.808679, 1.809338, 1.81685, 1.815019]);
c('imperial 100 lb, 5 ft 0 in', { units: 'imperial', weight: 100, height: 5, heightIn: 0 }, [1.385716, 1.390315, 1.384428, 1.398768, 1.398641]);
c('metric height typed in metres (1.8)', { weight: 80, height: 1.8 }, [2.0, 1.996421, 2.00656, 2.009483, 2.007355]);
t('headline follows the chosen formula (Du Bois 80 kg 180 cm = 1.996421)', () => {
  const r = run({ weight: 80, height: 180, formula: 'dubois' }); near(r.headline.amount, 1.996421, 2e-6, 'headline'); assert.equal(r.headline.display.unit, 'm²');
});
t('not medical advice note present', () => assert.ok(run({}).notes.some((n) => /not medical advice/.test(n))));
t('blank or zero weight / height gives a message, no throw', () => {
  for (const o of [{ weight: '' }, { weight: 0 }, { height: '' }, { height: 0 }, { weight: 'x' }]) { const r = run(o); assert.equal(r.headline.display.text, '–'); assert.match(r.summary, /Enter your/); }
});

console.log(`${pass} passed`);
