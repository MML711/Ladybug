// A short message where a list or panel has nothing to show yet, saying what
// would appear there and how to add it.
const EmptyState = ({ icon = "ni ni-archive-2", children, style }) => (
  <div className="text-center text-muted py-5 px-4" style={style}>
    <i
      className={`${icon} d-block mb-3`}
      style={{ fontSize: "1.75rem", opacity: 0.5 }}
      aria-hidden="true"
    />
    <p className="mb-0 text-sm">{children}</p>
  </div>
);

// The same, as the only row of an empty table.
export const EmptyRow = ({ colSpan, ...props }) => (
  <tr>
    <td colSpan={colSpan} className="border-0" style={{ whiteSpace: "normal" }}>
      <EmptyState {...props} />
    </td>
  </tr>
);

export default EmptyState;
