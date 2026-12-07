import { useState } from "react";

export default function ImageUploadField({ label, existingUrl, onFileSelected }) {
  const [preview, setPreview] = useState(existingUrl || null);

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    onFileSelected(file);
  };

  return (
    <div className="field">
      <label>{label}</label>
      {preview && <img className="img-preview" src={preview} alt="preview" />}
      <input type="file" accept="image/*" onChange={handleChange} />
    </div>
  );
}
