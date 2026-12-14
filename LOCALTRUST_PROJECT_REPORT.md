# LOCALTRUST — HYPER-LOCAL COMMUNITY RADAR & TRUST PLATFORM

---

<div align="center">

## LOCALTRUST — HYPER-LOCAL COMMUNITY RADAR & TRUST PLATFORM

### A PROJECT REPORT

*Submitted by*

| Roll Number | Registration Number | Student Code | Student Name |
| :--- | :--- | :--- | :--- |
| `[Enter Roll Number]` | `[Enter Reg. Number]` | `[BWU/BCA/24/XXX]` | `[Student Name 1]` |
| `[Enter Roll Number]` | `[Enter Reg. Number]` | `[BWU/BCA/24/XXX]` | `[Student Name 2]` |
| `[Enter Roll Number]` | `[Enter Reg. Number]` | `[BWU/BCA/24/XXX]` | `[Student Name 3]` |
| `[Enter Roll Number]` | `[Enter Reg. Number]` | `[BWU/BCA/24/XXX]` | `[Student Name 4]` |

*in partial fulfillment for the award of the degree*  
*of*

**BACHELOR OF COMPUTER APPLICATIONS (Honours)**

`[Insert Brainware University Logo Here]`

**Department of Computational Sciences**  
**BRAINWARE UNIVERSITY**  
398, Ramkrishnapur Road, Barasat, North 24 Parganas, Kolkata - 700 125

**May & 2026**

</div>

---

<!-- PAGE BREAK -->

<div align="center">

**BRAINWARE UNIVERSITY**  
398, Ramkrishnapur Road, Barasat, North 24 Parganas, Kolkata - 700 125

**Department of Computational Sciences**

### BONAFIDE CERTIFICATE

</div>

Certified that this project report **"LOCALTRUST — HYPER-LOCAL COMMUNITY RADAR & TRUST PLATFORM"** is the bonafide work of **`[Student Name 1]`**, **`[Student Name 2]`**, **`[Student Name 3]`**, and **`[Student Name 4]`** who carried out the project work under my supervision.

<br/>

| | |
| :--- | ---: |
| **SIGNATURE** | **SIGNATURE** |
| `[Project Supervisor Name]` | **Dr. Jayanta Aich** |
| **SUPERVISOR** | **HEAD OF THE DEPARTMENT** |
| Department of Computational Sciences | Department of Computational Sciences |
| Brainware University, Barasat | Brainware University, Barasat |

---

<!-- PAGE BREAK -->

<div align="center">

## LOCALTRUST — HYPER-LOCAL COMMUNITY RADAR & TRUST PLATFORM

### A PROJECT REPORT

*Submitted by*

| Roll Number | Registration Number | Student Code | Student Name |
| :--- | :--- | :--- | :--- |
| `[Enter Roll Number]` | `[Enter Reg. Number]` | `[BWU/BCA/24/XXX]` | `[Student Name 1]` |
| `[Enter Roll Number]` | `[Enter Reg. Number]` | `[BWU/BCA/24/XXX]` | `[Student Name 2]` |
| `[Enter Roll Number]` | `[Enter Reg. Number]` | `[BWU/BCA/24/XXX]` | `[Student Name 3]` |
| `[Enter Roll Number]` | `[Enter Reg. Number]` | `[BWU/BCA/24/XXX]` | `[Student Name 4]` |

*in partial fulfillment for the award of the degree*  
*of*

**BACHELOR OF COMPUTER APPLICATIONS (Honours)**

`[Insert Brainware University Logo Here]`

**Department of Computational Sciences**  
**BRAINWARE UNIVERSITY**  
398, Ramkrishnapur Road, Barasat, North 24 Parganas, Kolkata - 700 125

**May & 2026**

</div>

---

<!-- PAGE BREAK -->

<div align="center">

## ACKNOWLEDGEMENT

</div>

First and foremost, we extend our sincere thanks to **`[Project Supervisor Name]`**, our project supervisor, for their valuable guidance, continuous encouragement, and unwavering support at every stage of this project. Their expertise and insights have been instrumental in shaping our ideas and improving the quality of our work.

We would also like to express our heartfelt thanks to **Dr. Jayanta Aich**, Head of the Department, Department of Computational Sciences, Brainware University, for providing us with the facilities and environment conducive to learning and development.

Our sincere gratitude also goes to all the faculty members and staff of the Department of Computational Sciences, Brainware University, for their help and motivation throughout the academic journey.

Finally, we are deeply thankful to our supervisor, HoD, families, and peers for their constant encouragement and understanding during the completion of this project.

---

<!-- PAGE BREAK -->

<div align="center">

# Abstract

</div>

**What is LocalTrust:**  
LocalTrust is a web-based hyper-local community radar and neighborhood trust platform tailored for Barasat, Kolkata (North 24 Parganas, West Bengal). It connects verified neighbors, local small businesses, and community helpers inside a single geo-fenced digital ecosystem. Built as a full-stack web application, the client side uses HTML5, Tailwind CSS, Leaflet.js (OpenStreetMap), and modular Vanilla JavaScript across 18 responsive views, while the server side uses Node.js, Express.js, and MongoDB Atlas (via Mongoose) to persist and serve live data. Neighbors can register and sign in with automatic live GPS locality detection, post geo-fenced queries (within 1 km, 5 km, or 10 km) across Services, Medical, Tool Library, and General categories, reply to threads, resolve queries to award Karma points, borrow neighborhood tools, browse interactive Barasat maps, check civic safety alerts, register local businesses with storefront photos, and exchange real-time direct messages with business owners.

**Why It Matters:**  
Urban and suburban neighborhoods like Barasat often rely on fragmented WhatsApp groups, unverified online directories, or word-of-mouth to find a reliable plumber, emergency medicine assistance, borrowed household tools, or civic waterlogging/power-cut alerts. LocalTrust solves this fragmentation by bringing verified local queries, trusted businesses, a free Tool Library, and civic resources into one privacy-first platform. User security and location privacy are enforced through JSON Web Token (JWT) authentication, bcrypt password hashing, strict owner-only permissions for editing or deleting records, and server-side location protection where exact GPS coordinates (`exactLocation`) are never leaked in public API responses—only approximate locality labels (such as `Kazipara, Barasat` or `Colony More, Barasat`) and anonymized map pins are displayed publicly.

**Key Applications:**  
LocalTrust serves as a unified hyper-local community platform covering geo-fenced neighborhood Q&A, a verified Local Business Directory with multi-user owner messaging, a community Tool Library for sharing household equipment, an interactive OpenStreetMap neighborhood radar, a Safety Alerts board for monsoon/traffic/utility updates, and a Karma Leaderboard that rewards helpful residents. Implemented with HTML/Tailwind CSS/JavaScript on the frontend and Node.js/Express/MongoDB Atlas on the backend, LocalTrust demonstrates end-to-end full-stack engineering including REST APIs, CRUD operations, client-side canvas image compression, geolocation reverse-geocoding, multi-user inbox polling, and responsive UI design.

---

<!-- PAGE BREAK -->

<div align="center">

# TABLE OF CONTENTS

</div>

| Chapter No. | Title | Page No. |
| :--- | :--- | :---: |
| i. | ABSTRACT | iii |
| 1. | INTRODUCTION | 1 |
| 2. | BACKGROUND & CONCEPTS | 2 |
| 3. | SYSTEM ARCHITECTURE | 4 |
| 4. | CORE MODULES OF LOCALTRUST | 6 |
| 5. | WORKING / DATA FLOW | 9 |
| 6. | APPLICATIONS OF LOCALTRUST | 11 |
| 7. | CHALLENGES & FUTURE SCOPE | 12 |
| 8. | CONCLUSION | 14 |
| 9. | REFERENCES | 15 |

---

<!-- PAGE BREAK -->

# Chapter 1

<div align="center">

## Introduction

</div>

### 1.1 What is a Hyper-Local Community Platform?
A hyper-local community platform is an online digital system designed to connect residents, local service providers, and small businesses living and operating within a specific geographic boundary (such as a town, ward, or 1–10 km neighborhood radius). Unlike global social media networks where posts get buried under unrelated national or viral content, a hyper-local platform focuses strictly on practical everyday neighborhood needs. In **LocalTrust**, verified neighbors around Barasat, Kolkata can ask geo-fenced questions (e.g., finding an inverter technician in Kazipara or requesting emergency pharmacy pickup near Champadali More), share and borrow household tools for free, explore verified nearby shops with timings and storefront photos, message business owners directly, and view local safety and civic updates on an interactive map.

### 1.2 Importance of a Geo-Fenced Local Trust Platform
Hyper-local platforms are increasingly vital in fast-growing suburban regions like Barasat (North 24 Parganas, West Bengal). Traditionally, residents rely on scattered messaging groups, outdated phone directories, or offline word-of-mouth to solve urgent household, medical, or civic problems. Important questions go unanswered, emergency numbers are hard to locate quickly, and small local shops lack a clean digital storefront. A geo-fenced trust platform addresses these gaps by:
- Filtering posts by proximity (`1 km`, `5 km`, `10 km`) so queries reach neighbors who can genuinely help right away.
- Protecting resident privacy by keeping exact GPS coordinates hidden on the server while displaying only approximate neighborhood names.
- Encouraging civic participation through a transparent **Karma Points** and **Leaderboard** system that recognizes helpful neighbors.
- Empowering local shops and cooperatives with verified profiles, structured timings/addresses, and real multi-user customer messaging.

### 1.3 Real-World Examples
Well-known platforms in the neighborhood and local discovery domain include **Nextdoor** (neighborhood social network), **MyGate** and **NoBrokerHood** (residential society management), and **Justdial** / **Sulekha** (local business directories). While each of these addresses one slice of local life, they are either restricted to gated apartments or dominated by paid advertisements rather than peer-to-peer neighbor trust. **LocalTrust** combines the most practical aspects of these systems—geo-fenced neighborhood Q&A, an interactive Barasat OpenStreetMap radar, a free community Tool Library, civic safety alerts, and a verified Local Business Directory with direct owner messaging—into a single, cohesive full-stack academic web application.

---

<!-- PAGE BREAK -->

# Chapter 2

<div align="center">

## Background & Concepts

</div>

This chapter covers the core web technologies, libraries, and engineering concepts used to build LocalTrust. Each component plays a specific role across the frontend, backend, database, and location services.

### 2.1 HTML5
HTML (HyperText Markup Language) is the standard markup language for structuring web pages using semantic elements such as `<header>`, `<aside>`, `<main>`, `<article>`, `<section>`, `<form>`, `<input>`, and `<dialog>` [1]. In LocalTrust, HTML5 defines 18 dedicated application screens—including the Local Feed, Create New Query modal, Query Thread & Responses, Community Map, Local Business Directory, Business Registration steps, Tool Library, Safety Alerts, Community Resources Hub, Karma Leaderboard, Account Settings, and Community Preferences—plus a root workspace explorer (`index.html`). Semantic inputs (`type="email"`, `type="tel"`, `type="time"`, `type="date"`, `type="file"`, `<datalist>`) provide built-in accessibility and clean form interaction across desktop and mobile browsers.

### 2.2 CSS3 and Tailwind CSS
CSS (Cascading Style Sheets) defines the visual presentation, color tokens, typography, spacing, and responsive layout of HTML documents [2]. LocalTrust combines **Tailwind CSS** utility classes with custom Material-inspired design tokens and a warm sage/teal civic color palette (`#0f766e` / `#386663` primary accents on `#f9f9f9` light neutral surfaces) plus Google Material Symbols icons. Shared layout rules in `sidebar.js` and `app.js` enforce a uniform 240px fixed desktop navigation sidebar (collapsing into a slide-over drawer on mobile), equal-height grid cards (`flex flex-col justify-between h-full`), sticky modal headers/footers, and accessible active-state pills across all 18 screens.

### 2.3 JavaScript (ES6+ and Browser APIs)
JavaScript adds dynamic interactivity, state synchronization, client-side validation, and asynchronous network communication to web pages [3]. In LocalTrust, modular client-side JavaScript powers:
- **Centralized API Client (`src/services/api.js`):** Wraps the browser `Fetch API` with automatic `Authorization: Bearer <token>` headers, timeouts, and graceful offline error handling.
- **Geolocation & Reverse Geocoding (`src/services/geolocation.js`):** Uses `navigator.geolocation.getCurrentPosition` (with `maximumAge: 0` on every login for fresh detection) and OpenStreetMap Nominatim to convert raw GPS coordinates into readable Barasat/Kolkata locality names.
- **Client-Side Canvas Image Compression:** Uses `FileReader`, `Image`, and HTML5 `<canvas>` (`toDataURL("image/webp", 0.82)`) to resize profile pictures (max `256×256`) and business storefront photos (max `800×600`) before uploading to MongoDB.
- **Interactive Maps (`Leaflet.js`):** Renders live OpenStreetMap tiles centered on Barasat (`22.7248, 88.4789`) with custom interactive pins, zoom controls, and location recentering.
- **Real-Time UI & Multi-Tab Sync (`app.js`, `sidebar.js`):** Polls the business messaging inbox every 6 seconds, updates unread counters, hydrates user profiles across all 18 pages, and synchronizes account switches across tabs via `window.addEventListener("storage")`.

### 2.4 Node.js, Express.js, and MongoDB Atlas
On the server side, LocalTrust runs on **Node.js**, an open-source JavaScript runtime designed for scalable network applications [4], paired with **Express.js**, a lightweight web framework for REST routing and middleware [5]. Persistent cloud data storage is powered by **MongoDB Atlas** (cloud-hosted NoSQL document database, cluster `localtrust`) accessed through the **Mongoose ODM** library [7][8]. Mongoose schemas enforce field types, enums (`Services`, `Medical`, `Tool Library`, `General`; radius `1`, `5`, `10` km), references (`ObjectId`), indexes, and schema-level privacy rules (`select: false` on `passwordHash` and `exactLocation`). Using JavaScript across both frontend and backend streamlines data serialization in JSON throughout the entire stack.

### 2.5 REST APIs, Privacy-First Geolocation, Authentication, and Responsive Design
- **REST APIs:** Every frontend action maps to a structured HTTP endpoint (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) under `/api/auth`, `/api/users`, `/api/queries`, `/api/messages`, `/api/tools`, `/api/directory`, `/api/alerts`, and `/api/leaderboard`, returning uniform JSON payloads and status codes (`200`, `201`, `400`, `401`, `403`, `404`, `413`, `500`).
- **Authentication & Authorization:** Passwords are salted and hashed using **bcryptjs** before saving in MongoDB. Upon Sign Up or Sign In, the server issues a signed 7-day **JSON Web Token (JWT)** [6]. Protected endpoints run `requireAuth` middleware to verify the Bearer token, and destructive/edit routes (`PUT /api/directory/:id`, `DELETE /api/queries/:id`) strictly enforce ownership (`ownerId` / `author === req.user._id`).
- **Privacy-First Geolocation:** Exact GPS coordinates (`exactLocation: { lat, lng }`) are stored strictly with `select: false` for server-side Haversine radius filtering (`1 km`, `5 km`, `10 km`) and deterministic ~180m anonymized map pin offsets, ensuring a neighbor's home address is never exposed.
- **Responsive Design:** Flexible CSS Grid and Flexbox layouts adapt cleanly across desktop monitors, tablets, and mobile phones (with collapsible navigation drawers and touch-friendly controls).

---

<!-- PAGE BREAK -->

# Chapter 3

<div align="center">

## System Architecture

</div>

### 3.1 File Architecture
LocalTrust organizes frontend screens, shared client modules, and the Node.js/Express backend cleanly within the workspace (`stitch_local_community_radar/`):

**Frontend Screens & Root Preview Server:**
- `server.js`: Lightweight static HTTP preview server serving the frontend on `http://localhost:3000` with `no-store` caching headers.
- `index.html`: Root screen directory and navigation entry point.
- `sidebar.js`: Shared 240px desktop / mobile-drawer left navigation sidebar with live user profile hydration, initials avatar fallback, Messages unread badge, and Sign In / Sign Out trigger.
- `app.js`: Unified client-side controller handling authentication modals, login-time GPS detection, feed filtering, query creation/deletion, thread responses, interactive Leaflet maps, Tool Library borrow/return, Local Directory storefront upload & owner editing, multi-user messaging inbox with 6-second polling, and Account Settings profile sync.
- `src/services/api.js`: Centralized Fetch API client (`BASE_URL: http://localhost:5000/api`) with automatic JWT Bearer injection.
- `src/services/geolocation.js`: Browser Geolocation API + OpenStreetMap Nominatim reverse-geocoding helper + Barasat/Kolkata locality fallbacks.
- `src/data/mockLocalTrust.js`: Normalized Barasat data structures and `normalizeQueryPost()` formatter.
- `src/ui/viewState.js`: Reusable loading, error, and empty-state UI controller.
- **18 Screen Folders (`<screen>/code.html`):** `local_feed_geo_fenced_radar`, `post_creation_modal`, `query_thread_detailed_responses`, `query_thread_resolution`, `community_map_view`, `commercial_directory_local_businesses`, `business_registration_step_1_basics`, `business_registration_step_2_location`, `business_registration_step_3_verification`, `tool_library`, `community_resources_hub`, `safety_alerts_community_security`, `karma_leaderboard_community_champions`, `account_settings`, `account_profile_settings`, `community_preferences`, `platform_settings_preferences`, and `privacy_security_settings`.

**Backend Folder (`server/`):**
- `server/index.js`: Configures Express (`express.json({ limit: '5mb' })`, CORS), mounts `/api/health` and all REST routes, and starts the server on port `5000`.
- `server/config/db.js`: MongoDB Atlas connection helper with SRV DNS resilience and placeholder protection.
- `server/middleware/auth.js`: JWT signing (`signToken`) and verification middleware (`requireAuth`).
- `server/middleware/errorHandler.js`: Custom `AppError`, 404 handler, and centralized JSON error responder.
- `server/models/`: 7 Mongoose schemas — `User.js`, `QueryPost.js`, `Response.js`, `ToolItem.js`, `DirectoryBusiness.js`, `SafetyAlert.js`, and `Message.js` (exported via `index.js`).
- `server/routes/`: Modular Express routers — `auth.js` (register, login, profile, location, me), `queries.js` (CRUD, filtering, responses, resolution, owner delete), `community.js` (tools, directory create/update, safety alerts, leaderboard), and `messages.js` (multi-user business messaging inbox, replies, read receipts).
- `server/seed.js`: Idempotent Barasat, Kolkata database seeder supporting `--reset`.
- `server/.env` & `server/.env.example`: Environment variables (`PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`; `.env` excluded via `.gitignore`).

### 3.2 System Architecture
LocalTrust follows a decoupled **Client–Server REST Architecture** integrated with external mapping/geocoding services and cloud NoSQL persistence:

1. **User Interaction (Browser):** A neighbor interacts with any of the 18 HTML/Tailwind pages on `http://localhost:3000`.
2. **Geolocation & Map Layer:** During Sign In or query/business creation, `geolocation.js` obtains fresh GPS coordinates via the browser Geolocation API and reverse-geocodes them through OpenStreetMap Nominatim; `Leaflet.js` renders live Barasat map tiles.
3. **Frontend API Client (`api.js`):** Packages form inputs, compressed canvas images (WebP/JPEG data URLs), and JWT Bearer tokens into HTTP JSON requests sent to `http://localhost:5000/api/*`.
4. **Backend Server (`Express.js`):** Applies CORS, 5MB JSON parsing, JWT authentication (`requireAuth`), input validation, and owner-only authorization checks.
5. **Cloud Database (`MongoDB Atlas`):** Mongoose executes queries, inserts, updates, Karma increments (`$inc`), and deletes across the 7 collections in the `localtrust` database while stripping private fields (`passwordHash`, `exactLocation`).
6. **UI Hydration & Live Sync:** The client receives JSON responses, updates DOM cards/modals/badges immediately, persists session state in `localStorage`, and polls `/api/messages/inbox` every 6 seconds for multi-user updates.

```mermaid
sequenceDiagram
    participant U as Neighbor (Browser)
    participant G as Geolocation / Nominatim
    participant F as Frontend (localhost:3000)
    participant B as Express API (localhost:5000)
    participant DB as MongoDB Atlas (localtrust)

    U->>F: Click Sign In / Post Query / Send Message
    F->>G: Request Fresh GPS & Reverse Geocode
    G-->>F: Approximate Locality (e.g., Kazipara, Barasat) + Private Coords
    F->>B: HTTP Request (JSON + Authorization: Bearer JWT)
    B->>B: Validate Input, Verify JWT & Ownership
    B->>DB: Mongoose Read / Write / $inc Karma
    DB-->>B: Persisted Document (exactLocation & passwordHash excluded)
    B-->>F: JSON Response (200 / 201)
    F-->>U: Update Feed, Sidebar Profile, Map Pins & Inbox Badges
```

---

<!-- PAGE BREAK -->

# Chapter 4

<div align="center">

## Core Modules of LocalTrust

</div>

LocalTrust is divided into seven core functional modules spanning neighborhood Q&A, local commerce, resource sharing, safety, and reputation. The table below summarizes each module and its key capabilities:

| Module | Key Features |
| :--- | :--- |
| **User Auth, Geolocation & Account Settings** | Sign Up, Sign In with fresh GPS detection before login, JWT + bcrypt security, profile picture (DP) canvas compression, editable phone/bio/locality/privacy toggles, consistent cross-screen sidebar hydration. |
| **Geo-Fenced Local Feed & Create Query** | 1 km / 5 km / 10 km radar filtering, structured category cards (`Services`, `Medical`, `Tool Library`, `General`), rich Barasat presets + `"Other"` custom input, Urgent toggle, search & category filters. |
| **Query Thread, Responses, Resolution & Delete** | Live `GET /api/queries/:id` rendering with real author & replies, `0 Replies` empty state, posting real replies, `Mark as Resolved` with helper Karma award (`+25` / `+50`), owner-only `DELETE /api/queries/:id`. |
| **Interactive Community Map** | Live Leaflet + OpenStreetMap view centered on Barasat (`22.7248, 88.4789`), anonymized ~180m privacy-offset query pins, category filter chips, zoom & recenter controls. |
| **Local Business Directory & Owner Messaging** | Verified Barasat business listings, storefront photo upload & 800px canvas resize, timings + `24/7` toggle, working days & launch/offer date, structured address/landmark/PIN, owner-only Edit, and real multi-user Business Messages Inbox with 6-second polling. |
| **Tool Library & Community Resources Hub** | Free neighbor tool sharing (`Lawn & Garden`, `Ladders & Reach`, `Power & Cleaning`, `Hand Tools`), live Borrow/Return toggle, Barasat/West Bengal emergency numbers (`112`, `100`, `108`, `101`) and civic links. |
| **Safety Alerts & Karma Leaderboard** | Severity-filtered neighborhood safety/weather/traffic alerts (monsoon waterlogging, WBSEDCL feeder work, traffic diversions) and ranked neighbor Karma champions. |

### 4.1 User Authentication, Privacy-First Geolocation & Account Settings
This module secures access and personalizes every screen. During **Create Account** (`POST /api/auth/register`), users provide their full name, email, password (hashed via `bcryptjs`), and locality (auto-detected via GPS or chosen manually). During **Sign In** (`POST /api/auth/login`), LocalTrust first triggers a fresh GPS location check (`maximumAge: 0`), reverse-geocodes it into a readable locality via Nominatim, sends the updated location along with login credentials to Express, saves `exactLocation` privately (`select: false`) in MongoDB Atlas, and stores the returned JWT and user profile in `localStorage`. On **Account Settings** (`account_settings/code.html`), users can upload a profile picture (JPG/PNG/GIF/WebP up to 5MB, center-cropped and resized to `256×256` on `<canvas>`), update their name, phone number, bio, default geo-fence radius, and privacy toggles (`PUT /api/auth/profile` / `PUT /api/users/me`), and switch seamlessly to **Interaction & Language Preferences** (`community_preferences/code.html`). The shared sidebar (`sidebar.js`) hydrates the user's real name, Karma, locality badge, and DP (or initials SVG fallback such as `BK`) identically across all 18 screens and updates across tabs via the browser `storage` event.

### 4.2 Geo-Fenced Local Feed & Query Creation
The **Local Feed** (`local_feed_geo_fenced_radar/code.html`) displays live neighborhood posts fetched from `GET /api/queries`, sorted with Urgent and recent queries at the top. Users can search by keyword, filter by category (`All Categories`, `Medical`, `Services`, `Tool Library`, `General`), and filter by radar radius (`1 km`, `5 km`, `10 km`). Clicking **Post a Query** opens `post_creation_modal/code.html`, featuring blank, freely editable inputs by default, adaptive category presets with an `"Other (Specify custom)"` input for every category, expanded preferred time windows (`Right Now / Urgent`, `Today`, `Within 24 Hours`, `This Weekend`, `Flexible`), a smart location switcher (**Current Detected Location** vs **Saved Home Locality**), a character counter, and a **Mark as Urgent** toggle. Submitting sends `POST /api/queries`, persists the authenticated creator (`author`, `authorName`, `authorAvatar`, `authorKarma`) in MongoDB, and awards `+10` participation Karma.

### 4.3 Query Threads, Neighbor Responses, Resolution & Owner Deletion
Clicking any feed card opens `query_thread_detailed_responses/code.html?id=<queryId>`, which fetches the exact document and its responses via `GET /api/queries/:id`. The page displays the real query creator's name, avatar, Karma, locality, category meta chips, and live response list—showing `0 Replies` and a clean empty prompt whenever a new post has no responses yet. Logged-in neighbors can submit replies via `POST /api/queries/:id/responses`. Clicking **Mark as Resolved** calls `PATCH /api/queries/:id/resolve`, marks the accepted helper's solution, and increments the helper's Karma in MongoDB (`+25` standard, `+50` if Urgent). If the logged-in user is the creator (`authorId === currentUser.id`), a **Delete Post** button is displayed on both the thread and feed cards, plus a post-resolution confirmation prompt (`Query Resolved — Delete Post?`), calling `DELETE /api/queries/:id` to remove the post and its replies cleanly from MongoDB and return to the feed.

### 4.4 Interactive Barasat Community Map
The **Community Map** (`community_map_view/code.html`) replaces static images with a live interactive **Leaflet.js + OpenStreetMap** map centered on Barasat, West Bengal (`22.7248, 88.4789`). Query pins are placed at anonymized ~180m offsets (`approxCoords`) around real Barasat localities (`Colony More`, `Kazipara`, `Banamalipur`, `Nandagarh`, `Champadali More`, `Barasat Station`) so exact home locations stay private. Floating controls provide live search, category/urgent filter pills, working zoom (`+`/`-`) buttons, and a recenter control.

### 4.5 Local Business Directory & Multi-User Owner Messaging
The **Local Directory** (`commercial_directory_local_businesses/code.html`) lists verified Barasat businesses and cooperatives loaded from `GET /api/directory`. Clicking **+ Register Business** opens a full modal allowing authenticated users to upload a **Storefront / Shop Photo** (resized client-side to max `800×600` WebP/JPEG), configure **Opening & Closing Timings** (or `Open 24/7`), select **Working Days** (`Mon–Sat`, `All 7 Days`, or custom checkboxes) plus an optional **Opening / Launch / Offer Date**, and enter structured Barasat location details (Street Address, Landmark, Locality, PIN Code, or **Use Current Location**). Saving via `POST /api/directory` stores `ownerId` and `ownerName` in MongoDB, renders the storefront photo banner at the top of the directory card, and shows an owner-only **Edit** button (`PUT /api/directory/:id`) exclusively to the listing's owner. Any neighbor can tap **Message** on a business card to send a persistent message (`POST /api/messages`) directly to the business owner; a **Messages** item in the left sidebar (with an unread counter badge) and the top-right **Notification Bell** poll `GET /api/messages/inbox` every 6 seconds so business owners see incoming inquiries grouped by business across any device, mark threads read (`PATCH /api/messages/:threadId/read`), and reply directly (`POST /api/messages/:threadId/reply`).

### 4.6 Local Tool Library & Community Resources Hub
The **Tool Library** (`tool_library/code.html`) promotes neighborly resource sharing by listing household tools (`Lawn & Garden`, `Ladders & Reach`, `Power & Cleaning`, `Hand Tools`) fetched from `GET /api/tools`. Authenticated users can add tools (`POST /api/tools`) and toggle live availability via `PATCH /api/tools/:id/borrow` (`Available` ↔ `Borrowed`). The **Community Resources Hub** (`community_resources_hub/code.html`) pairs the Tool Library strip with verified Indian/West Bengal emergency contacts (National Emergency `112`, Police `100`, Ambulance `108`, Fire `101`, WBSEDCL Power Helpline `19121`) and Barasat civic links.

### 4.7 Safety Alerts & Karma Leaderboard
The **Safety Alerts** screen (`safety_alerts_community_security/code.html`) displays chronological Barasat civic, monsoon waterlogging, power-feeder maintenance, and traffic-diversion alerts from `GET /api/alerts` with severity filters (`All`, `Urgent`, `Weather`, `Traffic/Security`) and a Leaflet alert zone map. The **Karma Leaderboard** (`karma_leaderboard_community_champions/code.html`) fetches top contributors from `GET /api/leaderboard` sorted by `karmaPoints` descending, highlighting badge tiers and community standings.

---

<!-- PAGE BREAK -->

# Chapter 5

<div align="center">

## Working / Data Flow

</div>

This chapter traces how user actions, geolocation data, images, and API requests flow end-to-end through LocalTrust.

### 5.1 User Input & Location Detection Flow
1. **User Action:** A resident opens any screen in the browser and initiates an action—such as clicking **Sign In**, creating a neighborhood query, uploading a shop photo, sending a message to a business owner, or marking a thread resolved.
2. **Client-Side Pre-Processing:**
   - On **Sign In**, `LocalTrustGeo.detectCurrentLocation({ fresh: true })` captures live GPS coordinates and reverse-geocodes them through OpenStreetMap Nominatim *before* the login request is dispatched.
   - On **Profile DP or Shop Photo Upload**, HTML5 `<canvas>` validates MIME type and 5MB size limit, resizes the image (`256×256` for avatars, `800×600` for storefronts), and encodes a lightweight WebP/JPEG data URL.
   - On **Forms**, JavaScript validates required inputs (including `"Other"` custom fields) and shows inline feedback if anything is missing.
3. **API Request:** `LocalTrustAPI` (`src/services/api.js`) packages the JSON payload, attaches `Authorization: Bearer <token>` from `localStorage` if authenticated, and sends the HTTP request to `http://localhost:5000/api/*`.

### 5.2 Server Processing & Security Flow
1. **Middleware Pipeline:** Express parses JSON bodies up to `5mb` (`express.json({ limit: '5mb' })`), validates CORS headers for `http://localhost:3000`, and routes the request to `auth.js`, `queries.js`, `community.js`, or `messages.js`.
2. **Authentication & Ownership Verification:** Protected routes run `requireAuth`, verifying the JWT signature and loading `req.user` (excluding `passwordHash` and `exactLocation`). Owner-sensitive routes (`PUT /api/directory/:id`, `DELETE /api/queries/:id`, and `POST /api/messages/:threadId/reply`) verify that `req.user._id` matches the business owner, post creator, or thread participant, returning `403 Forbidden` otherwise.
3. **Business Logic & Distance Filtering:** Route handlers hash passwords (`bcryptjs`), compute Haversine distances for geo-fenced queries, anonymize coordinates (~180m offset) for public map display, group inbox messages by business/thread, and atomically award Karma (`$inc`).
4. **Unified Response:** The server returns clean JSON (`200` / `201`) or passes errors to `errorHandler.js` for consistent JSON error status codes (`400`, `401`, `403`, `404`, `413`, `500`).

### 5.3 Database Storage Flow (MongoDB Atlas Collections)
MongoDB Atlas (`localtrust` database) persists seven Mongoose collections:
- **`users`:** Stores `name`, `email`, `passwordHash` (`select: false`), `neighborhood`, `approximateArea`, `exactLocation` (`select: false`), `phone`, `bio`, `defaultRadiusKm`, `avatarUrl`, `showExactLocation`, `allowDirectMessages`, `karmaPoints`, and `badges`.
- **`queryposts`:** Stores `author` (ref `User`), `authorName`, `authorAvatar`, `authorKarma`, `category`, `title`, `description`, `approximateArea`, `exactLocation` (`select: false`), `radiusKm`, `isUrgent`, `categoryMeta`, `status`, and `acceptedHelper`.
- **`responses`:** Stores `queryId` (ref `QueryPost`), `author` (ref `User`), `message`, `isAcceptedSolution`, and `createdAt`.
- **`directorybusinesses`:** Stores `name`, `category`, `description`, `phone`, `imageUrl`, `openingTime`, `closingTime`, `is24x7`, `timingsLabel`, `workingDays`, `workingDaysLabel`, `specialDate`, `streetAddress`, `landmark`, `locality`, `pinCode`, `addressSummary`, `ownerId`, `ownerName`, and `verified`.
- **`messages`:** Stores `threadId`, `businessId`, `businessName`, `ownerId`, `customerId`, `senderId`, `senderName`, `receiverId`, `text`, `read`, and `timestamps`.
- **`toolitems`:** Stores `name`, `category`, `owner`, `approximateArea`, `available`, `borrowDurationDays`, and `currentBorrower`.
- **`safetyalerts`:** Stores `title`, `severity`, `category`, `area`, `details`, and `createdAt`.

### 5.4 Frontend Update & Real-Time Polling Flow
1. **Immediate DOM Rendering:** Upon receiving JSON responses, `app.js` updates feed cards, query threads, reply counters, business directory cards, and Settings previews without full-page flicker.
2. **Cross-Screen & Cross-Tab Sync:** Auth state (`localtrust_auth_token`, `localtrust_auth_user`) is synced across all 18 screens via `syncAuthUI()`, `localtrust:auth-changed`, and `window.addEventListener("storage")` so logging out or switching accounts immediately updates every sidebar avatar, Karma count, and owner-only **Edit** / **Delete Post** control.
3. **Background Inbox Polling:** Every 6 seconds (and on tab focus), `refreshMessageInbox()` calls `GET /api/messages/inbox`, updating the sidebar **Messages** badge, top-right **Notification Bell**, and any open chat thread without clearing text currently being typed.

---

<!-- PAGE BREAK -->

# Chapter 6

<div align="center">

## Applications of LocalTrust

</div>

LocalTrust is designed for practical adoption across real-world local communities and municipalities:

### 6.1 Residential Neighborhood & Ward Networks (Barasat / Kolkata)
Neighborhoods across Barasat—such as Kazipara, Colony More, Banamalipur, Nandagarh, Ramkrishnapur, and Champadali More—can use LocalTrust as a verified, spam-free alternative to noisy chat groups. Residents quickly find trusted electricians, plumbers, tutors, or emergency medicine support within 1–10 km while keeping their exact home coordinates private.

### 6.2 Local Small Business & Cooperative Discovery
Independent shops, repair technicians, pharmacies, and community cooperatives gain a free digital storefront with uploaded shop photos, exact timings, working days, launch/offer dates, and structured landmarks. Neighbors can message business owners directly inside LocalTrust and receive real-time replies without needing external paid aggregator apps.

### 6.3 Community Tool Sharing & Sustainable Living
Through the integrated **Local Tool Library**, neighbors share rarely used household tools (drills, extension ladders, pressure washers, gardening equipment) at zero cost. This lowers household expenses, reduces redundant purchases, and builds practical mutual trust across nearby blocks.

### 6.4 Hyper-Local Civic & Emergency Coordination
During West Bengal monsoons, localized waterlogging, WBSEDCL power-feeder maintenance, or road diversions near busy junctions like Champadali More, LocalTrust serves as a real-time civic radar combining community-verified safety alerts, an interactive OpenStreetMap view, and one-tap emergency helpline numbers (`112`, `100`, `108`, `101`).

---

<!-- PAGE BREAK -->

# Chapter 7

<div align="center">

## Challenges & Future Scope

</div>

While LocalTrust delivers a complete, working full-stack neighborhood platform, several areas offer valuable opportunities for future engineering enhancements:

### 7.1 Security Improvements
Although LocalTrust implements JWT authentication, bcrypt password hashing, private `select: false` GPS fields, HTML escaping, and strict owner-only checks on edit/delete routes, production deployment would benefit from HTTP-only secure cookies, CSRF protection, API rate limiting (to prevent brute-force login attempts), email/OTP verification on sign-up, and schema-level input validation libraries such as Joi or Zod.

### 7.2 Scalability & Real-Time WebSockets
Currently, multi-user business messaging synchronizes via 6-second HTTP polling (`GET /api/messages/inbox`). At large city-wide scale (thousands of concurrent neighbors), replacing polling with **WebSockets (Socket.io)**, introducing **Redis** caching for hot feed queries, adding MongoDB geospatial `2dsphere` indexes for native `$geoNear` queries, and serving static assets over a CDN would dramatically reduce latency and server load.

### 7.3 Cloud Object Storage & Automated Notifications
Profile photos (`256×256`) and business storefront banners (`800×600`) are currently compressed client-side and stored as base64 data URLs in MongoDB for zero-dependency simplicity. In a production version, offloading media to cloud object storage (such as **Cloudinary** or **AWS S3**) and integrating **Web Push / Email / SMS notifications** would keep MongoDB documents compact and notify neighbors instantly of urgent medical alerts or incoming customer messages.

### 7.4 AI-Assisted Query Moderation & Smart Matching
Future versions could integrate AI/NLP services to automatically categorize incoming queries, detect duplicate or spam alerts, verify urgent safety posts, and recommend the highest-rated verified Barasat business or nearest available tool automatically when a user posts a matching query.

### 7.5 Other Future Enhancements
- **Native Mobile App / PWA:** Packaging LocalTrust as an installable Progressive Web App (PWA) or Android APK with background GPS and push alerts.
- **Full Multilingual UI:** Translating all interface labels and auto-translating posts seamlessly between English, Bengali (বাংলা), and Hindi (हिन्दी).
- **Verified Neighbor KYC & Admin Moderation Panel:** Adding ward-level moderator roles to approve safety alerts, verify business licenses, and handle reported posts.
- **Cloud CI/CD Deployment:** Deploying the Express API (Render / Railway / Cloud Run) and static frontend (Vercel / Netlify) with automated testing pipelines.

---

<!-- PAGE BREAK -->

# Chapter 8

<div align="center">

## Conclusion

</div>

LocalTrust successfully functions as a complete, privacy-first full-stack hyper-local community platform tailored for Barasat, Kolkata. It connects neighbors and verified local businesses in one unified interface built with HTML5, Tailwind CSS, Leaflet.js, and Vanilla JavaScript on the frontend, backed by a Node.js, Express.js, and MongoDB Atlas REST API. All core workflows—including login-time GPS location detection, geo-fenced query posting and resolution, owner-only post deletion, DP and business storefront photo compression, structured business registration and editing, multi-user business messaging with live inbox polling, Tool Library borrowing, and Karma tracking—were implemented and verified end-to-end against live MongoDB Atlas collections.

**Project Summary:**
- **LocalTrust** is a hyper-local community radar and trust platform designed for Barasat, Kolkata (`700124`–`700126`).
- Built with HTML5, Tailwind CSS, Leaflet.js (OpenStreetMap), and modular JavaScript across 18 responsive views on the client, and Node.js, Express.js, and MongoDB Atlas (Mongoose) on the server.
- Supports real user accounts with automatic fresh location detection on every Sign In, private server-side GPS storage, and live profile/avatar synchronization across all screens.
- Implements geo-fenced query posting (`1 km`, `5 km`, `10 km`), neighbor replies, resolution with Karma rewards, and owner-only post deletion.
- Provides a verified Local Business Directory with compressed storefront photos, timings (`24/7` or custom), working days/dates, structured locations, owner-only editing, and real-time multi-user business messaging.
- Includes a community Tool Library, Safety Alerts board, Community Resources Hub (Indian emergency helplines), and Karma Leaderboard.

**Strengths of the Project:**
- **Privacy-First Hyper-Local Design:** Exact GPS coordinates (`exactLocation`) and `passwordHash` are strictly excluded from public API responses, using approximate Barasat locality labels and anonymized map pins instead.
- **Cohesive Architecture & Shared Components:** Clean separation between 18 frontend screens, shared `sidebar.js` / `app.js` / `api.js` / `geolocation.js` modules, and a modular Express + Mongoose backend (`7` collections).
- **Real Multi-User Interactions:** Supports cross-account business messaging with unread badges, real query authors and replies, and strict owner-only edit/delete authorization (`403` enforcement).
- **Zero-Key Open Mapping & Client Image Optimization:** Uses Leaflet + OpenStreetMap + Nominatim and HTML5 `<canvas>` compression without external paid map or storage keys.

**Areas for Improvement:**
- **Production Security Hardening:** Adding HTTP-only cookie sessions, rate limiting, CSRF protection, and email/OTP verification.
- **Scalability & Real-Time Transport:** Upgrading 6-second inbox polling to WebSockets (`Socket.io`) and adding MongoDB `2dsphere` geospatial indexes.
- **Cloud Media & Push Alerts:** Moving base64 photos to cloud object storage (S3/Cloudinary) and adding push/email notifications for urgent queries and business messages.

---

<!-- PAGE BREAK -->

# Chapter 9

<div align="center">

## References

</div>

1. MDN Web Docs — HTML: HyperText Markup Language [1]
2. MDN Web Docs — CSS: Cascading Style Sheets [2]
3. MDN Web Docs — JavaScript & Geolocation Web API [3]
4. Node.js Official Documentation [4]
5. Express.js Official Guide [5]
6. JSON Web Token (JWT) Introduction [6]
7. MongoDB Atlas Official Documentation [7]
8. Mongoose ODM Official Documentation [8]
9. Leaflet.js Interactive Maps Documentation [9]
10. OpenStreetMap Nominatim Reverse Geocoding API [10]
11. Tailwind CSS Official Documentation [11]
12. GitHub Version Control Platform [12]

**Reference URLs:**
- `[1]` MDN Web Docs — HTML: https://developer.mozilla.org/en-US/docs/Web/HTML
- `[2]` MDN Web Docs — CSS: https://developer.mozilla.org/en-US/docs/Web/CSS
- `[3]` MDN Web Docs — JavaScript & Geolocation API: https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API
- `[4]` Node.js — About Node.js: https://nodejs.org/en/about
- `[5]` Express — Node.js Web Application Framework: https://expressjs.com/
- `[6]` JSON Web Token Introduction — jwt.io: https://www.jwt.io/introduction
- `[7]` MongoDB Atlas Documentation: https://www.mongodb.com/docs/atlas/
- `[8]` Mongoose ODM Documentation: https://mongoosejs.com/docs/
- `[9]` Leaflet — Open-Source JavaScript Library for Interactive Maps: https://leafletjs.com/
- `[10]` Nominatim OpenStreetMap API: https://nominatim.org/release-docs/latest/api/Reverse/
- `[11]` Tailwind CSS Documentation: https://tailwindcss.com/docs
- `[12]` GitHub: https://github.com/
