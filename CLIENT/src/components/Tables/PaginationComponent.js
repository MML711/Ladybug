import React from "react";
import { Pagination, PaginationItem, PaginationLink } from "reactstrap";

// The page links under a table. Shows nothing when everything fits on one page.
export default function PaginationComponent({
  total = 0,
  itemsPerPage = 10,
  currentPage = 1,
  onPageChange,
}) {
  const totalPages = Math.ceil(total / itemsPerPage);
  if (totalPages <= 1) return null;

  // Only real pages: "previous" on page 1 and "next" on the last page do nothing.
  const goTo = (page) => (event) => {
    event.preventDefault();
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      onPageChange(page);
    }
  };

  return (
    <Pagination className="mb-0" listClassName="mb-0" aria-label="Pages">
      <PaginationItem disabled={currentPage === 1}>
        <PaginationLink previous href="#" onClick={goTo(currentPage - 1)} />
      </PaginationItem>
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
        <PaginationItem key={page} active={page === currentPage}>
          <PaginationLink href="#" onClick={goTo(page)}>
            {page}
          </PaginationLink>
        </PaginationItem>
      ))}
      <PaginationItem disabled={currentPage === totalPages}>
        <PaginationLink next href="#" onClick={goTo(currentPage + 1)} />
      </PaginationItem>
    </Pagination>
  );
}
