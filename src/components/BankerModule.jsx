import { useState } from 'react';
import { safetyCheck, requestResources } from '../algorithms/banker';

const COLORS = ['#4f46e5', '#d97706', '#059669', '#db2777', '#0891b2', '#7c3aed', '#ea580c', '#65a30d'];

const PRESETS = {
  'Textbook example (safe)': {
    allocation: [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2]],
    max: [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]],
    available: [3, 3, 2],
  },
  'After P4 takes [3,3,0] (unsafe)': {
    allocation: [[0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [3, 3, 2]],
    max: [[7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3]],
    available: [0, 0, 2],
  },
};

const cloneMatrix = (mat) => mat.map((r) => [...r]);
const letter = (j) => String.fromCharCode(65 + j);
const color = (j) => COLORS[j % COLORS.length];
const toNum = (v) => Math.max(0, Number(v) || 0);

function Chips({ values }) {
  return (
    <span className="rchips">
      {values.map((v, j) => (
        <span key={j} className="rchip" style={{ background: color(j) }}>
          {letter(j)} {v}
        </span>
      ))}
    </span>
  );
}

function Panel({ n, title, children }) {
  return (
    <section className="panel">
      <div className="panel-head">
        <span className="badge">{n}</span>
        <h3>{title}</h3>
      </div>
      {children}
    </section>
  );
}

function Matrix({ title, subtitle, data, onChange, compare }) {
  const m = data[0] ? data[0].length : 0;
  return (
    <div className="matrix">
      <h4>{title}</h4>
      <p className="hint">{subtitle}</p>
      <table>
        <thead>
          <tr>
            <th></th>
            {Array.from({ length: m }, (_, j) => (
              <th key={j} style={{ color: color(j), borderBottom: `3px solid ${color(j)}` }}>
                {letter(j)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i}>
              <td><strong>P{i}</strong></td>
              {row.map((v, j) => (
                <td key={j}>
                  <input
                    className={`cell ${compare && v > compare[i][j] ? 'bad' : ''}`}
                    type="number"
                    min="0"
                    value={v}
                    onChange={(e) => onChange(i, j, toNum(e.target.value))}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function BankerModule() {
  const names = Object.keys(PRESETS);
  const first = PRESETS[names[0]];

  const [preset, setPreset] = useState(names[0]);
  const [allocation, setAllocation] = useState(cloneMatrix(first.allocation));
  const [max, setMax] = useState(cloneMatrix(first.max));
  const [available, setAvailable] = useState([...first.available]);
  const [step, setStep] = useState(null); // null = show all steps
  const [reqPid, setReqPid] = useState(1);
  const [reqVec, setReqVec] = useState([1, 0, 2]);
  const [reqResult, setReqResult] = useState(null);

  const n = allocation.length;
  const m = available.length;

  const loadPreset = (name) => {
    const p = PRESETS[name];
    setPreset(name);
    setAllocation(cloneMatrix(p.allocation));
    setMax(cloneMatrix(p.max));
    setAvailable([...p.available]);
    setStep(null);
    setReqResult(null);
  };

  const setCell = (setter) => (i, j, v) => {
    setter((mat) =>
      mat.map((row, r) => (r === i ? row.map((c, k) => (k === j ? v : c)) : row))
    );
    setReqResult(null);
  };

  const addProcess = () => {
    setAllocation((a) => [...a, Array(m).fill(0)]);
    setMax((a) => [...a, Array(m).fill(0)]);
    setReqResult(null);
  };
  const removeProcess = () => {
    setAllocation((a) => a.slice(0, -1));
    setMax((a) => a.slice(0, -1));
    setReqResult(null);
  };
  const addResource = () => {
    setAllocation((a) => a.map((r) => [...r, 0]));
    setMax((a) => a.map((r) => [...r, 0]));
    setAvailable((a) => [...a, 0]);
    setReqResult(null);
  };
  const removeResource = () => {
    setAllocation((a) => a.map((r) => r.slice(0, -1)));
    setMax((a) => a.map((r) => r.slice(0, -1)));
    setAvailable((a) => a.slice(0, -1));
    setReqResult(null);
  };

  const { safe, sequence, need, trace, stuck } = safetyCheck(allocation, max, available);
  const shown = step === null ? trace.length : Math.min(step, trace.length);
  const hasNegativeNeed = need.some((r) => r.some((v) => v < 0));
  const maxNeed = Math.max(1, ...need.flat());
  const doneSet = new Set(trace.slice(0, shown).map((t) => t.pid));
  const showStuck = !safe && shown === trace.length;

  const pid = Math.min(reqPid, n - 1);
  const reqRow = available.map((_, j) => reqVec[j] ?? 0);
  const checkRequest = () => setReqResult(requestResources(allocation, max, available, pid, reqRow));

  return (
    <div className="banker">
      <div className="tiles">
        <div className="tile"><span>Processes</span><strong>{n}</strong></div>
        <div className="tile"><span>Resource types</span><strong>{m}</strong></div>
        <div className="tile"><span>Available units</span><strong>{available.reduce((a, b) => a + b, 0)}</strong></div>
        <div className={`tile ${safe ? 'ok' : 'no'}`}>
          <span>System state</span>
          <strong>{safe ? 'SAFE' : 'UNSAFE'}</strong>
        </div>
      </div>

      <Panel n="1" title="Define the system">
        <div className="toolbar" style={{ marginBottom: 18 }}>
          <label>
            Example:{' '}
            <select value={preset} onChange={(e) => loadPreset(e.target.value)}>
              {names.map((name) => <option key={name} value={name}>{name}</option>)}
            </select>
          </label>
          <button className="secondary" onClick={addProcess} disabled={n >= 10}>+ Process</button>
          <button className="secondary" onClick={removeProcess} disabled={n <= 1}>− Process</button>
          <button className="secondary" onClick={addResource} disabled={m >= 8}>+ Resource</button>
          <button className="secondary" onClick={removeResource} disabled={m <= 1}>− Resource</button>
        </div>

        <div className="matrices">
          <Matrix
            title="Allocation"
            subtitle="Currently held"
            data={allocation}
            onChange={setCell(setAllocation)}
            compare={max}
          />
          <Matrix title="Max" subtitle="Maximum claim" data={max} onChange={setCell(setMax)} />

          <div className="matrix">
            <h4>Need</h4>
            <p className="hint">Max − Allocation (darker = needs more)</p>
            <table>
              <thead>
                <tr>
                  <th></th>
                  {Array.from({ length: m }, (_, j) => (
                    <th key={j} style={{ color: color(j), borderBottom: `3px solid ${color(j)}` }}>
                      {letter(j)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {need.map((row, i) => (
                  <tr key={i}>
                    <td><strong>P{i}</strong></td>
                    {row.map((v, j) => (
                      <td
                        key={j}
                        className="heat"
                        style={{
                          background: v < 0 ? '#fee2e2' : `rgba(79, 70, 229, ${(v / maxNeed) * 0.55})`,
                          color: v < 0 ? '#dc2626' : v / maxNeed > 0.6 ? '#fff' : 'inherit',
                        }}
                      >
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="matrix">
            <h4>Available</h4>
            <p className="hint">Free right now</p>
            <table>
              <thead>
                <tr>
                  {available.map((_, j) => (
                    <th key={j} style={{ color: color(j), borderBottom: `3px solid ${color(j)}` }}>
                      {letter(j)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {available.map((v, j) => (
                    <td key={j}>
                      <input
                        className="cell"
                        type="number"
                        min="0"
                        value={v}
                        onChange={(e) => {
                          setAvailable(available.map((a, k) => (k === j ? toNum(e.target.value) : a)));
                          setReqResult(null);
                        }}
                      />
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {hasNegativeNeed && (
          <p className="warn">Warning: a process has Allocation greater than its Max (red cells).</p>
        )}
      </Panel>

      <Panel n="2" title="Safety check">
        <div className={`banner ${safe ? 'safe' : 'unsafe'}`}>
          <div className="banner-title">{safe ? 'SAFE STATE' : 'UNSAFE STATE'}</div>
          {safe ? (
            <div className="seq">
              {sequence.map((p, i) => (
                <span key={p}>
                  <span className="pill">{p}</span>
                  {i < sequence.length - 1 && <span className="arrow">→</span>}
                </span>
              ))}
            </div>
          ) : (
            <p>
              No safe sequence exists. {stuck.join(', ')} cannot finish with the available
              resources, so deadlock is possible.
            </p>
          )}
        </div>

        <div className="ptiles">
          {allocation.map((_, i) => {
            const id = `P${i}`;
            const done = doneSet.has(id);
            const blocked = showStuck && stuck.includes(id);
            return (
              <div key={id} className={`ptile ${done ? 'done' : ''} ${blocked ? 'stuck' : ''}`}>
                <strong>{id}</strong>
                <span>{done ? '✓ finished' : blocked ? '✕ blocked' : 'waiting'}</span>
              </div>
            );
          })}
        </div>

        <div className="toolbar" style={{ margin: '18px 0 12px' }}>
          <button className="secondary" onClick={() => setStep(0)}>Start</button>
          <button className="secondary" onClick={() => setStep(Math.max(0, shown - 1))} disabled={shown === 0}>
            ◀ Prev
          </button>
          <button
            className="secondary"
            onClick={() => setStep(Math.min(trace.length, shown + 1))}
            disabled={shown >= trace.length}
          >
            Next ▶
          </button>
          <button className="secondary" onClick={() => setStep(null)}>Show all</button>
          <span className="hint">Step {shown} of {trace.length}</span>
        </div>

        <div className="timeline">
          {trace.slice(0, shown).map((t, i) => (
            <div key={i} className={`tstep ${step !== null && i === shown - 1 ? 'current' : ''}`}>
              <div className="tnum">{i + 1}</div>
              <div className="tbody">
                <div className="tname">{t.pid} can run</div>
                <div className="tline">Need <Chips values={t.need} /> ≤ Work <Chips values={t.before} /></div>
                <div className="tline">It finishes, so Work becomes <Chips values={t.after} /></div>
              </div>
            </div>
          ))}
          {shown === 0 && <p className="hint">Press Next ▶ to walk through the algorithm.</p>}
        </div>
      </Panel>

      <Panel n="3" title="Resource request">
        <p className="hint">Can a process safely get extra resources right now?</p>
        <div className="req">
          <label>
            Process{' '}
            <select value={pid} onChange={(e) => { setReqPid(Number(e.target.value)); setReqResult(null); }}>
              {allocation.map((_, i) => <option key={i} value={i}>P{i}</option>)}
            </select>
          </label>
          {available.map((_, j) => (
            <label key={j}>
              <span className="rchip" style={{ background: color(j) }}>{letter(j)}</span>{' '}
              <input
                className="cell"
                type="number"
                min="0"
                value={reqRow[j]}
                onChange={(e) => {
                  const v = toNum(e.target.value);
                  setReqVec(reqRow.map((x, k) => (k === j ? v : x)));
                  setReqResult(null);
                }}
              />
            </label>
          ))}
          <button onClick={checkRequest}>Check request</button>
        </div>

        {reqResult && (
          <div className={`banner ${reqResult.granted ? 'safe' : 'unsafe'}`} style={{ marginTop: 16 }}>
            <div className="banner-title">{reqResult.granted ? 'REQUEST GRANTED' : 'REQUEST DENIED'}</div>
            <p>{reqResult.reason}</p>
          </div>
        )}
      </Panel>
    </div>
  );
}
