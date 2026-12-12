import { fcfs } from '../algorithms/fcfs';
import { sjf } from '../algorithms/sjf';
import { srtf } from '../algorithms/srtf';
import { priority } from '../algorithms/priority';
import { roundRobin } from '../algorithms/roundRobin';

const algos = {
  FCFS: fcfs,
  SJF: sjf,
  SRTF: srtf,
  Priority: priority,
  'Round Robin': roundRobin,
};

export default function ComparisonChart({ processes, quantum }) {
  const data = Object.entries(algos).map(([name, fn]) => ({
    name,
    ...fn(processes, quantum).averages,
  }));
  const max = Math.max(...data.flatMap((d) => [d.waiting, d.turnaround]), 1);
  const best = Math.min(...data.map((d) => d.waiting));

  const Bar = ({ value, color }) => (
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 2 }}>
      <div
        style={{
          width: `${(value / max) * 300}px`,
          height: 14,
          background: color,
        }}
      />
      <span style={{ marginLeft: 6, fontSize: 12 }}>{value.toFixed(2)}</span>
    </div>
  );

  return (
    <div style={{ marginTop: 24 }}>
      <h3>Algorithm Comparison</h3>
      <div style={{ fontSize: 12, marginBottom: 8 }}>
        <span style={{ color: '#4f46e5' }}>■</span> Avg WT &nbsp;
        <span style={{ color: '#d97706' }}>■</span> Avg TAT
      </div>
      {data.map((d) => (
        <div key={d.name} style={{ marginBottom: 10 }}>
          <strong>
            {d.name} {d.waiting === best && '(lowest WT)'}
          </strong>
          <Bar value={d.waiting} color="#4f46e5" />
          <Bar value={d.turnaround} color="#d97706" />
        </div>
      ))}
    </div>
  );
}
