import { useState } from "react";
import ImageUploadField from "./ImageUploadField";

/**
 * fields: [{ name, label, type: "text"|"textarea"|"number"|"checkbox"|"select"|"tags", options?, required? }]
 * imageField: { label, existingUrl, fileKey } - omit if this entity has no image
 * initialValues: object to prefill (edit mode) or {} (create mode)
 * onSubmit: (values, file) => Promise
 */
export default function FormModal({ title, fields, imageField, initialValues, onSubmit, onClose }) {
  const [values, setValues] = useState(() => {
    const v = { ...initialValues };
    fields.forEach((f) => {
      if (f.type === "tags" && Array.isArray(v[f.name])) {
        v[f.name] = v[f.name].join(", ");
      }
    });
    return v;
  });
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const setField = (name, value) => setValues((v) => ({ ...v, [name]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = { ...values };
      fields.forEach((f) => {
        if (f.type === "tags") {
          payload[f.name] = (payload[f.name] || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
        }
        if (f.type === "checkbox") {
          payload[f.name] = !!payload[f.name];
        }
      });
      await onSubmit(payload, file);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal form-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="close-btn-inline" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          {imageField && (
            <ImageUploadField
              label={imageField.label}
              existingUrl={imageField.existingUrl}
              onFileSelected={setFile}
            />
          )}

          {fields.map((f) => (
            <div className="field" key={f.name}>
              <label>{f.label}{f.required && " *"}</label>

              {f.type === "textarea" && (
                <textarea
                  value={values[f.name] || ""}
                  onChange={(e) => setField(f.name, e.target.value)}
                  required={f.required}
                  rows={3}
                />
              )}

              {f.type === "checkbox" && (
                <input
                  type="checkbox"
                  checked={!!values[f.name]}
                  onChange={(e) => setField(f.name, e.target.checked)}
                />
              )}

              {f.type === "select" && (
                <select
                  value={values[f.name] || ""}
                  onChange={(e) => setField(f.name, e.target.value)}
                  required={f.required}
                >
                  <option value="" disabled>Select…</option>
                  {f.options.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              )}

              {f.type === "tags" && (
                <input
                  type="text"
                  placeholder="comma, separated, tags"
                  value={values[f.name] || ""}
                  onChange={(e) => setField(f.name, e.target.value)}
                />
              )}

              {(!f.type || f.type === "text" || f.type === "number") && (
                <input
                  type={f.type === "number" ? "number" : "text"}
                  value={values[f.name] ?? ""}
                  onChange={(e) => setField(f.name, e.target.value)}
                  required={f.required}
                  disabled={f.disabled}
                />
              )}
            </div>
          ))}

          {error && <p className="form-error">{error}</p>}

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
