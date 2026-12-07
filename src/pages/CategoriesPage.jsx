import { useEffect, useState } from "react";
import { Categories } from "../api";
import DataTable from "../components/DataTable";
import FormModal from "../components/FormModal";
import ConfirmDialog from "../components/ConfirmDialog";

const FIELDS = [
  { name: "_id", label: "ID (e.g. portraits)", required: true },
  { name: "name", label: "Name", required: true },
  { name: "iconUrl", label: "Icon (emoji, e.g. 👤 — or upload an image below)" },
  { name: "sortOrder", label: "Sort Order", type: "number" }
];

export default function CategoriesPage() {
  const [rows, setRows] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState(null);

  const load = () => Categories.getAll().then(setRows).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const isEditMode = Boolean(editing?._id);

  const handleSubmit = async (values, file) => {
    if (isEditMode) {
      await Categories.update(values._id, values, file);
    } else {
      await Categories.create(values, file);
    }
    load();
  };

  const handleDelete = async () => {
    await Categories.remove(deleting._id);
    setDeleting(null);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <h2>Categories</h2>
        <button className="btn-primary" onClick={() => setEditing({ sortOrder: (rows?.length || 0) + 1 })}>
          + Add Category
        </button>
      </div>

      {error && <p className="form-error">{error}</p>}

      <DataTable
        rows={rows}
        columns={[
          { key: "iconUrl", label: "Icon", render: (r) => r.iconUrl?.startsWith("http") ? <img className="thumb-sm" src={r.iconUrl} alt="" /> : <span style={{ fontSize: 20 }}>{r.iconUrl}</span> },
          { key: "name", label: "Name" },
          { key: "sortOrder", label: "Order" }
        ]}
        onEdit={setEditing}
        onDelete={setDeleting}
      />

      {editing && (
        <FormModal
          title={isEditMode ? "Edit Category" : "New Category"}
          fields={isEditMode ? FIELDS.map((f) => (f.name === "_id" ? { ...f, disabled: true } : f)) : FIELDS}
          imageField={{ label: "Icon Image (optional, overrides emoji)", existingUrl: editing.iconUrl?.startsWith("http") ? editing.iconUrl : null }}
          initialValues={editing}
          onSubmit={handleSubmit}
          onClose={() => setEditing(null)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          message={`Delete category "${deleting.name}"?`}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
