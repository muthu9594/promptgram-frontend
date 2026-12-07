import { useEffect, useState } from "react";
import { Prompts } from "../api";
import DataTable from "../components/DataTable";
import FormModal from "../components/FormModal";
import ConfirmDialog from "../components/ConfirmDialog";

const FIELDS = [
  { name: "_id", label: "ID (e.g. prompt_1090)", required: true },
  { name: "title", label: "Title", required: true },
  { name: "description", label: "Description", type: "textarea" },
  { name: "promptText", label: "Prompt Text", type: "textarea", required: true },
  { name: "authorName", label: "Author Name" },
  { name: "authorUid", label: "Author UID" },
  { name: "categoryId", label: "Category ID (e.g. all, portraits)" },
  { name: "packid", label: "Pack ID (e.g. pack_vintage_retro)" },
  { name: "tags", label: "Tags", type: "tags" },
  { name: "status", label: "Status", type: "select", options: ["pending", "approved", "rejected"] }
];

// Works with both the flattened schema (previewImageUrl at top level)
// and the older nested one (placeholders.previewImageUrl).
const imageOf = (p) => p.previewImageUrl ?? p.placeholders?.previewImageUrl;

export default function PromptsPage() {
  const [data, setData] = useState(null); // { items, total, page, totalPages }
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState(null);

  const load = () => {
    const params = { page, limit: 20 };
    if (statusFilter) params.status = statusFilter;
    if (search) params.search = search;
    Prompts.getAll(params).then(setData).catch((e) => setError(e.message));
  };

  useEffect(() => { load(); }, [page, statusFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const isEditMode = Boolean(editing?._id);

  const handleSubmit = async (values, file) => {
    if (isEditMode) {
      await Prompts.update(values._id, values, file);
    } else {
      // backend createPrompt reads promptData.id, so mirror _id into id
      await Prompts.create({ ...values, id: values._id }, file);
    }
    load();
  };

  const handleDelete = async () => {
    await Prompts.remove(deleting._id);
    setDeleting(null);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <h2>Prompts</h2>
        <button className="btn-primary" onClick={() => setEditing({ status: "pending" })}>
          + Add Prompt
        </button>
      </div>

      <div className="filter-row">
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <input
          placeholder="Search by title…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { setPage(1); load(); } }}
        />
        <button className="btn-secondary" onClick={() => { setPage(1); load(); }}>Search</button>
      </div>

      {error && <p className="form-error">{error}</p>}

      <DataTable
        rows={data?.items}
        columns={[
          { key: "img", label: "Image", render: (r) => <img className="thumb-sm" src={imageOf(r)} alt="" /> },
          { key: "packid", label: "Pack" },
          { key: "title", label: "Title" },
          { key: "categoryId", label: "Category" },
          { key: "status", label: "Status" },
          { key: "favCount", label: "♥" },
          { key: "avgRating", label: "★", render: (r) => r.avgRating?.toFixed(1) },
          { key: "viewCount", label: "Views" }
        ]}
        onEdit={(row) => setEditing({ ...row, promptText: row.promptText ?? row.placeholders?.promptText })}
        onDelete={setDeleting}
      />

      {data && data.totalPages > 1 && (
        <div className="pagination">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
          <span>Page {data.page} of {data.totalPages}</span>
          <button disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      )}

      {editing && (
        <FormModal
          title={isEditMode ? "Edit Prompt" : "New Prompt"}
          fields={isEditMode ? FIELDS.map((f) => (f.name === "_id" ? { ...f, disabled: true } : f)) : FIELDS}
          imageField={{ label: "Preview Image", existingUrl: imageOf(editing) }}
          initialValues={editing}
          onSubmit={handleSubmit}
          onClose={() => setEditing(null)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          message={`Delete prompt "${deleting.title}"?`}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
