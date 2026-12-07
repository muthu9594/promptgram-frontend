import { useEffect, useState } from "react";
import { Banners } from "../api";
import DataTable from "../components/DataTable";
import FormModal from "../components/FormModal";
import ConfirmDialog from "../components/ConfirmDialog";

const FIELDS = [
  { name: "_id", label: "ID (e.g. banner_pk_pack_anime_3d)", required: true },
  { name: "title", label: "Title", required: true },
  { name: "targetType", label: "Target Type", type: "select", options: ["PK", "PR"], required: true },
  { name: "targetValue", label: "Target Value (e.g. pack_anime_3d)", required: true },
  { name: "sortOrder", label: "Sort Order", type: "number" },
  { name: "isActive", label: "Active", type: "checkbox" }
];

export default function BannersPage() {
  const [rows, setRows] = useState(null);
  const [editing, setEditing] = useState(null); // null = closed, {} = create, {...} = edit
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState(null);

const load = () => {
  Banners.getAll()
    .then((data) => {
      console.log("Banners data:", data);
      setRows(data);
    })
    .catch((e) => setError(e.message));
};

  useEffect(() => { load();

    
   }, []);

  const handleSubmit = async (values, file) => {
    // editing._id is only pre-filled when opening the modal from an
    // existing row (see onEdit={setEditing} below), so its presence
    // at open-time reliably tells us create vs. update.
    if (isEditMode) {
      await Banners.update(values._id, values, file);
    } else {
      await Banners.create(values, file);
    }
    load();
  };

  const isEditMode = Boolean(editing?._id);

  const handleDelete = async () => {
    await Banners.remove(deleting._id);
    setDeleting(null);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <h2>Banners</h2>
        <button className="btn-primary" onClick={() => setEditing({ isActive: true, sortOrder: (rows?.length || 0) + 1 })}>
          + Add Banner
        </button>
      </div>

      {error && <p className="form-error">{error}</p>}

      <DataTable
        rows={rows}
        columns={[
          { key: "imageUrl", label: "Image", render: (r) => <img className="thumb-sm" src={r.imageUrl} alt="" /> },
          { key: "title", label: "Title" },
          { key: "targetType", label: "Target" },
          { key: "targetValue", label: "Value" },
          { key: "sortOrder", label: "Order" },
          { key: "isActive", label: "Active", render: (r) => (r.isActive ? "Yes" : "No") }
        ]}
        onEdit={setEditing}
        onDelete={setDeleting}
        renderExtraActions={(r) => (
          <button className="link-btn" onClick={() => Banners.toggle(r._id).then(load)}>
            {r.isActive ? "Deactivate" : "Activate"}
          </button>
        )}
      />

      {editing && (
        <FormModal
          title={editing._id ? "Edit Banner" : "New Banner"}
          fields={editing._id ? FIELDS.map((f) => (f.name === "_id" ? { ...f, disabled: true } : f)) : FIELDS}
          imageField={{ label: "Banner Image", existingUrl: editing.imageUrl }}
          initialValues={editing}
          onSubmit={handleSubmit}
          onClose={() => setEditing(null)}
        />
      )}

      {deleting && (
        <ConfirmDialog
          message={`Delete banner "${deleting.title}"?`}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
