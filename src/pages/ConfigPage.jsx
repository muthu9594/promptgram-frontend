import { useEffect, useState } from "react";
import { Config } from "../api";

/**
 * Each config section = one document in the `config` collection.
 * Field `type`: "text" | "number" | "checkbox" | "textarea".
 * Keys match your Firestore field names exactly (including the existing
 * "rewareded_ios" spelling) so the mobile app keeps reading the same names.
 */
const SECTIONS = [
  {
    key: "ads",
    label: "Ads",
    fields: [
      { name: "native_android", label: "AdMob Native (Android)", type: "text" },
      { name: "native_ios", label: "AdMob Native (iOS)", type: "text" },
      { name: "rewarded_android", label: "AdMob Rewarded (Android)", type: "text" },
      { name: "rewareded_ios", label: "AdMob Rewarded (iOS)", type: "text" },
      { name: "meta_native_android", label: "Meta Native (Android)", type: "text" },
      { name: "meta_rewarded_android", label: "Meta Rewarded (Android)", type: "text" },
      { name: "prompts_per_ad", label: "Prompts per ad", type: "number" }
    ]
  },
  {
    key: "app_settings",
    label: "App Settings",
    fields: [
      { name: "adNetwork", label: "Ad network (e.g. meta / admob)", type: "text" },
      { name: "isAdsEnabled", label: "Ads enabled", type: "checkbox" },
      { name: "isUnlockPromptAdLoadFailed", label: "Unlock-prompt ad load failed (fallback)", type: "checkbox" },
      { name: "isUnlockImagePromptAdLoadFailed", label: "Unlock-image-prompt ad load failed (fallback)", type: "checkbox" },
      { name: "max_image_prompts", label: "Max image prompts (free)", type: "number" },
      { name: "max_image_prompts_pro", label: "Max image prompts (pro)", type: "number" },
      { name: "premium_plan_id", label: "Premium plan ID", type: "text" },
      { name: "premium_display_price", label: "Premium display price", type: "text" },
      { name: "pro_plan_id", label: "Pro plan ID", type: "text" },
      { name: "pro_display_price", label: "Pro display price", type: "text" }
    ]
  },
  {
    key: "cache_control",
    label: "Cache Versions",
    help: "Bump a version after changing that data so the mobile app knows to refetch instead of using its cache.",
    bumpable: true,
    fields: [
      { name: "categories_version", label: "Categories version", type: "number" },
      { name: "packs_version", label: "Packs version", type: "number" },
      { name: "prompts_version", label: "Prompts version", type: "number" },
      { name: "config_version", label: "Config version", type: "number" }
    ]
  },
  {
    key: "about",
    label: "About",
    fields: [{ name: "content", label: "About text", type: "textarea" }]
  },
  {
    key: "privacy_policy",
    label: "Privacy Policy",
    fields: [{ name: "content", label: "Privacy policy text", type: "textarea" }]
  },
  {
    key: "terms_of_service",
    label: "Terms of Service",
    fields: [{ name: "content", label: "Terms of service text", type: "textarea" }]
  }
];

function SectionEditor({ section, initial, onSaved }) {
  const [values, setValues] = useState(initial || {});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null); // { type: "ok" | "error", text }

  // Reset the form when switching sections or when fresh data arrives
  useEffect(() => {
    setValues(initial || {});
    setMessage(null);
  }, [section.key, initial]);

  const setField = (name, value) => setValues((v) => ({ ...v, [name]: value }));

  const save = async (override) => {
    setSaving(true);
    setMessage(null);
    try {
      const source = override || values;
      const payload = {};
      section.fields.forEach((f) => {
        const v = source[f.name];
        if (f.type === "number") payload[f.name] = v === "" || v == null ? 0 : Number(v);
        else if (f.type === "checkbox") payload[f.name] = !!v;
        else payload[f.name] = v ?? "";
      });
      await Config.update(section.key, payload);
      setMessage({ type: "ok", text: "Saved." });
      onSaved();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  // Increment one version number and save immediately
  const bump = (name) => {
    const next = { ...values, [name]: Number(values[name] || 0) + 1 };
    setValues(next);
    save(next);
  };

  return (
    <div className="config-card">
      {section.help && <p className="state-msg" style={{ paddingTop: 0 }}>{section.help}</p>}

      {section.fields.map((f) => (
        <div className="field" key={f.name}>
          <label>{f.label}</label>

          {f.type === "textarea" && (
            <textarea
              rows={14}
              value={values[f.name] || ""}
              onChange={(e) => setField(f.name, e.target.value)}
            />
          )}

          {f.type === "checkbox" && (
            <input
              type="checkbox"
              checked={!!values[f.name]}
              onChange={(e) => setField(f.name, e.target.checked)}
            />
          )}

          {(f.type === "text" || f.type === "number") && (
            <div className="inline-row">
              <input
                type={f.type}
                value={values[f.name] ?? ""}
                onChange={(e) => setField(f.name, e.target.value)}
              />
              {section.bumpable && (
                <button type="button" className="btn-secondary" disabled={saving} onClick={() => bump(f.name)}>
                  +1
                </button>
              )}
            </div>
          )}
        </div>
      ))}

      {message && (
        <p className={message.type === "ok" ? "form-ok" : "form-error"}>{message.text}</p>
      )}

      <div className="form-actions" style={{ justifyContent: "flex-start" }}>
        <button className="btn-primary" disabled={saving} onClick={() => save()}>
          {saving ? "Saving…" : "Save changes"}
        </button>
      </div>
    </div>
  );
}

export default function ConfigPage() {
  const [config, setConfig] = useState(null);
  const [activeKey, setActiveKey] = useState(SECTIONS[0].key);
  const [error, setError] = useState(null);

  const load = () => Config.getAll().then(setConfig).catch((e) => setError(e.message));
  useEffect(() => { load(); }, []);

  const section = SECTIONS.find((s) => s.key === activeKey);

  return (
    <div>
      <div className="page-header">
        <h2>App Config</h2>
      </div>

      <div className="subtabs">
        {SECTIONS.map((s) => (
          <button
            key={s.key}
            className={s.key === activeKey ? "active" : ""}
            onClick={() => setActiveKey(s.key)}
          >
            {s.label}
          </button>
        ))}
      </div>

      {error && <p className="form-error">{error}</p>}
      {!config && !error && <p className="state-msg">Loading…</p>}

      {config && (
        <SectionEditor
          section={section}
          initial={config[section.key]}
          onSaved={load}
        />
      )}
    </div>
  );
}
