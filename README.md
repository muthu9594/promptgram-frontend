# Promptgram Admin Panel

A React (Vite) admin panel for managing all 6 Promptgram collections —
banners, categories, packs, prompts, ratings, and users — including image
uploads for banners, packs, and prompts.

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env`:
```
VITE_API_BASE_URL=http://localhost:5000/api
```

```bash
npm run dev
```

Opens at `http://localhost:5174`.

## Required backend changes

### 1. CORS
Same as the storefront frontend — add `cors` to your Express backend:
```bash
npm install cors
```
```js
const cors = require("cors");
app.use(cors());
```

### 2. A "list all ratings" endpoint (doesn't exist yet)

Your `ratingService.js` only has per-user and per-prompt lookups — there's no
"get everything, paginated" method for the moderation table. Add this to
`services/ratingService.js`:

```js
const getAllRatings = async (filters = {}, pagination = {}) => {
    const db = await connectDB();

    const query = {};
    if (filters.promptId) query.promptId = filters.promptId;
    if (filters.uid) query.uid = filters.uid;

    const page = Math.max(Number(pagination.page) || 1, 1);
    const limit = Math.max(Number(pagination.limit) || 20, 1);
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
        db.collection("ratings").find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
        db.collection("ratings").countDocuments(query)
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
};

// add to module.exports: getAllRatings
```

Add to `controllers/ratingController.js`:
```js
const getAllRatings = async (req, res) => {
    try {
        const { promptId, uid, page, limit } = req.query;
        const result = await ratingService.getAllRatings({ promptId, uid }, { page, limit });
        res.status(200).json({ success: true, result });
    } catch (error) {
        res.status(500).json({ success: false, message: "Failed to fetch ratings", error: error.message });
    }
};
// add to module.exports: getAllRatings
```

Add to `routes/ratingRoutes.js` (before the other GET routes, so it isn't shadowed):
```js
router.get("/", getAllRatings); // ?promptId=&uid=&page=&limit=
```

The admin's `RatingsPage` currently calls `Ratings.getAll()` expecting either
a plain array or `{ items }` — it handles both, so this patch works as-is.

### 3. Mount the config route (new)

In your backend `server.js`:
```js
const configRoutes = require("./routes/configRoutes");
app.use("/api/config", configRoutes);
```
The **App Config** page reads `GET /api/config` and saves with
`PATCH /api/config/:key` (sections: `ads`, `app_settings`, `cache_control`,
`about`, `privacy_policy`, `terms_of_service`). `api_keys` is intentionally
**not** editable here and is never returned by the backend.

## Notes

- **Cache versions**: after editing categories/packs/prompts/config data, go to
  *App Config -> Cache Versions* and press **+1** on the matching version so the
  mobile app knows to refetch.

- **No admin auth.** This panel has zero login/authentication — anyone with
  the URL and your API base can create/edit/delete anything. Before deploying
  this anywhere besides your own machine, add an auth gate (a login screen +
  a backend admin-only middleware checking a token/role on every write route).
  This is the most important thing to fix before this goes anywhere public.
- **IDs are set manually** on create (e.g. typing `prompt_1090`, `pack_new_id`)
  since your backend uses human-readable string `_id`s rather than
  auto-generated ones. Duplicate IDs will silently upsert/overwrite via your
  backend's upsert logic on banners/packs — categories and prompts don't
  upsert, so a duplicate ID there will just update in place via PATCH once
  created, but a second POST with the same _id may error depending on your
  Mongo unique index. Worth testing.
- **Image uploads** use `multipart/form-data` via `FormData` in `api.js`,
  matching your `upload.single(...)` multer middleware field names exactly
  (`image` for banners, `icon` for categories, `coverImage` for packs,
  `previewImage` for prompts).
- **Tags / promptIds fields** are edited as comma-separated text and
  converted to a JSON array string before sending, matching your backend's
  `JSON.parse(field || "[]")` handling.
- Styling is plain/functional by design — swap `src/styles.css` for
  something more polished once the workflow itself is confirmed to work.
