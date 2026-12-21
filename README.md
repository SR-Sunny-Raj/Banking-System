# TSF Banking System

A full-stack basic banking web application built with **Node.js**, **Express**, **EJS**, and **MongoDB Atlas** (via Mongoose). It allows users to create bank accounts, browse customers, view individual account details, transfer money between accounts, and inspect the complete transaction history across mobile, tablet, and desktop viewports.

Originally built under **The Sparks Foundation Internship Program (#GRIPAUGUST21)**.

---

## Features

- **Account Creation** — Create new customer accounts with duplicate email detection and a minimum starting balance (`1000`).
- **Customer Directory** — View all customers with their name, email, and current balance in a responsive table.
- **Customer Details View** — Inspect an individual customer's profile and initiate a money transfer directly from their account.
- **Money Transfers** — Transfer funds to another customer with self-transfer and insufficient-balance checks.
- **Transaction History** — Review all completed transfers with sender name, receiver name, amount, and IST (`Asia/Kolkata`) timestamp.
- **Automatic Seeding** — Automatically populates the database with 10 sample customers on the first visit to `/` if the `customers` collection is empty.
- **Responsive UI** — Mobile-friendly collapsible navbar, scrollable tables, vertically centered cards on mobile/iPad, full-width card action buttons, and sticky flex footer.
- **Environment-Based Configuration** — Database credentials are loaded from `.env` via `dotenv` (never hardcoded in source).

---

## Architecture

The application follows a server-rendered **monolithic Express + EJS** architecture with **MongoDB Atlas** for persistence.

```mermaid
flowchart LR
    Browser["Browser (Bootstrap 3 + EJS Views)"]
    Express["Express Server (app.js)"]
    Views["EJS Templates & Partials"]
    Mongoose["Mongoose ODM"]
    DB[("MongoDB Atlas")]

    Browser -->|"HTTP GET / POST"| Express
    Express -->|"Render HTML"| Views
    Views -->|"HTML + Static Assets"| Browser
    Express -->|"Read / Write"| Mongoose
    Mongoose -->|"MONGODB_URI"| DB
```

### Request Flow

1. A client sends an HTTP `GET` or `POST` request to `app.js`.
2. Express parses URL-encoded form bodies using `body-parser` and serves static assets (CSS, images) from `public/`.
3. Route handlers query or mutate MongoDB collections via the `Customer` and `Transaction` Mongoose models.
4. Server renders the corresponding EJS template from `views/` (composing `header.ejs`, `navbar.ejs`, and `footer.ejs` partials) or redirects with status flags.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Runtime** | Node.js (`18.13.0` declared in `engines`) |
| **Web Framework** | Express (`^4.17.1`) |
| **Templating Engine** | EJS (`^3.1.6`) |
| **Database & ODM** | MongoDB Atlas, Mongoose (`^5.13.7`) |
| **Middleware & Config** | `body-parser` (`^1.19.0`), `dotenv` |
| **Frontend Styling** | Bootstrap 3.3.7 (CDN), custom CSS (`public/css/styles.css`), Google Fonts (`Ubuntu`) |
| **Frontend Scripts** | jQuery 3.5.1 & Bootstrap 3.3.7 JS (CDN) for responsive navbar collapse |

---

## Project Structure

```text
Banking-System/
├── app.js                     # Express server, Mongoose schemas/models, seeding, and all routes
├── package.json               # Project metadata, engine version, and dependencies
├── package-lock.json          # Dependency lockfile
├── .env.example               # Environment variable template (safe to commit)
├── .gitignore                 # Ignores node_modules, logs, and local .env files
├── public/
│   ├── css/
│   │   └── styles.css         # Custom responsive styles and layout breakpoints
│   └── images/
│       ├── bank.png
│       ├── bank_home_background.jpg
│       ├── customer_bg.jpg
│       ├── favicon.ico
│       ├── new_bg.jpg
│       └── transfer_bg.jpg
└── views/
    ├── Home.ejs               # Landing page with Create Account CTA
    ├── customers.ejs          # Customer list table with account alerts
    ├── customerview.ejs       # Individual customer detail card
    ├── newuser.ejs            # Create account form card
    ├── transfer.ejs           # Money transfer form card
    ├── transactions.ejs       # Transaction history table with status alerts
    └── partials/
        ├── header.ejs         # <head>, viewport meta tag, stylesheets, favicon
        ├── navbar.ejs         # Responsive collapsible Bootstrap navigation bar
        └── footer.ejs         # Sticky footer and Bootstrap/jQuery script tags
```

---

## Data Models

Defined in [`app.js`](app.js):

### `Customer`
| Field | Type | Description |
| :--- | :--- | :--- |
| `name` | `String` | Full name of the customer |
| `mail` | `String` | Email address (checked for duplicates on creation) |
| `balance` | `Number` | Current account balance |

### `Transaction`
| Field | Type | Description |
| :--- | :--- | :--- |
| `senderName` | `String` | Name of the sending customer |
| `receiverName` | `String` | Name of the receiving customer |
| `amount` | `Number` | Transfer amount |
| `dateTime` | `String` | Formatted timestamp in `en-IN` / `Asia/Kolkata` timezone |

---

## Routes & Endpoints

| Method | Route | Request Body Fields | Description | Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | — | Seeds 10 dummy customers if the database is empty | Renders `Home.ejs` |
| `GET` | `/customers` | — | Fetches all customers and resets transfer flag | Renders `customers.ejs` with `customerList` and `newFlag` |
| `POST` | `/showcustomer` | `button` (`_id`) | Looks up a single customer by `_id` | Renders `customerview.ejs` with `nameCustomer` |
| `POST` | `/transfer` | `transfer_btn` (`_id`) | Loads selected sender and all possible recipients | Renders `transfer.ejs` with `nameCustomer` and `listCustomers` |
| `POST` | `/sendmoney` | `send_btn` (sender `_id`), `recipient_name` (recipient `_id`), `amount` | Validates self-transfer and balance, updates balances, records `Transaction` | Redirects to `/transactions` with `flag` status |
| `GET` | `/transactions` | — | Fetches all transactions | Renders `transactions.ejs` with `transactionAll` and `flag` |
| `GET` | `/newuser` | — | Displays the account creation form | Renders `newuser.ejs` |
| `POST` | `/newUser` | `name`, `mail`, `balance` | Checks for duplicate `mail`; saves new `Customer` if unique | Redirects to `/customers` with `newFlag` status |

### Status Alert Flags

- **`newFlag` (on `/customers`):** `'1'` = Account created successfully, `'2'` = Email already exists.
- **`flag` (on `/transactions`):** `'1'` = Invalid self-transfer, `'2'` = Insufficient funds, `'3'` = Transaction successful.

---

## Environment Variables

Create a `.env` file in the project root (see `.env.example`):

| Variable | Required | Default | Description |
| :--- | :---: | :---: | :--- |
| `MONGODB_URI` | Yes | — | MongoDB connection string (process exits if missing) |
| `PORT` | No | `3000` | Port the Express server listens on |

---

## Local Setup

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd Banking-System
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your MongoDB connection string:
   ```bash
   cp .env.example .env
   ```
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/bankingdataDB
   PORT=3000
   ```

4. **Start the server**
   ```bash
   node app.js
   ```
   Or with auto-reload during development:
   ```bash
   npx nodemon app.js
   ```

5. **Open in browser**
   Visit [http://localhost:3000](http://localhost:3000).

---

## Responsive Design

- **Mobile (`≤ 767px`):** Collapsible hamburger navbar, horizontally scrollable tables (`.table-responsive`), vertically centered home hero and action cards, wide cards (`col-xs-12`), and full-width buttons.
- **iPad / Tablet (`768px – 991px`):** Centered home layout, wide vertically centered modal cards (`col-sm-10 col-sm-offset-1`), and generous card padding.
- **Desktop (`≥ 992px`):** Side-by-side home hero with balanced horizontal padding, compact centered cards (`col-md-6` / `col-lg-4`), full-width card buttons, and fixed cover backgrounds on card pages.

---

## Known Limitations & Future Improvements

- **Self-transfer error bug:** In `POST /sendmoney`, the `senderId === recipientId` branch references an undefined `err` variable.
- **Global alert flags:** `flag` and `newflag` are module-level variables shared across all requests; replacing them with session/flash messages or query parameters prevents cross-user race conditions.
- **Non-atomic transfers:** Sender and recipient balances are updated with two separate `.save()` calls; MongoDB sessions/transactions or atomic updates would improve reliability.
- **Duplicate check & validation:** `POST /newUser` scans all customers instead of using `Customer.findOne({ mail })` with a unique schema index, and `POST /sendmoney` should explicitly validate `Number(amount) > 0`.
- **Unused dependencies:** `alert`, `js-alert`, `popups`, and `lodash` are currently unused in `app.js`, and `nodemon` can be moved to `devDependencies`.
- **Scripts:** Adding `"start": "node app.js"` and `"dev": "nodemon app.js"` to `package.json` will simplify running and deploying the app.

---

## Author

Made by **Sunny Raj** under **The Sparks Foundation Internship Program (`#GRIPAUGUST21`)**.
