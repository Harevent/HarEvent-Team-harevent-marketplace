import AdminPagination from "./AdminPagination";

export const money = (value) => "₹" + Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });
export function exportReport(name, headers, rows) {
  const escape = (value) => {
    const text = String(value ?? "");
    return '"' + (/^[=+@\-\t\r]/.test(text) ? "'" + text : text).replace(/"/g, '""') + '"';
  };
  const csv = [headers, ...rows].map((row) => row.map(escape).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url; link.download = name + ".csv"; link.click();
  URL.revokeObjectURL(url);
}

export function Metrics({ items }) {
  return <section className="ad-kpi-grid">{items.map(([label, value, Icon, note], index) =>
    <article className="ad-kpi" key={label}>
      <div className="ad-kpi-top"><p className="ad-kpi-label">{label}</p><span className={"ad-kpi-icon " + ["is-plum", "is-sage", "is-maroon", "is-stone"][index % 4]}><Icon size={18} /></span></div>
      <p className="ad-kpi-value">{value}</p><p className="ad-kpi-note">{note}</p>
    </article>)}</section>;
}

export function Breakdown({ title, entries, format = (n) => n }) {
  const max = Math.max(1, ...entries.map(([, n]) => n));
  const colors = ["#6b0f1a", "#808f85", "#715577", "#b68a49", "#568497"];
  return <section className="ad-panel insight-breakdown">
    <div className="ad-panel-head"><h3 className="ad-panel-title">{title}</h3></div>
    <div className="insight-bars">{entries.length ? entries.map(([label, value], i) =>
      <div key={label} tabIndex={0} title={label + ": " + format(value)}>
        <div><span>{label}</span><strong>{format(value)}</strong></div>
        <div className="lead-bar-track"><i style={{ width: (value / max * 100) + "%", background: colors[i % colors.length] }} /></div>
      </div>) : <p className="ad-empty">No records available.</p>}</div>
  </section>;
}

export function groupCounts(items, key) {
  const counts = new Map();
  items.forEach((item) => { const label = item[key] || "Unknown"; counts.set(label, (counts.get(label) || 0) + 1); });
  return [...counts].sort((a, b) => b[1] - a[1]);
}

export function ReportTable({ headers, rows, resetKey = "" }) {
  return <AdminPagination items={rows} resetKey={resetKey}>{(page) =>
    <div className="ad-table-wrap"><table className="ad-table"><thead><tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{page.length ? page.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell ?? "—"}</td>)}</tr>)
        : <tr><td colSpan={headers.length}><div className="ad-empty">No matching records.</div></td></tr>}</tbody>
    </table></div>}</AdminPagination>;
}
