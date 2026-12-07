import { useEffect, useState } from "react";
import { Users } from "../api";
import DataTable from "../components/DataTable";
import ConfirmDialog from "../components/ConfirmDialog";

export default function UsersPage() {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState(null);
  const [error, setError] = useState(null);
  const [busyUid, setBusyUid] = useState(null);

  const load = () => Users.getAll({ page, limit: 20 }).then(setData).catch((e) => setError(e.message));
  useEffect(() => { load(); }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleFlag = async (user, flag) => {
    setBusyUid(user._id);
    try {
      await Users.setFlags(user._id, { [flag]: !user[flag] });
      load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyUid(null);
    }
  };

  const adjustCredits = async (user) => {
    const input = prompt(`Adjust credits for ${user.displayName || user._id} (current: ${user.credits}).\nEnter a positive or negative number:`);
    if (input === null || isNaN(Number(input))) return;
    await Users.updateCredits(user._id, Number(input));
    load();
  };

  const handleDelete = async () => {
    await Users.remove(deleting._id);
    setDeleting(null);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <h2>Users</h2>
      </div>

      {error && <p className="form-error">{error}</p>}

      <DataTable
        rows={data?.items}
        columns={[
          { key: "photoUrl", label: "", render: (r) => r.photoUrl ? <img className="thumb-sm round" src={r.photoUrl} alt="" /> : null },
          { key: "displayName", label: "Name" },
          { key: "email", label: "Email" },
          { key: "credits", label: "Credits" },
          {
            key: "flags",
            label: "Flags",
            render: (r) => (
              <div className="flag-row">
                <label><input type="checkbox" checked={!!r.isPremium} disabled={busyUid === r._id} onChange={() => toggleFlag(r, "isPremium")} /> Premium</label>
                <label><input type="checkbox" checked={!!r.isPro} disabled={busyUid === r._id} onChange={() => toggleFlag(r, "isPro")} /> Pro</label>
                <label><input type="checkbox" checked={!!r.isCreator} disabled={busyUid === r._id} onChange={() => toggleFlag(r, "isCreator")} /> Creator</label>
              </div>
            )
          }
        ]}
        onDelete={setDeleting}
        renderExtraActions={(r) => (
          <button className="link-btn" onClick={() => adjustCredits(r)}>Adjust Credits</button>
        )}
      />

      {data && data.totalPages > 1 && (
        <div className="pagination">
          <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Prev</button>
          <span>Page {data.page} of {data.totalPages}</span>
          <button disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
        </div>
      )}

      {deleting && (
        <ConfirmDialog
          message={`Delete user "${deleting.displayName || deleting._id}"? This only removes their profile document, not their auth account.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
