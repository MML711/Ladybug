import { useState } from "react";

// Splits a list into pages for a table. If the list gets shorter (after a
// delete, say), the current page stays within the pages that still exist.
export default function usePagination(items, perPage) {
  const [page, setPage] = useState(1);

  const list = Array.isArray(items) ? items : [];
  const pageCount = Math.max(1, Math.ceil(list.length / perPage));
  const currentPage = Math.min(page, pageCount);
  const pageItems = list.slice((currentPage - 1) * perPage, currentPage * perPage);

  return { pageItems, currentPage, setPage, pageCount, total: list.length };
}
