// Safety algorithm: safe sequence aur har step ki explanation lautata hai
export function safetyCheck(allocation, max, available) {
  const n = allocation.length;
  const m = available.length;

  const need = max.map((row, i) => row.map((v, j) => v - allocation[i][j]));
  const work = [...available];
  const finish = Array(n).fill(false);
  const sequence = [];
  const steps = [];

  const fits = (i) => need[i].every((v, j) => v <= work[j]);

  let progress = true;
  while (progress) {
    progress = false;
    for (let i = 0; i < n; i++) {
      if (!finish[i] && fits(i)) {
        steps.push(
          `P${i}: Need [${need[i]}] <= Work [${work}], to P${i} chal sakta hai. ` +
            `Finish hone par Work = [${work.map((w, j) => w + allocation[i][j])}]`
        );
        for (let j = 0; j < m; j++) work[j] += allocation[i][j];
        finish[i] = true;
        sequence.push(`P${i}`);
        progress = true;
      }
    }
  }

  const safe = finish.every(Boolean);
  if (!safe) {
    const stuck = finish.map((f, i) => (f ? null : `P${i}`)).filter(Boolean);
    steps.push(`${stuck.join(', ')} aage nahi barh sakte (Need > Work), isliye state unsafe hai.`);
  }

  return { safe, sequence, steps, need };
}

// Resource request: pehle checks, phir pretend-allocate karke safety check
export function requestResources(allocation, max, available, pid, request) {
  const need = max.map((row, i) => row.map((v, j) => v - allocation[i][j]));

  if (request.some((r, j) => r > need[pid][j])) {
    return { granted: false, reason: `P${pid} ne apni Max claim se zyada maanga hai.` };
  }
  if (request.some((r, j) => r > available[j])) {
    return { granted: false, reason: `Resources abhi available nahi hain, P${pid} ko wait karna hoga.` };
  }

  const newAlloc = allocation.map((row, i) =>
    i === pid ? row.map((v, j) => v + request[j]) : [...row]
  );
  const newAvail = available.map((v, j) => v - request[j]);
  const result = safetyCheck(newAlloc, max, newAvail);

  return result.safe
    ? { granted: true, reason: `Request grant ho sakti hai. Safe sequence: ${result.sequence.join(' → ')}`, result }
    : { granted: false, reason: 'Request grant karne se system unsafe ho jayega, isliye deny.', result };
}
