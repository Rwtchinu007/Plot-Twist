# Alignment Plan: Snitch → instructor's version

Source of truth: `ankurdotio/cohort-2.0` @ `04e688ac0db361fe3221a708c7c278f809a4ab73`, folder `Snitch/` (cloned to `/tmp/instructor/Snitch`, read-only).
Work happens on a new branch `align-with-instructor`. Nothing is pushed.

Short version: the **backend** gets replaced with his code file by file (there is no UI there).
The **frontend** keeps your look (markup, Tailwind classes, theme in `App.css`) but every page is cut down to his logic, his hooks, his API calls and his Redux shape. Any UI for a feature he doesn't have is removed.

---

## 1. Files to delete

### Backend
| File / folder | Why |
|---|---|
| `Backend/scripts/importCatalog.js` | Catalogue importer, not in his repo (untracked) |
| `Backend/scripts/importMyntra.js` | Myntra importer, not in his repo (untracked) |
| `Backend/data/myntra/` (19 MB, ~420 files) | Dataset for the importer (git-ignored and untracked, so deleting it is permanent; see open question 3) |

### Frontend
| File / folder | Why |
|---|---|
| `src/App/NotFound.jsx` | He has no 404 page |
| `src/App/ToastViewport.jsx`, `src/App/toast.js` | He has no toast system |
| `src/App/api.client.js` | He makes one axios instance per service file; there's no shared client or 401 interceptor |
| `src/App/paths.js` | He writes route strings inline (no `PATHS` constant) |
| `src/features/auth/components/AuthLoader.jsx` | He shows a loading state inside `Protected` (your spinner markup moves there) |
| `src/features/auth/components/GuestOnly.jsx` | He doesn't redirect logged-in users away from /login and /register |
| `src/features/cart/components/*` (13 files: CartItem, CartStates, CouponInput, Dialog, FreeDeliveryProgress, OrderSummary, PincodeCheck, QuantityStepper, RecommendedProducts, SavedForLater, VariantModal, cartStyles, icons) | His Cart is one page file. The markup for features he has gets inlined into `Cart.jsx`; the rest is dropped |
| `src/features/cart/data/mockCart.js` | Demo cart data |
| `src/features/cart/hook/useCartSync.js` | Guest cart, and merging it on login |
| `src/features/cart/state/cart.thunks.js` | Thunks / optimistic updates; he only has `setItems` / `addItem` |
| `src/features/cart/utils/cart.utils.js` | Helpers he doesn't have |
| `src/features/products/components/VariantsInventory.jsx` | His add-variant form lives inside `SellerProductDetails.jsx` |
| `src/features/products/utils/numeric.js`, `utils/variants.js` | Helpers he doesn't have |
| `Frontend/vercel.json`, `Frontend/public/_redirects` | Deploy config, not in his repo |
| `Frontend/dist/` | Build output (git-ignored; it gets rebuilt anyway) |

(`ProductCard.jsx`, `ProductCardSkeleton.jsx`, `Sidebar.jsx`, `StatCard.jsx`, `Topbar.jsx` are already deleted in your working tree.)

## 2. Files to rename / move

| From | To |
|---|---|
| `Backend/src/validators/` | `Backend/src/validator/` (all 3 files) |
| `Frontend/src/App/` | `Frontend/src/app/` (a case-only rename; on Windows it takes two `git mv` steps) |
| `src/App/RootLayout.jsx` | `src/app/AppLayout.jsx` |
| `src/features/auth/services/auth.api.js` | `src/features/auth/service/auth.api.js` |
| `src/features/auth/components/GoogleButton.jsx` | `src/features/auth/components/ContinueWithGoogle.jsx` |
| `src/features/cart/pages/CartPage.jsx` | `src/features/cart/pages/Cart.jsx` |
| `src/features/products/hook/useProduct.js` | `src/features/products/hooks/useProduct.js` |
| `src/features/products/services/product.api.js` | `src/features/products/service/product.api.js` |
| `src/features/products/pages/ProductDetails.jsx` | `src/features/products/pages/ProductDetail.jsx` |
| *(new)* | `src/features/Shared/Components/Nav.jsx`: his Nav logic, with the markup taken from the `Navbar` currently inside your `Home.jsx` |

Files copied from his repo so the final file lists match (they're assets or boilerplate, not logic):
`Frontend/public/snitch_editorial.png`, `Frontend/public/snitch_editorial_warm.png`, `Frontend/public/icons.svg`, `Frontend/README.md`, `Untitled-2025-07-26-2216.excalidraw` (see open question 4).

## 3. Files to simplify

### Backend (each file becomes his version)
- `server.js`: his log messages, otherwise the same.
- `src/app.js`: turn `cors` back on (yours is commented out); remove the `/api` 404 handler, the production static-file serving of `Frontend/dist`, and the central error handler (multer, Validation and Cast errors).
- `src/config/config.js`: remove `CLIENT_URL`.
- `src/config/db.js`: his log message.
- `src/controllers/auth.controller.js`: remove `cookieOptions` (httpOnly, sameSite, secure, maxAge) and go back to a plain `res.cookie("token", token)`; remove `logout`; the Google callback always redirects to `http://localhost:5173/` (no role-based redirect, no `CLIENT_URL`); register returns 200 with his error message.
- `src/controllers/cart.controller.js`: becomes his 2 functions, `addToCart` (uses `stockOfVariant` from the dao) and `getCart`. Removes `updateCartItem`, `removeCartItem`, `clearCart`, `mergeCart`, the helper functions, `DEFAULT_MAX_QTY`, and the seller populate.
- `src/controllers/product.controller.js`: becomes his 5 functions. Removes `updateProduct`, `deleteProduct`, `updateProductVariant`, `deleteProductVariant`, `withStats`, `findOwnedProduct`, `parseVariantBody`, duplicate-variant detection, and the `data:` duplicate field in responses. Details go back to `req.params.id` with no seller populate.
- `src/dao/product.dao.js`: his version (no `?.` chaining).
- `src/middlewares/auth.middleware.js`: his version (same logic; the 403 message becomes "Forbidden").
- `src/models/product.model.js`: remove `mrp`, `source`, `category`, `brand`, `gender`, `sourceId`, `trim`, `flattenMaps`; `description` becomes `required` again; add `{ timestamps: true }`.
- `src/models/user.model.js`, `cart.model.js`, `price.schema.js`: formatting and comments only, so they become his files.
- `src/routes/auth.routes.js`: remove `POST /logout`; his `failureRedirect`.
- `src/routes/cart.routes.js`: only `POST /add/:productId/:variantId` and `GET /`.
- `src/routes/product.routes.js`: only `POST /`, `GET /seller`, `GET /`, `GET /detail/:id`, `POST /:productId/variants`; remove the multer `fileFilter`.
- `src/services/storage.service.js`: the folder goes back to `"snitch"` (lowercase).
- `src/validator/auth.validator.js`: contact uses `matches(/^\d{10}$/)` instead of `isMobilePhone`; no `.trim()`; error shape `{ errors }`.
- `src/validator/cart.validator.js`: only `validateAddToCart`.
- `src/validator/product.validator.js`: his rules (description required, `isNumeric` price, currency required); error shape `{ message: "Validation error", errors }`.

### Frontend (logic becomes his; your markup and classes stay)
- `main.jsx`: import from `./app/...`.
- `app/App.jsx`: only `handleGetMe()` inside `useEffect`; no `useCartSync`, no 401 handler, no `useCallback` deps.
- `app/AppLayout.jsx`: `<Nav /> + <Outlet />` (no `ScrollRestoration`, no toasts).
- `app/app.routes.jsx`: his route tree: `/register`, `/login` outside the layout; `/`, `/product/:productId`, `/cart` (Protected, buyer only), `/seller/create-product`, `/seller/dashboard`, `/seller/product/:productId` inside `AppLayout`. Removes `/shop`, `/seller/edit-product/:id`, the `/seller` index redirect, `*`, `errorElement` and `GuestOnly`.
- `app/app.store.js`: the reducer key `products` becomes `product`.
- `auth/hook/useAuth.js`: plain `async function`s (no `useCallback`); remove `handleLogout`.
- `auth/service/auth.api.js`: its own `axios.create({ baseURL: "/api/auth" })`; remove `logout`.
- `auth/state/auth.slice.js`: already the same, formatting only.
- `auth/components/Protected.jsx`: his logic (loading means loading markup, no user means `/login`, wrong role means `/`). No `useLocation` or "from" state, no seller-specific redirect, no trim/lowercase.
- `auth/components/ContinueWithGoogle.jsx`: a plain `<a href="/api/auth/google">` with your markup.
- `auth/pages/Login.jsx`: his `formData` + `handleChange` + `handleSubmit` (navigate by role, `console.error` on failure). Removes client-side validation, the `errors`/`apiError` display, the show-password toggle, the loading/success states and the redirect-back.
- `auth/pages/Register.jsx`: his `formData` (`fullName`, `contactNumber`, `email`, `password`, `isSeller`), then `handleRegister`, then `navigate("/")`. Removes validation, the error display, the show-password toggle and the loading state.
- `cart/service/cart.api.js`: his `addItem({productId, variantId})` (quantity 1) and `getCart()`.
- `cart/state/cart.slice.js`: `{ items: [] }` with `setItems` and `addItem` only (no selectors, saved-for-later list, status, etc.).
- `cart/hook/useCart.js`: `handleAddItem`, `handleGetCart`.
- `cart/pages/Cart.jsx`: his logic: fetch the cart on mount, local `quantities` state with +/- buttons (local only), subtotal, a free-shipping threshold of 15000, empty state, and a "Continue shopping" button that goes to `/`.
- `products/hooks/useProduct.js`: `handleCreateProduct`, `handleGetSellerProduct`, `handleGetAllProducts`, `handleGetProductById`, `handleAddProductVariant` (plain functions).
- `products/service/product.api.js`: its own axios instance on `/api/products`; `getSellerProduct` calls `/seller`, `getProductById` calls `/detail/:id`, and `addProductVariant(productId, {images, stock, price, attributes})` builds the FormData itself. Removes the update/delete calls and upload progress.
- `products/state/product.slice.js`: name `product`; `setSellerProducts` and `setProducts` only.
- `products/pages/Home.jsx`: fetch all products and render the grid; clicking a card goes to `/product/:id`.
- `products/pages/ProductDetail.jsx`: his `product` / `selectedImage` / `selectedAttributes` state, `activeVariant` and `availableAttributes` (his code uses `useMemo`, so it stays), `handleAttributeChange`, and an Add to Cart button that calls `handleAddItem({ productId, variantId })`; Buy Now is a button that does nothing, as in his.
- `products/pages/Dashboard.jsx`: fetch seller products and list them; a "create product" button; clicking a product goes to `/seller/product/:id`.
- `products/pages/CreateProduct.jsx`: his form (title, description, priceAmount, priceCurrency, images with drag-drop, remove image, `isSubmitting`), then `navigate('/')`.
- `products/pages/SellerProductDetails.jsx`: his logic: load the product, `localVariants` with stock changed locally only, and the add-variant form (attribute rows, stock, optional price, up to 7 images), sent with `handleAddProductVariant`.
- `vite.config.js`: his file (same proxy; the comment and import order differ).
- `eslint.config.js`: his file (adds `ecmaVersion`, `sourceType` and the `no-unused-vars` rule).

## 4. Features being removed

**Auth:** logout (API, hook and button), secure cookie options, role-based Google redirect, `CLIENT_URL`, GuestOnly redirect, redirect-back-after-login, 401 auto-logout interceptor, client-side form validation, server error message display, show/hide password toggle.

**Products (seller):** edit product (page and `PUT /api/products/:id`), delete product, edit variant, delete variant, duplicate-variant check, image reordering and drag-sorting, upload progress bars, unsaved-changes guard, dashboard search, sort, filter and stat counts, the `/seller/me` alias, the JPG/PNG/WEBP file filter, the computed fields `minPrice`, `hasVariants`, `inStock` and `totalStock`, and the products' extra fields (MRP, brand, category, gender, source).

**Products (storefront):** `/shop` route, category tabs, search, sort, "load more" pagination, wishlist hearts, price ranges and swatches, related products, quantity selector on the product page, seller name on the product page, footer, scroll-in animations that rely on `IntersectionObserver` hooks (`useInView`), mobile drawer.

**Cart:** guest cart in localStorage, merging it on login, `PATCH`/`DELETE` cart item endpoints, clear cart, change variant modal, save for later, move to wishlist, coupon input, pincode and delivery-date check, recommended products, demo/mock cart, confirm dialogs, checkout button state, cart count badge in the navbar, adding a product without a variant (`/add/:productId`).

**App-wide:** toasts, 404 page, `ScrollRestoration`, the `PATHS` constant, the shared `apiClient`, Vercel/Netlify SPA rewrites, the Myntra/catalogue import scripts and their npm scripts.

## 5. UI parts being kept as-is

- `Frontend/src/app/App.css`: your full Tailwind `@theme` (ink/primary/accent/cream colours, fonts) and base styles.
- `Frontend/index.html`: your `<title>`, meta description, theme-color and Google Fonts links (Inter + Be Vietnam Pro).
- **Login / Register:** your layout, inputs, buttons and Google button styling (minus the show-password eye and error banners).
- **Nav:** your navbar look (logo, spacing, link styles), showing only what his Nav shows: user name and a "Seller Dashboard" link for sellers when logged in, or Sign In / Sign Up when logged out.
- **Home:** your product card markup and grid styling (image, title, price).
- **ProductDetail:** your gallery, thumbnails, prev/next arrows, attribute option buttons, price block and Add to Cart / Buy Now button styling.
- **Dashboard / CreateProduct / SellerProductDetails:** your seller page styling (cards, inputs, upload drop zone, image thumbnails, variant list rows), without the sidebar or shell parts tied to removed features.
- **Cart:** your cart line-item card, quantity stepper look, order summary card and empty-state styling.
- **Protected loading state:** your spinner markup (from `AuthLoader`) inlined into `Protected`.

## 6. Dependency changes

### Backend `package.json`
- `"main"`: `"index.js"` becomes `"server.js"`.
- Scripts: remove `import:catalog`, `remove:catalog`, `import:myntra`, `remove:myntra`.
- Versions go back to his ranges: `@imagekit/nodejs ^7.5.0`, `dotenv ^17.4.1`, `express ^5.2.1`, `mongoose ^9.4.1`, `morgan ^1.10.1`, `multer ^2.1.1`. The package set is otherwise identical.
- Delete `node_modules` and the lockfile, then run `npm install` again.

### Frontend `package.json`
- **Add** `socket.io-client ^4.8.3`. It's in his deps even though his code doesn't import it yet.
- Versions go back to his ranges: `react-router ^7.14.0` (you're on **v8**), `@reduxjs/toolkit ^2.11.2`, `@tailwindcss/vite ^4.2.2`, `tailwindcss ^4.2.2`, `axios ^1.15.0`, `react`/`react-dom ^19.2.4`, `react-redux ^9.2.0`.
- Dev deps: `eslint ^9.39.4` and `@eslint/js ^9.39.4` (you're on **v10**), `@types/react ^19.2.14`, `@types/react-dom ^19.2.3`, `@vitejs/plugin-react ^6.0.1`, `eslint-plugin-react-hooks ^7.0.1`, `eslint-plugin-react-refresh ^0.5.2`, `globals ^17.4.0`, `vite ^8.0.4`.
- Delete `node_modules` and the lockfile, then run `npm install` again.

### Kept
- `Backend/.env`: untouched (his code needs `MONGO_URI`, `JWT_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `IMAGEKIT_PRIVATE_KEY`, and you have all five). `CATALOG_SELLER_PASSWORD` becomes unused but stays.
- `Backend/.gitignore`: his folder has none (his repo ignores `.env` at the root). Yours is the only thing keeping `.env` out of git, so it stays. Only the `data/myntra/` line is removed.
- `.claude/launch.json`: Claude's own preview config, not project code.

---

## Open questions (please answer before I start)

1. **Your uncommitted work.** About 30 files are modified or untracked right now (the new cart system etc.). Shall I make one "snapshot" commit of them on `align-with-instructor` before the alignment commits, so you can always get them back? (Recommended. Otherwise they'd be overwritten with no copy.)
2. **`./Applayout` import typo.** His `app.routes.jsx` imports `"./Applayout"`, but the file is `AppLayout.jsx`. That works on Windows but fails on Linux/Vercel. Copy his typo exactly, or use `"./AppLayout"`? (Recommended: `"./AppLayout"`.)
3. **Imported products in MongoDB.** Your database probably still holds the Myntra/catalogue products. Shall I run `npm run remove:myntra` and `npm run remove:catalog` **before** deleting the scripts, or leave the DB alone? Also: delete `Backend/data/myntra` (19 MB, not in git, so it can't be recovered), or move it outside the project?
4. **His extra files.** Copy `snitch_editorial*.png`, `icons.svg`, `README.md` and the `.excalidraw` file from his repo so the file lists match exactly? (Recommended: yes. They're only assets.)
5. **No way to reach the cart.** His Nav has no cart link (you can only open `/cart` by typing it). I'll follow him and remove your cart icon and badge. Say if you'd rather keep just the icon link.
