export default function GanttChart({ gantt }) {
  const scale = 40; // har time unit = 40px
  const colors = ['#4f46e5', '#059669', '#d97706', '#dc2626', '#0891b2', '#7c3aed'];
  const colorFor = (pid) => {
    if (pid === 'Idle') return '#9ca3af';
    const n = parseInt(String(pid).replace(/\D/g, ''), 10) || 0;
    return colors[n % colors.length];
  };

  return (
    <div style={{ overflowX: 'auto', padding: '1rem 0' }}>
      <div style={{ display: 'flex' }}>
        {gantt.map((g, i) => (
          <div key={i} style={{ position: 'relative' }}>
            <div
              style={{
                width: (g.end - g.start) * scale,
                height: 48,
                background: colorFor(g.pid),
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid #fff',
                boxSizing: 'border-box',
              }}
            >
              {g.pid}
            </div>
            <span style={{ position: 'absolute', left: -4, top: 52, fontSize: 12 }}>
              {g.start}
            </span>
            {i === gantt.length - 1 && (
              <span style={{ position: 'absolute', right: -4, top: 52, fontSize: 12 }}>
                {g.end}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
