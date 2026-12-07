import { useState } from "react";
import Sidebar from "./components/Sidebar";
import BannersPage from "./pages/BannersPage";
import CategoriesPage from "./pages/CategoriesPage";
import PacksPage from "./pages/PacksPage";
import PromptsPage from "./pages/PromptsPage";
import RatingsPage from "./pages/RatingsPage";
import UsersPage from "./pages/UsersPage";
import ConfigPage from "./pages/ConfigPage";

const PAGES = {
  banners: BannersPage,
  categories: CategoriesPage,
  packs: PacksPage,
  prompts: PromptsPage,
  ratings: RatingsPage,
  users: UsersPage,
  config: ConfigPage
};

export default function App() {
  const [active, setActive] = useState("banners");
  const Page = PAGES[active];

  return (
    <div className="layout">
      <Sidebar active={active} onSelect={setActive} />
      <main className="content">
        <Page />
      </main>
    </div>
  );
}
