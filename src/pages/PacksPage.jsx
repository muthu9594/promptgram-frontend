import { useEffect, useState } from "react";
import { Packs } from "../api";
import DataTable from "../components/DataTable";
import FormModal from "../components/FormModal";
import ConfirmDialog from "../components/ConfirmDialog";

const FIELDS = [
  { name: "_id", label: "ID (e.g. pack_vintage_retro)", required: true },
  { name: "title", label: "Title", required: true },
  { name: "promptIds", label: "Prompt IDs", type: "tags" },
  { name: "isFeatured", label: "Featured", type: "checkbox" }
];

export default function PacksPage() {
  const [rows, setRows] = useState(null);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState(null);

  const load = () => Packs.getAll().then(setRows).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const isEditMode = Boolean(editing?._id);

  const handleSubmit = async (values, file) => {
    if (isEditMode) {
      await Packs.update(values._id, values, file);
    } else {
      await Packs.create(values, file);
    }
    load();
  };

  const handleDelete = async () => {
    await Packs.remove(deleting._id);
    setDeleting(null);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <h2>Packs</h2>
        <button className="btn-primary" onClick={() => setEditing({})}>
          + Add Pack
        </button>
      </div>

      {error && <p className="form-error">{error}</p>}

      <DataTable
        rows={rows}
        columns={[
          { key: "coverImageUrl", label: "Cover", render: (r) => <img className="thumb-sm" src={r.coverImageUrl} alt="" /> },
          { key: "title", label: "Title" },
          { key: "promptCount", label: "# Prompts" },
          { key: "isFeatured", label: "Featured", render: (r) => (r.isFeatured ? "Yes" : "No") }
        ]}
        onEdit={setEditing}
        onDelete={setDeleting}
        renderExtraActions={(r) => (
          <button className="link-btn" onClick={() => Packs.toggleFeatured(r._id).then(load)}>
            {r.isFeatured ? "Unfeature" : "Feature"}
          </button>
        )}
      />

      {editing && (
        <FormModal
          title={isEditMode ? "Edit Pack" : "New Pack"}
          fields={isEditMode ? FIELDS.map((f) => (f.name === "_id" ? { ...f, disabled: true } : f)) : FIELDS}
          imageField={{ label: "Cover Image", existingUrl: editing.coverImageUrl }}
          initialValues={editing}
          onSubmit={handleSubmit}
          onClose={() => setEditing(null)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          message={`Delete pack "${deleting.title}"?`}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
