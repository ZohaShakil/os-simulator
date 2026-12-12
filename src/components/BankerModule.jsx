import { useState } from 'react';
import { safetyCheck, requestResources } from '../algorithms/banker';

const initial = {
  allocation: [[0,1,0],[2,0,0],[3,0,2],[2,1,1],[0,0,2]],
  max:        [[7,5,3],[3,2,2],[9,0,2],[2,2,2],[4,3,3]],
  available:  [3,3,2],
};

function MatrixInput({ title, data, onChange }) {
  return (
    <div style={{ marginRight: 24 }}>
      <h4>{title}</h4>
      <table border="1" cellPadding="4">
        <tbody>
          {data.map((row, i) => (
            <tr key={i}>
              <td>P{i}</td>
              {row.map((v, j) => (
                <td key={j}>
                  <input
                    type="number" min="0" value={v} style={{ width: 45 }}
                    onChange={(e) => onChange(i, j, Math.max(0, Number(e.target.value)))}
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
  const [allocation, setAllocation] = useState(initial.allocation);
  const [max, setMax] = useState(initial.max);
  const [available, setAvailable] = useState(initial.available);
  const [reqPid, setReqPid] = useState(1);
  const [reqText, setReqText] = useState('1,0,2');
  const [reqResult, setReqResult] = useState(null);

  const setCell = (setter) => (i, j, v) =>
    setter((m) => m.map((row, r) => (r === i ? row.map((c, k) => (k === j ? v : c)) : row)));

  const { safe, sequence, steps, need } = safetyCheck(allocation, max, available);

  const checkRequest = () => {
    const request = reqText.split(',').map((x) => Number(x.trim()) || 0);
    if (request.length !== available.length) {
      setReqResult({ granted: false, reason: `Request mein ${available.length} values honi chahiye (comma se alag).` });
      return;
    }
    setReqResult(requestResources(allocation, max, available, Number(reqPid), request));
  };

  return (
    <div>
      <h2>Banker's Algorithm</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap' }}>
        <MatrixInput title="Allocation" data={allocation} onChange={setCell(setAllocation)} />
        <MatrixInput title="Max" data={max} onChange={setCell(setMax)} />
        <div>
          <h4>Available</h4>
          {available.map((v, j) => (
            <input
              key={j} type="number" min="0" value={v} style={{ width: 45, marginRight: 4 }}
              onChange={(e) => setAvailable(available.map((a, k) => (k === j ? Math.max(0, Number(e.target.value)) : a)))}
            />
          ))}
        </div>
      </div>

      <h4>Need (Max − Allocation)</h4>
      <table border="1" cellPadding="4">
        <tbody>
          {need.map((row, i) => (
            <tr key={i}>
              <td>P{i}</td>
              {row.map((v, j) => (
                <td key={j} style={{ color: v < 0 ? 'red' : 'inherit' }}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {need.some((r) => r.some((v) => v < 0)) && (
        <p style={{ color: 'red' }}>Warning: kisi process ki Allocation uski Max se zyada hai.</p>
      )}

      <h4>Safety Result</h4>
      <p style={{ fontWeight: 'bold', color: safe ? 'green' : 'red' }}>
        {safe ? `Safe state. Sequence: ${sequence.join(' → ')}` : 'Unsafe state (deadlock ka khatra)'}
      </p>
      <ol>
        {steps.map((s, i) => <li key={i}>{s}</li>)}
      </ol>

      <h4>Resource Request</h4>
      <label>Process: </label>
      <select value={reqPid} onChange={(e) => setReqPid(e.target.value)}>
        {allocation.map((_, i) => <option key={i} value={i}>P{i}</option>)}
      </select>
      <label style={{ marginLeft: 12 }}>Request: </label>
      <input value={reqText} onChange={(e) => setReqText(e.target.value)} style={{ width: 90 }} />
      <button onClick={checkRequest} style={{ marginLeft: 8 }}>Check</button>
      {reqResult && (
        <p style={{ color: reqResult.granted ? 'green' : 'red' }}>{reqResult.reason}</p>
      )}
    </div>
  );
}
