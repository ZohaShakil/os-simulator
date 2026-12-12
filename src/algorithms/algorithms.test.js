import { describe, it, expect } from 'vitest';
import { fcfs } from './fcfs';
import { sjf } from './sjf';
import { srtf } from './srtf';
import { priority } from './priority';
import { roundRobin } from './roundRobin';
import { safetyCheck, requestResources } from './banker';

const procs = [
  { pid: 'P1', arrival: 0, burst: 8, priority: 3 },
  { pid: 'P2', arrival: 1, burst: 4, priority: 1 },
  { pid: 'P3', arrival: 2, burst: 2, priority: 4 },
  { pid: 'P4', arrival: 3, burst: 1, priority: 2 },
];

describe('CPU scheduling (avg waiting time)', () => {
  it('FCFS', () => expect(fcfs(procs).averages.waiting).toBeCloseTo(7.0));
  it('SJF', () => expect(sjf(procs).averages.waiting).toBeCloseTo(5.5));
  it('SRTF', () => expect(srtf(procs).averages.waiting).toBeCloseTo(2.75));
  it('Priority', () => expect(priority(procs).averages.waiting).toBeCloseTo(6.75));
  it('Round Robin q=2', () =>
    expect(roundRobin(procs, 2).averages.waiting).toBeCloseTo(5.0));
});

describe('edge cases', () => {
  it('FCFS inserts Idle when CPU is free', () => {
    const r = fcfs([
      { pid: 'A', arrival: 0, burst: 2 },
      { pid: 'B', arrival: 5, burst: 1 },
    ]);
    expect(r.gantt.map((g) => g.pid)).toEqual(['A', 'Idle', 'B']);
  });

  it('does not mutate the input', () => {
    const copy = JSON.parse(JSON.stringify(procs));
    sjf(procs);
    priority(procs);
    expect(procs).toEqual(copy);
  });
});

describe("Banker's algorithm", () => {
  const allocation = [[0,1,0],[2,0,0],[3,0,2],[2,1,1],[0,0,2]];
  const max = [[7,5,3],[3,2,2],[9,0,2],[2,2,2],[4,3,3]];
  const available = [3, 3, 2];

  it('finds the safe sequence', () => {
    const r = safetyCheck(allocation, max, available);
    expect(r.safe).toBe(true);
    expect(r.sequence).toEqual(['P1', 'P3', 'P4', 'P0', 'P2']);
  });

  it('grants a safe request', () => {
    expect(requestResources(allocation, max, available, 1, [1, 0, 2]).granted).toBe(true);
  });

  it('denies a request above available', () => {
    expect(requestResources(allocation, max, available, 4, [3, 3, 0]).granted).toBe(false);
  });

  it('detects unsafe state', () => {
    expect(safetyCheck(allocation, max, [0, 0, 0]).safe).toBe(false);
  });
});
