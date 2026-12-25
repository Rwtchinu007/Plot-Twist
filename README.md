<p align="center">
  <img src="docs/assets/banner.webp" alt="Plot Twist: dress against the script" width="100%">
</p>

<p align="center">
  <strong>A full-stack fashion store with a buyer storefront, a seller studio and a verified Razorpay checkout.</strong><br>
  React 19 · Express 5 · MongoDB · Razorpay · ImageKit · Google OAuth
</p>

<p align="center">
  <a href="#application-preview">Preview</a> ·
  <a href="#key-features">Features</a> ·
  <a href="#system-architecture">Architecture</a> ·
  <a href="#api-documentation">API</a> ·
  <a href="#payment-integration">Payments</a> ·
  <a href="#local-installation--setup">Setup</a>
</p>

---

## Project Overview

Plot Twist is a streetwear store built end to end: catalogue, wishlist, cart, checkout, orders, accounts and seller inventory.

Buyers browse by gender, category or collection, choose a colour and size, and pay through Razorpay. Sellers list products, generate colour and size variants in bulk, and manage stock from one screen.

Most of the engineering went into what can go wrong around a sale: two buyers paying for the last piece, a browser closed in the middle of a payment, a double-clicked button, or a session token that was copied before logout. The [technical challenges](#technical-challenges--solutions) section explains how each case is handled, and automated tests cover them.

| What to look at | Where |
| :-- | :-- |
| Payment verification, webhook and recovery | [`order.service.js`](Backend/src/services/order.service.js), [`cart.controller.js`](Backend/src/controllers/cart.controller.js) |
| Revocable JWT sessions | [`session.service.js`](Backend/src/services/session.service.js) |
| Variant and inventory rules | [`variant.service.js`](Backend/src/services/variant.service.js), [`InventoryManager.jsx`](Frontend/src/features/products/components/inventory/InventoryManager.jsx) |
| Tests | [`Backend/tests`](Backend/tests), [`Frontend/e2e`](Frontend/e2e) |

## Live Demo & Repository Links

| | |
| :-- | :-- |
| **Repository** | [github.com/Rwtchinu007/Snitch](https://github.com/Rwtchinu007/Snitch) |
| **Live demo** | [plot-twist-1ti1.onrender.com](https://plot-twist-1ti1.onrender.com). It runs on free hosting, so the first visit can take about a minute. Or follow the [setup guide](#local-installation--setup) to run it locally. |

> The repository keeps its original working name, *Snitch*. The product is called Plot Twist.

## Application Preview

All images show the running application with demo accounts.

<p align="center">
  <img src="docs/screenshots/home-hero.webp" alt="Homepage hero with the headline Every fit tells a story" width="100%">
</p>

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/men.webp" alt="Men's collection page"></td>
    <td width="50%"><img src="docs/screenshots/women.webp" alt="Women's collection page"></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/product.webp" alt="Product page with photo gallery and purchase card"></td>
    <td width="50%"><img src="docs/screenshots/seller-inventory.webp" alt="Seller inventory manager with stock per size"></td>
  </tr>
</table>

## Key Features

### For buyers

- **Discovery:** men's, women's and new-arrival pages, category and curated collection views, title search, and pagination
- **Colour-first catalogue:** each colour of a product gets its own card, while stock and sizes stay on one product record
- **Product page:** photo gallery, colour and size selection with live stock states, and related pieces
- **Wishlist:** works for guests and merges into the account at sign-in
- **Cart:** quantities limited by stock, discount and shipping breakdown, and outfit suggestions
- **Checkout:** saved delivery addresses, Razorpay payment, and an order confirmation page
- **Account:** order history, address book, profile photo, email and password changes, and sign-out of other devices

### For sellers

- **Dashboard:** every listing with its stock, filters for low and sold-out sizes, and search
- **Listing editor:** up to seven photos with a chosen cover, plus title, price and description
- **Bulk variants:** a colour × size grid with shared stock, price and SKU prefix, and photos per colour
- **Inventory manager:** inline stock edits, bulk changes, filters, and a warning before unsaved changes are lost
- **Ownership checks:** a seller can only change their own products, enforced by the API

## Technology Stack

**Frontend**

![React 19](https://img.shields.io/badge/React_19-262628?style=flat-square&logo=react&logoColor=F1EDE1)
![React Router 7](https://img.shields.io/badge/React_Router_7-262628?style=flat-square&logo=reactrouter&logoColor=F1EDE1)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-262628?style=flat-square&logo=redux&logoColor=F1EDE1)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS_4-262628?style=flat-square&logo=tailwindcss&logoColor=F1EDE1)
![Vite 8](https://img.shields.io/badge/Vite_8-262628?style=flat-square&logo=vite&logoColor=F1EDE1)
![Axios](https://img.shields.io/badge/Axios-262628?style=flat-square&logo=axios&logoColor=F1EDE1)

**Backend and data**

![Node.js](https://img.shields.io/badge/Node.js-4A4843?style=flat-square&logo=nodedotjs&logoColor=F1EDE1)
![Express 5](https://img.shields.io/badge/Express_5-4A4843?style=flat-square&logo=express&logoColor=F1EDE1)
![MongoDB](https://img.shields.io/badge/MongoDB-4A4843?style=flat-square&logo=mongodb&logoColor=F1EDE1)
![Mongoose 9](https://img.shields.io/badge/Mongoose_9-4A4843?style=flat-square&logo=mongoose&logoColor=F1EDE1)
![JWT](https://img.shields.io/badge/JWT-4A4843?style=flat-square&logo=jsonwebtokens&logoColor=F1EDE1)
![Passport](https://img.shields.io/badge/Passport-4A4843?style=flat-square&logo=passport&logoColor=F1EDE1)

**Services**

![Razorpay](https://img.shields.io/badge/Razorpay-800020?style=flat-square&logo=razorpay&logoColor=F1EDE1)
![ImageKit](https://img.shields.io/badge/ImageKit-800020?style=flat-square)
![Google OAuth 2.0](https://img.shields.io/badge/Google_OAuth_2.0-800020?style=flat-square&logo=google&logoColor=F1EDE1)
![Nodemailer SMTP](https://img.shields.io/badge/Nodemailer_(SMTP)-800020?style=flat-square)

**Quality**

![Vitest](https://img.shields.io/badge/Vitest-855A0A?style=flat-square&logo=vitest&logoColor=F1EDE1)
![Playwright](https://img.shields.io/badge/Playwright-855A0A?style=flat-square)
![Testing Library](https://img.shields.io/badge/Testing_Library-855A0A?style=flat-square&logo=testinglibrary&logoColor=F1EDE1)
![Supertest](https://img.shields.io/badge/Supertest-855A0A?style=flat-square)
![ESLint](https://img.shields.io/badge/ESLint-855A0A?style=flat-square&logo=eslint&logoColor=F1EDE1)

## System Architecture

```mermaid
flowchart TB
    subgraph Browser["Browser"]
        UI["React pages and components"]
        Hooks["Feature hooks and API services"]
        Store["Redux store<br/>auth, products, cart, wishlist"]
        UI --> Hooks
        Hooks --> Store
        Store --> UI
    end

    subgraph API["Express API"]
        MW["Security middleware<br/>helmet, rate limits, CORS"]
        Routes["Routes<br/>session and role checks, uploads, validation"]
        Ctrl["Controllers"]
        Svc["Services and DAOs"]
        MW --> Routes --> Ctrl --> Svc
    end

    DB[("MongoDB")]
    RZP["Razorpay"]
    IK["ImageKit"]
    G["Google OAuth 2.0"]
    SMTP["SMTP server"]

    Hooks -->|"/api, session cookie"| MW
    UI -->|"checkout window"| RZP
    UI -->|"resized photos"| IK
    Svc --> DB
    Svc -->|"create and look up payments"| RZP
    RZP -->|"signed webhook"| Ctrl
    Svc -->|"photo uploads"| IK
    Routes <-->|"sign-in"| G
    Svc -->|"account emails"| SMTP
```

- **Frontend** code is grouped by feature. Each feature separates pages, hooks, API services and Redux state.
- **Backend** requests pass through routes, validators, controllers and services. DAOs hold the larger cart and catalogue aggregations.
- **In development**, Vite proxies `/api` to the backend, so the browser works with a single origin.

## Application Showcase

### Discover

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/home-arrivals.webp" alt="Product carousel on the homepage"><br>
      <sub><b>Homepage rows.</b> Featured pieces rotate between visits and stay the same on refresh.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/home-collections.webp" alt="Curated collection banners"><br>
      <sub><b>Curated collections.</b> Campaign banners open a hand-picked selection.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/category.webp" alt="Shop filtered to jackets and sweatshirts"><br>
      <sub><b>Category filter.</b> Filters live in the URL, so every view can be shared.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/search.webp" alt="Search results for hoodie"><br>
      <sub><b>Search.</b> Matches product titles and shows one card per colour.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/collections.webp" alt="Category overview page"><br>
      <sub><b>Categories.</b> One tile per category, built from the live catalogue.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/wishlist.webp" alt="Wishlist in the account area"><br>
      <sub><b>Wishlist.</b> Saved pieces move to the cart once a size is chosen.</sub>
    </td>
  </tr>
</table>

### Sign in

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/login.webp" alt="Login page"><br>
      <sub><b>Login.</b> Email and password or Google, with password recovery.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/register.webp" alt="Registration page"><br>
      <sub><b>Registration.</b> One form for buyers and sellers.</sub>
    </td>
  </tr>
</table>

### Buy

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/cart.webp" alt="Shopping cart with order summary"><br>
      <sub><b>Cart.</b> Discount, shipping and delivery address in one summary.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/checkout-razorpay.webp" alt="Razorpay checkout window in test mode"><br>
      <sub><b>Payment.</b> Razorpay Checkout, shown in test mode.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/order-success.webp" alt="Order confirmation page"><br>
      <sub><b>Confirmation.</b> Shown as paid only after the server has verified the payment.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/orders.webp" alt="Order history"><br>
      <sub><b>Order history.</b> Paid orders and unfinished checkouts are kept apart.</sub>
    </td>
  </tr>
</table>

### Sell

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/seller-dashboard.webp" alt="Seller dashboard"><br>
      <sub><b>Seller dashboard.</b> Stock health for every listing at a glance.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/seller-create.webp" alt="Product creation page"><br>
      <sub><b>New listing.</b> A guided photo sheet with a cover image.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/seller-variants.webp" alt="Bulk variant creation dialog"><br>
      <sub><b>Bulk variants.</b> Combine colours and sizes in one step.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/seller-inventory.webp" alt="Inventory manager"><br>
      <sub><b>Inventory.</b> Stock is edited inline and saved together.</sub>
    </td>
  </tr>
</table>

### On mobile

<table>
  <tr>
    <td width="25%"><img src="docs/screenshots/mobile-home.webp" alt="Homepage on mobile"></td>
    <td width="25%"><img src="docs/screenshots/mobile-women.webp" alt="Women's collection on mobile"></td>
    <td width="25%"><img src="docs/screenshots/mobile-product.webp" alt="Product page on mobile"></td>
    <td width="25%"><img src="docs/screenshots/mobile-cart.webp" alt="Cart on mobile"></td>
  </tr>
  <tr>
    <td width="25%"><img src="docs/screenshots/mobile-menu.webp" alt="Navigation menu on mobile"></td>
    <td width="25%"><img src="docs/screenshots/mobile-login.webp" alt="Login page on mobile"></td>
    <td width="25%"><img src="docs/screenshots/mobile-seller.webp" alt="Seller dashboard on mobile"></td>
    <td width="25%"><img src="docs/screenshots/mobile-inventory.webp" alt="Inventory manager on mobile"></td>
  </tr>
</table>

## Project Folder Structure

```text
.
├── Backend/
│   ├── server.js            # Connects to MongoDB and starts the API
│   ├── src/
│   │   ├── app.js           # Middleware, routers and Google sign-in
│   │   ├── config/          # Environment checks and database connection
│   │   ├── routes/          # Endpoints and their guards
│   │   ├── middlewares/     # Session, role, upload, rate limit and error handling
│   │   ├── validator/       # Request validation
│   │   ├── controllers/     # Request handling
│   │   ├── services/        # Payments, orders, sessions, email, storage, variants
│   │   ├── dao/             # Cart and catalogue aggregations
│   │   └── models/          # User, product, cart and payment schemas
│   ├── seed/                # Sample catalogue and import script
│   └── tests/               # API tests and the backend for browser tests
├── Frontend/
│   ├── public/              # Campaign images
│   ├── src/
│   │   ├── app/             # Routes, store, layout and design tokens
│   │   └── features/        # account, auth, cart, products, Shared
│   └── e2e/                 # Playwright tests
└── docs/                    # README banner and screenshots
```

## API Documentation

All paths start with `/api`. **User** routes need a session cookie. **Seller** routes also need the seller role, and product changes need ownership of that product.

<details open>
<summary><b>Authentication</b> · <code>/api/auth</code></summary>

| Method | Endpoint | Access | Purpose |
| :-- | :-- | :-- | :-- |
| `POST` | `/register` | Public | Create a buyer or seller account |
| `POST` | `/login` | Public | Start a session |
| `POST` | `/logout` | Public | End the session and revoke its token |
| `GET` | `/me` | User | Current profile |
| `POST` | `/email/verify` | Public | Confirm an email with a token |
| `POST` | `/password/forgot` | Public | Request a reset link |
| `POST` | `/password/reset` | Public | Set a new password with a token |
| `GET` | `/google` | Public | Start Google sign-in |
| `GET` | `/google/callback` | Public | Finish Google sign-in |

</details>

<details open>
<summary><b>Products</b> · <code>/api/products</code></summary>

| Method | Endpoint | Access | Purpose |
| :-- | :-- | :-- | :-- |
| `GET` | `/` | Public | Catalogue list |
| `GET` | `/detail/:id` | Public | One product with all variants |
| `GET` | `/seller` | Seller | The seller's own products |
| `POST` | `/` | Seller | Create a product with photos |
| `PATCH` | `/:productId` | Seller | Edit details, prices and photos |
| `DELETE` | `/:productId` | Seller | Delete a product and remove it from carts |
| `POST` | `/:productId/variants` | Seller | Add one variant |
| `POST` | `/:productId/variants/bulk` | Seller | Add up to 200 variants |
| `PATCH` | `/:productId/variants` | Seller | Update stock, price or SKU of many variants |
| `PATCH` | `/:productId/variants/:variantId` | Seller | Update one variant and its photos |

</details>

<details open>
<summary><b>Cart and payments</b></summary>

| Method | Endpoint | Access | Purpose |
| :-- | :-- | :-- | :-- |
| `GET` | `/cart` | User | Cart with totals and shipping |
| `POST` | `/cart/add/:productId/:variantId` | User | Add a variant |
| `PATCH` | `/cart/quantity/increment/:productId/:variantId` | User | Raise the quantity, up to the stock |
| `PATCH` | `/cart/quantity/decrement/:productId/:variantId` | User | Lower the quantity, down to one |
| `DELETE` | `/cart/items/:productId/:variantId` | User | Remove an item |
| `POST` | `/cart/payment/create/order` | User | Create a Razorpay order |
| `POST` | `/cart/payment/verify/order` | User | Verify a payment signature |
| `POST` | `/payments/webhook` | Razorpay | Receive `payment.captured` events |

</details>

<details>
<summary><b>Account</b> · <code>/api/account</code></summary>

| Method | Endpoint | Access | Purpose |
| :-- | :-- | :-- | :-- |
| `PATCH` | `/profile` | User | Update name, email and phone |
| `POST` | `/email/verification` | User | Send the confirmation link again |
| `PUT` `DELETE` | `/avatar` | User | Change or remove the profile photo |
| `GET` | `/orders` | User | Order history |
| `GET` `POST` | `/wishlist` | User | List or add saved pieces |
| `DELETE` | `/wishlist/:cardId` | User | Remove a saved piece |
| `GET` `POST` | `/addresses` | User | List or add addresses (up to 10) |
| `PUT` `DELETE` | `/addresses/:addressId` | User | Edit or delete an address |
| `PATCH` | `/addresses/:addressId/default` | User | Choose the default address |
| `PUT` | `/password` | User | Change or set a password |
| `POST` | `/sessions/end-others` | User | Sign out other devices |

</details>

## Database Architecture

MongoDB holds four collections. Variants, addresses and order items are embedded because they are read together with their parent.

```mermaid
erDiagram
    USER ||--o{ PRODUCT : "lists"
    USER ||--o| CART : "owns"
    USER ||--o{ PAYMENT : "places"
    PRODUCT ||--o{ CART : "appears in"

    USER {
        ObjectId _id
        string email UK
        string password "bcrypt hash"
        string googleId
        string role "buyer or seller"
        array addresses "embedded"
        array wishlist "product and colour ids"
        number tokenVersion
        array endedSessions
    }
    PRODUCT {
        ObjectId _id
        ObjectId seller FK
        string title
        string gender
        string category
        object price "amount, currency"
        number mrp
        array variants "embedded: attributes, stock, price, sku, images"
    }
    CART {
        ObjectId _id
        ObjectId user FK
        array items "product, variant, quantity, price"
    }
    PAYMENT {
        ObjectId _id
        ObjectId user FK
        string status "pending, paid, failed"
        string deliveryStatus
        object razorpay "orderId, paymentId, signature"
        object address "copy"
        array orderItems "copy"
        boolean isOversold
    }
```

- **Orders are snapshots.** A payment record stores its own copy of the items, prices and address, so later edits or deleted products never change order history.
- **Variant attributes are a map.** Products can use colour, size or any other option without a schema change.
- **Cart totals are never stored.** An aggregation pipeline calculates them from current variant prices.

## Authentication & Security

| Area | Implementation |
| :-- | :-- |
| **Sessions** | 7-day JWT in an `httpOnly`, `sameSite=lax` cookie, `secure` in production |
| **Revocation** | Logout blocks that token. A version number on the user signs out other devices after a password change |
| **Passwords** | bcrypt hashes. Reset links work once and expire after 30 minutes |
| **Email tokens** | Only SHA-256 hashes are stored. Links carry the token after `#`, which keeps it out of server logs |
| **Google sign-in** | OAuth state is bound to the browser. Linking to an unconfirmed account removes its old password and sessions |
| **Authorization** | Session, role and ownership checks run on the server. Route guards in React are only for navigation |
| **Uploads** | JPG, PNG, WebP or AVIF up to 5 MB, checked by type and by file signature |
| **Abuse limits** | Separate rate limits for all traffic, login, registration, email links and checkout |
| **Other** | helmet headers, a single allowed CORS origin, input validation, and errors without internal details |

## Payment Integration

```mermaid
sequenceDiagram
    autonumber
    actor Buyer
    participant Web as React app
    participant API as Express API
    participant DB as MongoDB
    participant RZP as Razorpay

    Buyer->>Web: Proceed to checkout
    Web->>API: Create order (address id only)
    API->>DB: Read cart, prices and stock
    API->>RZP: Create order
    API->>DB: Save pending payment
    API-->>Web: Order and public key
    Web->>RZP: Open checkout window
    RZP-->>Web: Payment id and signature
    Web->>API: Verify payment
    API->>API: Check signature
    API->>DB: Transaction: mark paid, reduce stock, update cart
    API-->>Web: Confirmed
    RZP->>API: Webhook payment.captured
    API->>DB: Same transaction, skipped if already paid
```

- The server calculates the amount. The browser never sends a price.
- Shipping costs ₹99 and is free from ₹5,000. The cart and the payment use the same function.
- Three paths can confirm a payment: the browser, the webhook, and a lookup at Razorpay when the buyer opens their orders. Only the first one changes data.

## Local Installation & Setup

**You need**

- Node.js 22.12 or newer, on an even-numbered release (22 or 24)
- A MongoDB replica set, such as a free MongoDB Atlas cluster. Payments use transactions, which a standalone server does not support
- Razorpay test keys to try the checkout, an ImageKit private key for photo uploads, and a Google OAuth client for Google sign-in

**1. Clone and install**

```bash
git clone https://github.com/Rwtchinu007/Snitch.git
cd Snitch
npm install --prefix Backend
npm install --prefix Frontend
```

**2. Configure the backend**

```bash
cp Backend/.env.example Backend/.env
```

Fill in the values described under [Environment Variables](#environment-variables). For Google sign-in, register this redirect URI:

```text
http://localhost:3000/api/auth/google/callback
```

**3. Start both apps**, each in its own terminal

```bash
npm run dev --prefix Backend
```

```bash
npm run dev --prefix Frontend
```

The backend starts through `npx nodemon`, so npm may ask to download it the first time.

The shop runs at `http://localhost:5173` and the API at `http://localhost:3000`.

**4. Add products**

Register with *Register as a seller* ticked and create a listing. The first listing is the quickest way to see the seller flow.

To import the sample catalogue instead, replace the `seller` ids in `Backend/seed/streetwear.json` and `Backend/seed/women.json` with the `_id` of your own seller account. Then run:

```bash
cd Backend
node seed/insertProducts.js streetwear.json
node seed/insertProducts.js women.json
```

### Tests

| Command | Covers |
| :-- | :-- |
| `npm test --prefix Backend` | API tests for accounts, authentication, products, checkout and security |
| `npm test --prefix Frontend` | Component and logic tests |
| `npm run test:e2e --prefix Frontend` | Browser tests for shopping, selling, page access and three screen sizes (needs Google Chrome) |
| `npm run lint --prefix Frontend` | ESLint |

The API and browser tests use separate databases whose names end in `_test`. They clear those databases on each run and never touch the shop data. External services are replaced with fakes, while payment signatures are checked with the real code.

## Environment Variables

All variables belong in `Backend/.env`, which Git ignores.

```env
MONGO_URI=<mongodb-connection-string>
JWT_SECRET=<long-random-string>
NODE_ENV=development

GOOGLE_CLIENT_ID=<google-client-id>
GOOGLE_CLIENT_SECRET=<google-client-secret>
IMAGEKIT_PRIVATE_KEY=<imagekit-private-key>
RAZORPAY_KEY_ID=<razorpay-key-id>
RAZORPAY_KEY_SECRET=<razorpay-key-secret>
```

The API does not start if one of these is missing (except `NODE_ENV`). Placeholder text is enough for a service you do not plan to use.

| Optional | Default | Purpose |
| :-- | :-- | :-- |
| `PORT` | `3000` | API port |
| `FRONTEND_URL` | `http://localhost:5173` | Allowed origin, and the base of email links |
| `TRUST_PROXY` | `0` | Number of proxies in front of the API |
| `RAZORPAY_WEBHOOK_SECRET` | none | Enables `/api/payments/webhook` |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | port `587` | Email account. Without it, emails are printed in the terminal during development |
| `BREVO_API_KEY` | none | Sends emails over HTTPS with Brevo instead of SMTP. Also needs `MAIL_FROM` |
| `MAIL_FROM` | `SMTP_USER` | Sender shown on emails. Must be verified in Brevo when Brevo is used |
| `TEST_MONGO_URI` | derived from `MONGO_URI` | Database for tests. Its name must end in `_test` |

## Deployment

One Render web service runs the API and serves the built React site from the same address.

| Setting | Value |
| :-- | :-- |
| Root directory | empty |
| Build command | `npm run build` |
| Start command | `npm start` |

Set `NODE_ENV=production`, the required variables above, `BREVO_API_KEY` and `MAIL_FROM`. The free plan of Render blocks SMTP ports, so emails go through Brevo's HTTPS API. The website address and proxy settings are detected on Render; set `FRONTEND_URL` only for a custom domain.

Then add `https://<your-app>.onrender.com/api/auth/google/callback` as a redirect URI in Google Cloud, and `https://<your-app>.onrender.com/api/payments/webhook` as a Razorpay webhook for `payment.captured`.

## Technical Challenges & Solutions

<details open>
<summary><b>One payment, reported several times</b></summary>
<br>

The browser, the webhook and the recovery check can report the same payment in any order, even at the same moment. A single conditional update moves an order to `paid`, and only the request that wins it continues. Order, stock and cart then change in one MongoDB transaction, so stock drops exactly once.

</details>

<details open>
<summary><b>Two buyers, one last piece</b></summary>
<br>

Stock is reduced only if enough is left. If a second buyer has already paid by then, stock stays at zero and the order is marked `isOversold`. The money has arrived, so the order is kept for the shop to resolve instead of failing silently.

</details>

<details open>
<summary><b>The browser closes after payment</b></summary>
<br>

Opening the order history checks recent unfinished orders with Razorpay, each at most once a minute. A captured payment is completed even if the browser never reported back and no webhook is configured.

</details>

<details open>
<summary><b>Signing out with stateless tokens</b></summary>
<br>

A JWT normally stays valid until it expires. Here each token carries an id and a version. Logout stores the id, and a password change raises the version, so copied tokens stop working. The cost is one user lookup per request, which also provides the current role.

</details>

<details open>
<summary><b>A catalogue with many photos</b></summary>
<br>

Every size of a colour repeats the same photos. The list aggregation sends them once per colour and the API keeps the result in memory. Requests in flight share one query, and any product change clears the cache. In the browser, ImageKit serves each photo at a suitable width.

</details>

## Future Improvements

These are planned and **not implemented yet**:

- **Order fulfilment for sellers.** Orders have a delivery status, but no seller screen or endpoint updates it, so new orders stay at *Being prepared*
- **Refunds and cancellations**, including a workflow for oversold orders
- **Bestsellers based on sales.** The page exists but shows a placeholder
- **Gender and category fields in the listing form.** Only imported products have them today, so new listings appear in the shop but not on the men's or women's pages
- **Price, size and colour filters**, with filtering and pagination on the server
- **Newsletter delivery** for the sign-up form in the footer
- **Continuous integration**

## Developer Information

**Kshitiz Rawat**, full-stack developer. This project covers React interfaces, REST API design, MongoDB modelling, authentication and payment integration.

[GitHub](https://github.com/Rwtchinu007) · [LinkedIn](https://www.linkedin.com/in/kshitiz-rawat0806/) · [X](https://x.com/chinu_codes)

## License

This repository has no license file, so no permission to reuse the code is granted by default.

Plot Twist is a portfolio project, not a trading business. The sample catalogue includes product photos from a third-party store. They are used for demonstration only, and all rights remain with their owners.
