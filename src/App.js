import React, { useEffect, useState } from 'react';
import { bmiOf, rangeOf, weightAt, GUIDES, LIMITS, LB_PER_KG, CM_PER_IN } from './bmi';

const START = { cm: 170, kg: 65 };
const TAPE = { from: 5, to: 145 };
const REPO = 'https://github.com/praful-hobbies/bmi-calculator';

const clamp = (n, [min, max]) => Math.min(max, Math.max(min, n));

function useSaved(key, initial, allowed) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return allowed.includes(saved) ? saved : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try { localStorage.setItem(key, value); } catch { /* private window: just do not remember */ }
  }, [key, value]);
  return [value, setValue];
}

// Lets people type freely; the value is only applied when it is in range, and tidied up on leaving the field.
function NumberField({ label, unit, value, min, max, onChange }) {
  const [draft, setDraft] = useState(null);
  const shown = draft ?? String(value);
  const number = parseFloat(shown);
  const bad = draft !== null && !(number >= min && number <= max);
  return (
    <span className="number">
      <input
        type="text"
        inputMode="decimal"
        aria-label={label}
        aria-invalid={bad}
        value={shown}
        onFocus={(e) => e.target.select()}
        onChange={(e) => {
          const text = e.target.value.replace(',', '.');
          setDraft(text);
          const n = parseFloat(text);
          if (n >= min && n <= max) onChange(n);
        }}
        onBlur={() => {
          if (bad && !Number.isNaN(number)) onChange(clamp(number, [min, max]));
          setDraft(null);
        }}
      />
      <span aria-hidden="true">{unit}</span>
    </span>
  );
}

function Choice({ legend, name, options, value, onChange }) {
  return (
    <fieldset className="choice">
      <legend>{legend}</legend>
      <div>
        {Object.entries(options).map(([key, text]) => (
          <label key={key}>
            <input type="radio" name={name} checked={value === key} onChange={() => onChange(key)} />
            <span>{text}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Tape({ bmi, ranges }) {
  const marks = [];
  for (let n = TAPE.from; n <= TAPE.to; n += 1) marks.push(n);
  const at = (n) => `calc(${n - TAPE.from} * var(--unit))`;
  return (
    <div className="tape-window" aria-hidden="true">
      <div className="tape" style={{ '--bmi': bmi - TAPE.from, width: at(TAPE.to) }}>
        {ranges.map((r) => {
          const from = Math.max(r.from, TAPE.from);
          const to = Math.min(r.to, TAPE.to);
          return (
            <span key={r.name} className={`band ${r.tone}`} style={{ left: at(from), width: `calc(${to - from} * var(--unit))` }} />
          );
        })}
        {marks.map((n) => (
          <span key={n} className="mark" style={{ left: at(n) }}>{n}</span>
        ))}
      </div>
      <span className="pointer" />
    </div>
  );
}

export default function App() {
  const [cm, setCm] = useState(START.cm);
  const [kg, setKg] = useState(START.kg);
  const [units, setUnits] = useSaved('bmi-units', 'metric', ['metric', 'imperial']);
  const [guide, setGuide] = useSaved('bmi-guide', 'who', Object.keys(GUIDES));

  const metric = units === 'metric';
  const { ranges } = GUIDES[guide];
  const bmi = bmiOf(kg, cm);
  const range = rangeOf(bmi, guide);
  const healthy = ranges[1];

  const inches = Math.round(cm / CM_PER_IN);
  const setInches = (n) => setCm(clamp(n * CM_PER_IN, LIMITS.cm));
  const lb = Math.round(kg * LB_PER_KG);
  const setLb = (n) => setKg(clamp(n / LB_PER_KG, LIMITS.kg));

  const show = (bmiValue) => Math.round(weightAt(bmiValue, cm) * (metric ? 1 : LB_PER_KG));
  const weightUnit = metric ? 'kg' : 'lb';

  const weightText = (r) => {
    if (r.from === 0) return `under ${show(r.to)} ${weightUnit}`;
    if (r.to === Infinity) return `${show(r.from)} ${weightUnit} or more`;
    return `${show(r.from)} to ${show(r.to)} ${weightUnit}`;
  };
  const bmiText = (r) => {
    if (r.from === 0) return `under ${r.to}`;
    if (r.to === Infinity) return `${r.from} or more`;
    return `${r.from} to ${(r.to - 0.1).toFixed(1)}`;
  };

  const reset = (e) => {
    e.preventDefault();
    setCm(START.cm);
    setKg(START.kg);
  };

  return (
    <main>
      <h1>BMI calculator</h1>

      <section className="result" aria-label="Result">
        <Tape bmi={bmi} ranges={ranges} />
        <p className="reading" role="status">
          <strong>{bmi.toFixed(1)}</strong>
          <span className={`category ${range.tone}`}>{range.name}</span>
        </p>
        <p className="healthy-range">
          Healthy weight for your height is {show(healthy.from)} to {show(healthy.to)} {weightUnit}.
        </p>
      </section>

      <div className="columns">
        <form onSubmit={reset}>
          <div className="top-row">
            <Choice legend="Units" name="units" value={units} onChange={setUnits}
              options={{ metric: 'cm, kg', imperial: 'ft, lb' }} />
            <button type="submit">Reset</button>
          </div>

          <div className="measure">
            <span className="name">Height</span>
            {metric ? (
              <NumberField key="cm" label="Height in centimetres" unit="cm" value={Math.round(cm)}
                min={LIMITS.cm[0]} max={LIMITS.cm[1]} onChange={setCm} />
            ) : (
              <span className="pair">
                <NumberField key="ft" label="Height, feet" unit="ft" value={Math.floor(inches / 12)}
                  min={3} max={7} onChange={(ft) => setInches(Math.floor(ft) * 12 + (inches % 12))} />
                <NumberField key="in" label="Height, inches" unit="in" value={inches % 12}
                  min={0} max={11} onChange={(inch) => setInches(Math.floor(inches / 12) * 12 + inch)} />
              </span>
            )}
            <input type="range" aria-label="Height" min={LIMITS.cm[0]} max={LIMITS.cm[1]} step={metric ? 1 : CM_PER_IN}
              value={cm} aria-valuetext={metric ? `${Math.round(cm)} cm` : `${Math.floor(inches / 12)} ft ${inches % 12} in`}
              onChange={(e) => setCm(Number(e.target.value))} />
          </div>

          <div className="measure">
            <span className="name">Weight</span>
            {metric ? (
              <NumberField key="kg" label="Weight in kilograms" unit="kg" value={Math.round(kg * 10) / 10}
                min={LIMITS.kg[0]} max={LIMITS.kg[1]} onChange={setKg} />
            ) : (
              <NumberField key="lb" label="Weight in pounds" unit="lb" value={lb}
                min={67} max={440} onChange={setLb} />
            )}
            <input type="range" aria-label="Weight" min={LIMITS.kg[0]} max={LIMITS.kg[1]} step="0.5"
              value={kg} aria-valuetext={metric ? `${Math.round(kg * 10) / 10} kg` : `${lb} lb`}
              onChange={(e) => setKg(Number(e.target.value))} />
          </div>

        </form>

        <section>
          <Choice legend="Ranges" name="guide" value={guide} onChange={setGuide}
            options={{ who: GUIDES.who.label, indian: GUIDES.indian.label }} />
          <table>
            <thead>
              <tr><th scope="col">Category</th><th scope="col">BMI</th><th scope="col">Weight at your height</th></tr>
            </thead>
            <tbody>
              {ranges.map((r) => (
                <tr key={r.name} className={r === range ? 'current' : undefined} aria-current={r === range ? 'true' : undefined}>
                  <th scope="row"><i className={r.tone} aria-hidden="true" />{r.name}</th>
                  <td>{bmiText(r)}</td>
                  <td>{weightText(r)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <footer>
        <p>
          For adults aged 20 and over. BMI is a screening number, not a diagnosis: it cannot tell muscle from fat
          and does not apply during pregnancy. Ask a doctor what is right for you.
        </p>
        <p>
          Asian Indian ranges follow the{' '}
          <a href="https://pubmed.ncbi.nlm.nih.gov/19582986/">2009 Indian consensus statement</a>, which uses lower limits.
          {' '}<a href={REPO}>Source code on GitHub</a>
        </p>
      </footer>
    </main>
  );
}
