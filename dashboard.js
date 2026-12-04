/* ---------- GLOBAL RESET ---------- */
* { box-sizing: border-box; }

/* ---------- COLOR VARIABLES ---------- */
:root {
  --green: #0b321c;
  --cream: #fbf7ee;
  --brown: #5b3a24;
  --line: #e2d5ba;
  --gold: #a8743b;
}

/* ---------- BASE LAYOUT ---------- */
body {
  margin: 0;
  display: grid;
  grid-template-columns: 255px minmax(0, 1fr);
  min-height: 100vh;
  background: var(--cream);
  color: #141414;
  font: 1rem/1.6 "DM Sans", sans-serif;
}

/* ---------- TYPOGRAPHY ---------- */
h1, h2 {
  font-family: "Cormorant Garamond", Georgia, serif;
  color: var(--green);
  margin: 0;
}

h1 {
  font-size: clamp(2.2rem, 4vw, 3.2rem);
  line-height: 1.15;
}

h2 { font-size: 1.65rem; }
p { margin: 0 0 12px; }
/* ---------- SHARED CONTROLS AND ACCESSIBILITY ---------- */
button, input, select, textarea { font: inherit; }
button { cursor: pointer; }
button, input, select, textarea, a { outline-offset: 4px; }
:focus-visible { outline: 3px solid var(--gold); }
[hidden] { display: none !important; }

/* ---------- FORM INPUTS ---------- */
input, select, textarea {
  min-width: 0;
  max-width: 100%;
  padding: 9px 12px;
  border: 1px solid #c9bea8;
  border-radius: 8px;
  background: white;
  color: #141414;
}

/* ---------- ACTION BUTTONS ---------- */
.action {
  background: var(--green);
  color: white;
  border: 0;
  border-radius: 24px;
  padding: 9px 17px;
  transition: .2s;
}

.action:hover { background: #3d6542; }

.secondary {
  background: transparent;
  color: var(--green);
  border: 1px solid var(--green);
}

.secondary:hover { background: #e4ecdf; }

/* ---------- STATUS BADGES ---------- */
.status {
  display: inline-block;
  border-radius: 20px;
  padding: 4px 11px;
  font-size: .875rem;
  font-weight: 600;
  white-space: nowrap;
  background: #eee7d7;
  color: #754b1b;
}

.good {
  background: #e0eadb;
  color: var(--green);
}

.bad {
  background: #f0dddd;
  color: #873232;
}

/* ---------- SHARED TEXT AND EMPTY STATES ---------- */
.muted, footer {
  color: var(--brown);
  font-size: .9rem;
}

.empty {
  text-align: center;
  padding: 25px;
  color: var(--brown);
}

/* ---------- SIDEBAR AND NAVIGATION ---------- */
.sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  background: var(--green);
  color: var(--cream);
  padding: 30px 18px;
  display: flex;
  flex-direction: column;
}

/* Logo and brand typography */
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #f6dec0;
  font: 600 2.1rem/1.2 "Cormorant Garamond", Georgia, serif;
  text-decoration: none;
  padding: 0 0 28px;
}

.brand img {
  width: 45px;
  height: auto;
  flex-shrink: 0;
}

.brand-text { white-space: nowrap; }

.brand i {
  font-family: "Pinyon Script", cursive;
  font-size: 2.3rem;
  font-weight: 400;
  font-style: normal;
  color: #e1b87d;
}

.brand small {
  display: block;
  font: 500 .8rem/2 "DM Sans", sans-serif;
  letter-spacing: 3px;
}

/* Navigation buttons */
nav {
  border-top: 1px solid #ffffff30;
  padding-top: 20px;
  display: grid;
  gap: 8px;
}

.nav {
  text-align: left;
  padding: 12px 14px;
  border: 0;
  border-radius: 8px;
  color: var(--cream);
  background: transparent;
}

.nav:hover, .nav.active { background: #ffffff20; }

.sidebar-note {
  margin: auto 10px 0;
  color: var(--line);
  font-size: .9rem;
}

/* Hide the mobile menu button on desktop */
.admin-menu-toggle { display: none; }

/* ---------- MAIN CONTENT AND TOPBAR ---------- */
main {
  min-width: 0;
  padding: 24px clamp(18px, 4vw, 55px);
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 20px;
  color: var(--brown);
  font-size: .85rem;
  letter-spacing: 1px;
}

.demo, .notice {
  background: #f0eadb;
  border-radius: 8px;
  padding: 6px 12px;
  color: var(--brown);
}

.notice {
  font-size: .9rem;
  margin-bottom: 25px;
}

/* ---------- SHARED MANAGEMENT COMPONENTS ---------- */
.intro {
  color: var(--brown);
  margin: 10px 0 24px;
}

/* Statistics cards and content panels */
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat, .panel, .record {
  background: #fffefa;
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 20px;
  min-width: 0;
}

.stat span { color: var(--brown); }

.stat strong {
  display: block;
  font-size: 2rem;
  color: var(--green);
  line-height: 1.4;
}

/* Search and filter toolbar */
.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
}

.toolbar h2 { margin-right: auto; }

/* ---------- ADMIN LOGIN AND LOGOUT ---------- */
#admin-login {
  max-width: 450px;
  margin: 60px auto;
  padding: 30px;
}

#admin-login h2 {
  font-size: 36px;
  margin-bottom: 25px;
  text-align: center;
}

#admin-login label {
  display: block;
  margin-bottom: 8px;
}

#admin-login input, #admin-login button, #reply-subject { width: 100%; }
#admin-login input { margin-bottom: 18px; }

#login-message {
  margin-top: 15px;
  color: #943b3b;
  text-align: center;
}

#admin-logout { margin-bottom: 20px; }
/* ---------- 01. ORDER MANAGEMENT AND SHARED TABLES ---------- */
.table-wrap { overflow-x: auto; }

table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  min-width: 650px;
}

th, td {
  padding: 13px 10px;
  border-bottom: 1px solid var(--line);
  vertical-align: middle;
}

th {
  background: #f2eee3;
  color: var(--brown);
  font-weight: 600;
}

td select { max-width: 145px; }

/* ---------- 02. REVIEW AND 03. INQUIRY MANAGEMENT ---------- */
.record-list {
  display: grid;
  gap: 14px;
}

.record-head, .record-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.record-head {
  justify-content: space-between;
  margin-bottom: 12px;
}

.record-actions { margin-top: 16px; }
.record p { overflow-wrap: anywhere; }

/* Customer star ratings */
.stars {
  color: #936322;
  font-size: 1.3rem;
  letter-spacing: 2px;
}

/* Review decision buttons: click again to return to pending */
#reviews .review-approved {
  background: #e0eadb;
  color: var(--green);
  border: 1px solid var(--green);
}

#reviews .review-approved:hover {
  background: #cddfc7;
}

#reviews .review-rejected {
  background: #f0dddd;
  color: #873232;
  border: 1px solid #873232;
}

#reviews .review-rejected:hover {
  background: #e5c8c8;
}

/* Resolved inquiry button: click again to reopen */
#inquiries .inquiry-resolved {
  background: #e0eadb;
  color: var(--green);
  border: 1px solid var(--green);
}

#inquiries .inquiry-resolved:hover {
  background: #cddfc7;
}

/* ---------- 04. PRODUCT AVAILABILITY ---------- */
.product-group {
  width: 100%;
  min-width: 0;
  margin: 25px 0 30px;
}

.product-group h2 {
  font-size: 30px;
  margin-bottom: 15px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--line);
}

.product-group:last-child { margin-bottom: 0; }

/* Product availability checkbox */
.switch {
  display: flex;
  align-items: center;
  gap: 9px;
  cursor: pointer;
}

.switch input {
  width: 22px;
  height: 22px;
  accent-color: var(--green);
  cursor: pointer;
}

/* ---------- FOOTER ---------- */
footer { margin-top: 36px; }

/* ---------- ORDER DETAILS AND INQUIRY REPLY DIALOG ---------- */
dialog {
  position: fixed;
  width: min(520px, 92vw);
  max-height: 90vh;
  overflow: auto;
  border: 1px solid var(--line);
  border-radius: 16px;
  padding: 25px;
  color: #141414;
}

dialog::backdrop { background: #0008; }

.close {
  float: right;
  border: 0;
  background: transparent;
  font-size: 1.5rem;
}

/* Inquiry reply fields */
dialog textarea {
  width: 100%;
  min-height: 120px;
  margin: 12px 0;
}

#detail-content label {
  display: block;
  margin-top: 15px;
  margin-bottom: 8px;
  font-weight: 500;
  color: var(--green);
}

#detail-content .record-actions { gap: 10px; }
#reply { margin-top: 0; }

#reply-error {
  color: #b42318;
  font-size: 14px;
}

/* ---------- FEEDBACK NOTIFICATIONS ---------- */
.feedback {
  position: fixed;
  right: 20px;
  bottom: 20px;
  padding: 12px 20px;
  border-radius: 8px;
  background: var(--green);
  color: white;
  max-width: 90vw;
}

/* RESPONSIVE STYLES - 800px AND BELOW */
@media (max-width: 800px) {
  /* Single-column mobile layout */
  body {
    grid-template-columns: 1fr;
    grid-template-rows: auto 1fr;
  }

  /* Compact mobile header */
  .sidebar {
    z-index: 20;
    height: auto;
    padding: 14px 18px;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }

  .brand {
    padding: 0;
    font-size: 1.7rem;
  }

  .brand img { width: 38px; }
  .brand i { font-size: 1.9rem; }
  .brand small { font-size: .65rem; letter-spacing: 2px; }

  /* Hamburger button */
  .admin-menu-toggle {
    display: block;
    flex-shrink: 0;
    background: transparent;
    color: var(--cream);
    border: 1px solid #ffffff30;
    border-radius: 8px;
    padding: 5px 12px;
    font-size: 24px;
  }

  /* Hide the menu button until admin access is granted */
  nav[hidden] + .admin-menu-toggle { display: none; }

  /* Slide-in navigation drawer */
  .sidebar nav {
    position: fixed;
    top: 0;
    left: 0;
    width: min(280px, 80vw);
    height: 100vh;
    height: 100dvh;
    padding: 30px 18px;
    background: var(--green);
    border: 0;
    display: flex;
    flex-direction: column;
    gap: 10px;
    z-index: 22;
    transform: translateX(-100%);
    visibility: hidden;
    transition: transform .3s ease, visibility .3s;
    overflow-y: auto;
  }

  /* Open navigation drawer */
  .sidebar.menu-open nav:not([hidden]) {
    transform: translateX(0);
    visibility: visible;
  }

  /* Dark overlay behind the open menu */
  .sidebar.menu-open::before {
    content: "";
    position: fixed;
    inset: 0;
    background: #00000060;
    z-index: 21;
  }

  /* Close button position */
  .sidebar.menu-open .admin-menu-toggle {
    position: fixed;
    top: 15px;
    right: 15px;
    z-index: 23;
    background: var(--green);
  }

  /* Mobile navigation and content spacing */
  .nav { width: 100%; padding: 15px; }
  .sidebar-note { display: none; }
  .panel, .record { padding: 15px; }
  .toolbar h2 { width: 100%; }
}
