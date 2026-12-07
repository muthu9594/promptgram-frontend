import { useEffect, useState } from "react";
import { Ratings } from "../api";
import DataTable from "../components/DataTable";
import ConfirmDialog from "../components/ConfirmDialog";

export default function RatingsPage() {
  const [rows, setRows] = useState(null);
  const [promptIdFilter, setPromptIdFilter] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState(null);

  const load = () => {
    const params = promptIdFilter ? { promptId: promptIdFilter } : {};
    Ratings.getAll(params)
      .then((res) => setRows(Array.isArray(res) ? res : res.items))
      .catch((e) => setError(e.message));
  };

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleDelete = async () => {
    await Ratings.removeByComposite(deleting.uid, deleting.promptId);
    setDeleting(null);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <h2>Ratings</h2>
      </div>

      <p className="state-msg" style={{ marginTop: -8 }}>
        Moderation view only — ratings come from users, not created here.
        Requires a <code>GET /api/rating</code> list endpoint on the backend (see README).
      </p>

      <div className="filter-row">
        <input
          placeholder="Filter by promptId…"
          value={promptIdFilter}
          onChange={(e) => setPromptIdFilter(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") load(); }}
        />
        <button className="btn-secondary" onClick={load}>Filter</button>
      </div>

      {error && <p className="form-error">{error}</p>}

      <DataTable
        rows={rows}
        keyField="_id"
        columns={[
          { key: "uid", label: "User" },
          { key: "promptId", label: "Prompt" },
          { key: "stars", label: "Stars" },
          { key: "comment", label: "Comment", render: (r) => r.comment || "—" },
          { key: "createdAt", label: "Date", render: (r) => new Date(r.createdAt).toLocaleDateString() }
        ]}
        onDelete={setDeleting}
      />

      {deleting && (
        <ConfirmDialog
          message={`Delete this rating from "${deleting.uid}" on "${deleting.promptId}"?`}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
