import { useState } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

export default function Pagination({ current, total, onPage }) {
  if (total <= 1) return null;
  const pages = Array.from({ length: total }, (_, i) => i + 1);
  return (
    <div className="pagination-custom">
      <button className="pagination-btn" onClick={() => onPage(current - 1)} disabled={current === 1}>
        <FiChevronLeft />
      </button>
      {pages.map(p => (
        <button key={p} className={`pagination-btn ${p === current ? 'active' : ''}`} onClick={() => onPage(p)}>{p}</button>
      ))}
      <button className="pagination-btn" onClick={() => onPage(current + 1)} disabled={current === total}>
        <FiChevronRight />
      </button>
    </div>
  );
}

export function usePagination(items, perPage = 10) {
  const [page, setPage] = useState(1);
  const total = Math.ceil(items.length / perPage);
  const paginated = items.slice((page - 1) * perPage, page * perPage);
  const reset = () => setPage(1);
  return { paginated, page, total, setPage, reset };
}
