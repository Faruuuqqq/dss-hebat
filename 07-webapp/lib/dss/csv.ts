export function csv(rows: (string | number)[][]) {
  return '\uFEFF' + rows.map(row => row.map(v => {
    let t = String(v);
    if (typeof v === 'string' && /^\s*[=+\-@\t\r]/.test(t))
      t = "'" + t;
    return '"' + t.replaceAll('"', '""') + '"';
  }).join(',')).join('\r\n');
}
