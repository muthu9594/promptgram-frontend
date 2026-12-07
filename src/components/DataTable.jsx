export default function DataTable({ columns, rows, keyField = "_id", onEdit, onDelete, renderExtraActions }) {
  if (!rows) return <p className="state-msg">Loading…</p>;
  if (rows.length === 0) return <p className="state-msg">Nothing here yet.</p>;

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>{col.label}</th>
            ))}
            <th className="actions-col">Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[keyField]}>
              {columns.map((col) => (
                <td key={col.key}>
                  {col.render ? col.render(row) : String(row[col.key] ?? "—")}
                </td>
              ))}
              <td className="actions-col">
                {renderExtraActions && renderExtraActions(row)}
                {onEdit && (
                  <button className="link-btn" onClick={() => onEdit(row)}>
                    Edit
                  </button>
                )}
                {onDelete && (
                  <button className="link-btn danger" onClick={() => onDelete(row)}>
                    Delete
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
