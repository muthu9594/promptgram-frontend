const NAV_ITEMS = [
  { key: "banners", label: "Banners" },
  { key: "categories", label: "Categories" },
  { key: "packs", label: "Packs" },
  { key: "prompts", label: "Prompts" },
  { key: "ratings", label: "Ratings" },
  { key: "users", label: "Users" },
  { key: "config", label: "App Config" }
];

export default function Sidebar({ active, onSelect }) {
  return (
    <div className="sidebar">
      <div className="brand">Promptgram Admin</div>
      <nav>
        {NAV_ITEMS.map((item) => (
          <button
            key={item.key}
            className={active === item.key ? "active" : ""}
            onClick={() => onSelect(item.key)}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
