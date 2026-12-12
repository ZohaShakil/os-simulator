import { useState } from 'react';
import { fcfs } from './algorithms/fcfs';
import { sjf } from './algorithms/sjf';
import { srtf } from './algorithms/srtf';
import { priority } from './algorithms/priority';
import { roundRobin } from './algorithms/roundRobin';
import GanttChart from './components/GanttChart';
import BankerModule from './components/BankerModule';
import ComparisonChart from './components/ComparisonChart';

const algorithms = {
  FCFS: fcfs,
  SJF: sjf,
  SRTF: srtf,
  Priority: priority,
  'Round Robin': roundRobin,
};

const initial = [
  { pid: 'P1', arrival: 0, burst: 8, priority: 3 },
  { pid: 'P2', arrival: 1, burst: 4, priority: 1 },
  { pid: 'P3', arrival: 2, burst: 2, priority: 4 },
  { pid: 'P4', arrival: 3, burst: 1, priority: 2 },
];

export default function App() {
  const [tab, setTab] = useState('cpu');
  const [algo, setAlgo] = useState('FCFS');
  const [quantum, setQuantum] = useState(2);
  const [processes, setProcesses] = useState(initial);
  const [counter, setCounter] = useState(5); // agla PID number

  const addProcess = () => {
    setProcesses([
      ...processes,
      { pid: `P${counter}`, arrival: 0, burst: 1, priority: 1 },
    ]);
    setCounter(counter + 1);
  };

  const deleteProcess = (pid) =>
    setProcesses(processes.filter((p) => p.pid !== pid));

  // field badalne par validation: arrival >= 0, burst >= 1
  const updateProcess = (pid, field, raw) => {
    let value = Number(raw);
    if (field === 'arrival') value = Math.max(0, value);
    if (field === 'burst') value = Math.max(1, value);
    setProcesses(
      processes.map((p) => (p.pid === pid ? { ...p, [field]: value } : p))
    );
  };

  const { gantt, results, averages } = algorithms[algo](processes, quantum);

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>OS Simulator</h1>

      <div style={{ margin: '12px 0' }}>
        <button onClick={() => setTab('cpu')} disabled={tab === 'cpu'}>
          CPU Scheduling
        </button>
        <button
          onClick={() => setTab('banker')}
          disabled={tab === 'banker'}
          style={{ marginLeft: 8 }}
        >
          Banker's Algorithm
        </button>
      </div>

      {tab === 'banker' ? (
        <BankerModule />
      ) : (
        <>
          <h3>Processes</h3>
          <table border="1" cellPadding="6">
            <thead>
              <tr><th>PID</th><th>Arrival</th><th>Burst</th><th>Priority</th><th></th></tr>
            </thead>
            <tbody>
              {processes.map((p) => (
                <tr key={p.pid}>
                  <td>{p.pid}</td>
                  {['arrival', 'burst', 'priority'].map((field) => (
                    <td key={field}>
                      <input
                        type="number"
                        value={p[field]}
                        onChange={(e) => updateProcess(p.pid, field, e.target.value)}
                        style={{ width: 60 }}
                      />
                    </td>
                  ))}
                  <td>
                    <button onClick={() => deleteProcess(p.pid)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <button onClick={addProcess} style={{ marginTop: 8 }}>+ Add Process</button>

          <h3>Algorithm</h3>
          <select value={algo} onChange={(e) => setAlgo(e.target.value)}>
            {Object.keys(algorithms).map((name) => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>

          {algo === 'Round Robin' && (
            <label style={{ marginLeft: 12 }}>
              Quantum:{' '}
              <input
                type="number"
                min="1"
                value={quantum}
                onChange={(e) => setQuantum(Math.max(1, Number(e.target.value)))}
                style={{ width: 60 }}
              />
            </label>
          )}

          <GanttChart gantt={gantt} />

          <table border="1" cellPadding="6">
            <thead>
              <tr><th>PID</th><th>AT</th><th>BT</th><th>CT</th><th>TAT</th><th>WT</th><th>RT</th></tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.pid}>
                  <td>{r.pid}</td><td>{r.arrival}</td><td>{r.burst}</td>
                  <td>{r.completion}</td><td>{r.turnaround}</td>
                  <td>{r.waiting}</td><td>{r.response}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <p>
            Avg WT: {averages.waiting.toFixed(2)} | Avg TAT: {averages.turnaround.toFixed(2)} | Avg RT: {averages.response.toFixed(2)}
          </p>
          <ComparisonChart processes={processes} quantum={quantum} />
        </>
        
      )}
    </div>
  );
}
