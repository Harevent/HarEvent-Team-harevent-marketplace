import { Children, cloneElement, isValidElement, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

function numberTableRows(content, start) {
  let row = start;
  function visit(node, inBody = false, inHead = false) {
    if (!isValidElement(node)) return node;
    if (node.type === "table") {
      return cloneElement(node, { className: [node.props.className, "ad-numbered-table"].filter(Boolean).join(" ") },
        Children.map(node.props.children, (child) => visit(child)));
    }
    if (node.type === "tr" && inHead) {
      return cloneElement(node, {}, <><th scope="col" className="ad-row-number">No.</th>{node.props.children}</>);
    }
    if (node.type === "tr" && inBody) {
      const cells = Children.toArray(node.props.children);
      if (cells.length === 1 && isValidElement(cells[0]) && cells[0].props.colSpan) {
        return cloneElement(node, {}, cloneElement(cells[0], { colSpan: cells[0].props.colSpan + 1 }));
      }
      row += 1;
      return cloneElement(node, {}, <>
        <td className="ad-row-number">{row}</td>
        {cells.map((cell, index) => index === 0 && isValidElement(cell)
          ? cloneElement(cell, { "data-row-number": row }) : cell)}
      </>);
    }
    if (!node.props.children) return node;
    return cloneElement(node, {}, Children.map(node.props.children, (child) =>
      visit(child, inBody || node.type === "tbody", inHead || node.type === "thead")));
  }
  return visit(content);
}

function pageButtons(current, pages) {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const visible = new Set([1, pages, current - 1, current, current + 1]);
  if (current <= 3) [2, 3, 4].forEach((n) => visible.add(n));
  if (current >= pages - 2) [pages - 1, pages - 2, pages - 3].forEach((n) => visible.add(n));
  const result = [];
  [...visible].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b).forEach((n) => {
    const last = result[result.length - 1];
    if (typeof last === "number" && n - last === 2) result.push(last + 1);
    else if (typeof last === "number" && n - last > 2) result.push("…");
    result.push(n);
  });
  return result;
}

export default function AdminPagination({ items, resetKey = "", pageSize = 10, children }) {
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(page, pages);
  useEffect(() => { setPage(1); }, [resetKey]);
  const start = (current - 1) * pageSize;
  return <>
{numberTableRows(children(items.slice(start, start + pageSize), start), start)}    {items.length > pageSize && <nav className="ad-pagination" aria-label="List pagination">
      <span className="ad-pagination-count">Showing {start + 1}–{Math.min(start + pageSize, items.length)} of {items.length}</span>
      <div className="ad-pagination-actions">
        <button type="button" className="ad-btn ad-btn-ghost" disabled={current === 1} onClick={() => setPage(current - 1)} aria-label="Previous page"><ChevronLeft size={15} /> Previous</button>
        {pageButtons(current, pages).map((number, index) => typeof number === "number"
          ? <button key={number} type="button" className={`ad-btn ad-page-number ${number === current ? "is-current" : "ad-btn-ghost"}`} aria-label={`Page ${number}`} aria-current={number === current ? "page" : undefined} onClick={() => setPage(number)}>{number}</button>
          : <span key={`gap-${index}`} aria-hidden="true">{number}</span>)}
        <button type="button" className="ad-btn ad-btn-ghost" disabled={current === pages} onClick={() => setPage(current + 1)} aria-label="Next page">Next <ChevronRight size={15} /></button>
      </div>
    </nav>}
  </>;
}
