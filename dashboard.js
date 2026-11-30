import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { 
    getFirestore, 
    collection, 
    doc, 
    onSnapshot, 
    updateDoc, 
    writeBatch, 
    setDoc 
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = initializeApp({
  apiKey: "AIzaSyCwXEDL4fKMdfp_H0aX8Zf_3SE5cuv6wkw",
  authDomain: "soleil-web.firebaseapp.com",
  projectId: "soleil-web",
  storageBucket: "soleil-web.firebasestorage.app",
  messagingSenderId: "167541730469",
  appId: "1:167541730469:web:1d0916143b48ef0178f14c"
});
const db = getFirestore(app);
const auth = getAuth(app);

const orderStatuses = {
  new: "Pending",
  confirmed: "Confirmed",
  preparing: "Preparing",
  ready: "Ready for Pickup",
  delivering: "Out for Delivery",
  completed: "Completed",
  cancelled: "Cancelled"
};

const catalog = [
  ["Neutral Bloom", "Flowers", "Regular Bouquet", "₱700"],
  ["Pastel Bloom", "Flowers", "Regular Bouquet", "₱1200"],
  ["Pinky Bloom", "Flowers", "Regular Bouquet", "₱999"],
  ["Fresh Bloom", "Flowers", "Regular Bouquet", "₱1499"],
  ["Blues Bloom", "Flowers", "Regular Bouquet", "₱1999"],
  ["Fine Bloom", "Flowers", "Regular Bouquet", "₱800"],
  ["Cutesy Bloom", "Flowers", "Regular Bouquet", "₱799"],
  ["Shame Bloom", "Flowers", "Regular Bouquet", "₱899"],
  ["Aunt Bloom", "Flowers", "Regular Bouquet", "₱649"],
  ["Baby Bloom", "Flowers", "Regular Bouquet", "₱399"],
  ["Best Bloom", "Flowers", "Regular Bouquet", "₱599"],
  ["Bestie Bloom", "Flowers", "Regular Bouquet", "₱249"],
  ["Bluesky Bloom", "Flowers", "Regular Bouquet", "₱699"],
  ["Bro Bloom", "Flowers", "Regular Bouquet", "₱349"],
  ["Cheerful Bloom", "Flowers", "Regular Bouquet", "₱1399"],
  ["Just Bloom", "Flowers", "Regular Bouquet", "₱499"],
  ["Lil Bloom", "Flowers", "Regular Bouquet", "₱199"],
  ["Mom Bloom", "Flowers", "Regular Bouquet", "₱599"],
  ["Quiet Bloom", "Flowers", "Regular Bouquet", "₱899"],
  ["Sis Bloom", "Flowers", "Regular Bouquet", "₱299"],
  ["Sophie Bloom", "Flowers", "Regular Bouquet", "₱699"],
  ["lhl", "Flowers", "Signature Bouquet", "₱499"],
  ["lym", "Flowers", "Signature Bouquet", "₱499"],
  ["jle", "Flowers", "Signature Bouquet", "₱799"],
  ["jane", "Flowers", "Signature Bouquet", "₱1700"],
  ["jl", "Flowers", "Signature Bouquet", "₱1800"],
  ["jhim", "Flowers", "Signature Bouquet", "₱1600"],
  ["jp", "Flowers", "Signature Bouquet", "₱999"],
  ["jyoe", "Flowers", "Signature Bouquet", "₱1500"],
  ["jhimi", "Flowers", "Signature Bouquet", "₱1600"],
  ["john", "Flowers", "Signature Bouquet", "₱2500"],
  ["jlyn", "Flowers", "Signature Bouquet", "₱1500"],
  ["jmentaep", "Flowers", "Signature Bouquet", "₱1800"],
  ["6 Charm Roses", "Flowers", "Premium Bouquet", "₱1700"],
  ["10 China Roses", "Flowers", "Premium Bouquet", "₱2200"],
  ["12 China Roses", "Flowers", "Premium Bouquet", "₱2600"],
  ["50 Local Roses", "Flowers", "Premium Bouquet", "₱5999"],
  ["12 Roses XL", "Flowers", "Premium Bouquet", "₱3999"],
  ["18 Sunflowers", "Flowers", "Premium Bouquet", "₱4999"],
  ["Vibrant Imported Flowers", "Flowers", "Premium Bouquet", "₱5999"],
  ["Imported Roses", "Flowers", "Premium Bouquet", "₱3999"],
  ["60 Tulips", "Flowers", "Premium Bouquet", "₱7499"],
  ["70 Grandrose Roses", "Flowers", "Premium Bouquet", "₱7999"],
  ["60 Roses Umbrella Design", "Flowers", "Premium Bouquet", "₱8999"],
  ["70 Imported Roses", "Flowers", "Premium Bouquet", "₱9999"],
  ["10 pcs – Dried Flowers (Blue)", "Flowers", "Money Bouquet", "₱1000"],
  ["Full Bloom Premium", "Flowers", "Money Bouquet", "₱800"],
  ["10pcs Bills simple design", "Flowers", "Money Bouquet", "₱499"],
  ["30 pcs simple arrangement with flowers", "Flowers", "Money Bouquet", "₱700"],
  ["10 pcs – Dried Flowers (Teal)", "Flowers", "Money Bouquet", "₱800"],
  ["Full Bloom XL", "Flowers", "Money Bouquet", "₱1000"],
  ["Fresh Flowers Tumbelina", "Flowers", "Money Bouquet", "₱1100"],
  ["With Flowers Premium Arrangement", "Flowers", "Money Bouquet", "₱1000"],
  ["Flowers with 70 Bills", "Flowers", "Money Bouquet", "₱1500"],
  ["Full Bloom with 80 pcs bills", "Flowers", "Money Bouquet", "₱2000"],
  ["Flowers with 100 pcs bills", "Flowers", "Money Bouquet", "₱2000"],
  ["Flowers with 150 pcs bills", "Flowers", "Money Bouquet", "₱2500"],
  ["Spanish Latte", "Café", "iced coffee", "₱55"],
  ["Caramel Latte", "Café", "iced coffee", "₱55"],
  ["Americano", "Café", "iced coffee", "₱55"],
  ["Vanilla Latte", "Café", "iced coffee", "₱55"],
  ["Strawberry Milk", "Café", "Milk Series", "₱55"],
  ["Matcha Milk", "Café", "Milk Series", "₱55"],
  ["Choco Milk", "Café", "Milk Series", "₱55"],
  ["Ube Milk", "Café", "Milk Series", "₱55"],
  ["Almond Caramel Macchiato", "Café", "Premium", "₱160"],
  ["Matcha Latte", "Café", "Premium", "₱120"],
  ["Mocha Caramel", "Café", "Premium", "₱150"],
  ["Cream Soda", "Café", "Octavio Latte", "₱140"],
  ["Sala", "Café", "Octavio Latte", "₱140"],
  ["Blueberry", "Café", "Octavio Latte", "₱140"],
  ["Matcha", "Café", "Octavio Latte", "₱155"]
];

const defaults = {
  orders: [],
  reviews: [],
  inquiries: [],
  products: catalog.map(([name, category, type, price], i) => ({
    id: i + 1,
    name,
    category,
    type,
    price,
    available: true
  }))
};

let data;
try {
  data = JSON.parse(localStorage.getItem('soleil-admin-demo-v1')) || defaults;
}
catch {
  data = defaults;
}
data.orders = [];
data.reviews = [];
data.inquiries = [];

const $ = id => document.getElementById(id);
const escapeText = value => String(value).replace(/[&<>"']/g, c => ({
  '&':'&amp;',
  '<':'&lt;',
  '>':'&gt;',
  '"':'&quot;',
  "'":'&#39;'
}[c]));
const safe = escapeText;
let feedbackTimer;

let unsubscribeOrders = null;
let unsubscribeReviews = null;
let unsubscribeInquiries = null;

function notify(message) {
  $('feedback').textContent = message;
  $('feedback').hidden = false;
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => $('feedback').hidden = true, 2500);
}

function save(message) {
  try {
    localStorage.setItem('soleil-admin-demo-v1', JSON.stringify({ ...data, orders: [], reviews: [], inquiries: [] }));
  }
  catch {
    message += ' Browser storage unavailable; changes are temporary.';
  }
  notify(message);
}

function showFormMessage(form, message, success = true) {
  let notification = form.querySelector(".form-notification");
  if (!notification) {
    notification = document.createElement("p");
    notification.setAttribute("role", "status");
    form.querySelector('button')
      .insertAdjacentElement("afterend", notification);
  }
  notification.className = success
    ? "form-notification form-success"
    : "form-notification form-failed";
  notification.textContent = message;
}

function status(value) {
  const color = ['Confirmed','Completed','Verified','Approved','Resolved','Available'].includes(value)
    ? 'good' : ['Cancelled','Rejected','Out of stock'].includes(value) ? 'bad' : '';
  return `<span class="status ${color}">${safe(value)}</span>`;
}

function options(values, current) {
  return values.map(v => `<option${v === current ? ' selected' : ''}>${safe(v)}</option>`).join('');
}

function stats(id, items) {
  $(id).innerHTML = items.map(([label, value]) => `
        <div class="stat">
            <span>${label}</span>
            <strong>${value}</strong>
        </div>
    `).join('');
}

function empty(columns) {
  return `<tr><td colspan="${columns}" class="empty">No matching records.</td></tr>`;
}

document.querySelectorAll('.nav').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.nav').forEach(b => {
    b.classList.toggle('active', b === button);
    if (b === button)
      b.setAttribute('aria-current', 'page');
    else
      b.removeAttribute('aria-current');
  });
  document.querySelectorAll('.page').forEach(page =>
    page.hidden = page.id !== button.dataset.page
  );
}));

function renderOrders() {
  const query = $('order-search').value.toLowerCase();
  const filter = $('order-filter').value;
  stats('order-stats', [
    ['Total orders', data.orders.length],
    ...['Pending','Confirmed','Preparing','Completed'].map(s => [
      s, data.orders.filter(o => o.status === s).length
    ])
  ]);
  const orders = data.orders.filter(o =>
    (filter === 'All' || o.status === filter) &&
    `${o.id} ${o.customer} ${o.product}`.toLowerCase().includes(query)
  );
  $('order-list').innerHTML = orders.map(o => `
        <tr>
            <td>${safe(o.id)}</td>

            <td>
                <strong>${safe(o.customer)}</strong><br>
                <span class="muted">${safe(o.product)}</span>
            </td>

            <td>${safe(o.total)}</td>

            <td>
                <select aria-label="Payment status for ${safe(o.id)}"
                    data-order-id="${safe(o.id)}" data-field="payment">
                    ${options(['Unverified','Verified'],o.payment)}
                </select>
            </td>

            <td>
                <select aria-label="Order status for ${safe(o.id)}"
                    data-order-id="${safe(o.id)}" data-field="status">
                    ${options(Object.values(orderStatuses),o.status)}
                </select>
            </td>

            <td>
                <button class="action secondary"
                    data-view-order="${safe(o.id)}">
                    View
                </button>
            </td>
        </tr>
    `).join('') || empty(6);
}

async function updateOrder(id, field, value) {
  const order = data.orders.find(o => o.id === id);
  if (!order || !auth.currentUser) return;
  const orderRef = doc(db, "orders", order.docId);
  try {
    if (field === "status") {
      const key = Object.keys(orderStatuses).find(k => orderStatuses[k] === value);
      if (!key) return;
      const batch = writeBatch(db);
      batch.update(orderRef, { status: key });
      batch.set(doc(db, "orderTracking", order.docId), { status: key });
      await batch.commit();
    } else if (field === "payment" && ["Unverified", "Verified"].includes(value)) {
      await updateDoc(orderRef, { payment: value });
    } else {
      return;
    }
    notify("Order updated in Firebase.");
  } catch (error) {
    console.error(error);
    notify("Could not update order. Check your connection and permissions.");
    renderOrders();
  }
}

function viewOrder(id) {
  const o = data.orders.find(o => o.id === id);
  if (!o) return;
  $('detail-content').innerHTML = `
        <h2>Order ${safe(o.id)}</h2>
        <p><b>Customer:</b> ${safe(o.customer)}</p>
        <p><b>Contact:</b> ${safe(o.contact)}</p>
        <p><b>Address:</b> ${safe(o.address)}</p>
        <p><b>Product:</b> ${safe(o.product)}</p>
        <p><b>Total:</b> ${safe(o.total)}</p>
        <p><b>Payment reference:</b> ${safe(o.reference)}</p>
        <p><b>Schedule:</b> ${safe(o.schedule)}</p>
        <p><b>Special request:</b> ${safe(o.request)}</p>
        <p>${status(o.status)} ${status(o.payment)}</p>
    `;
  $('details').showModal();
}

$('order-list').addEventListener('change', async event => {
  const field = event.target;
  if (!field.dataset.orderId) return;
  field.disabled = true;
  await updateOrder(field.dataset.orderId, field.dataset.field, field.value);
  field.disabled = false;
});

$('order-list').addEventListener('click', event => {
  const button = event.target.closest('[data-view-order]');
  if (button) viewOrder(button.dataset.viewOrder);
});

$('order-search').addEventListener('input', renderOrders);
$('order-filter').addEventListener('change', renderOrders);

function renderReviews() {
  const filter = $('review-filter').value;
  $('review-list').innerHTML = data.reviews
    .filter(r => filter === 'All' || r.status === filter)
    .map(r => `
            <article class="record">

                <div class="record-head">
                    <strong>${safe(r.customer)}</strong>
                    ${status(r.status)}
                </div>

                <p class="stars" aria-label="${r.stars} out of 5 stars">
                    ${'★'.repeat(r.stars)}${'☆'.repeat(5-r.stars)}
                </p>

                <p>${safe(r.message)}</p>

                <div class="record-actions">
                    <button class="action"
                        data-review-id="${safe(r.id)}" data-review-status="Approved">
                        Approve
                    </button>

                    <button class="action secondary"
                        data-review-id="${safe(r.id)}" data-review-status="Rejected">
                        Reject
                    </button>
                </div>

            </article>
        `).join('') || '<p class="empty">No matching reviews.</p>';
}

async function updateReview(id, value) {
  if (!auth.currentUser || !['Approved', 'Rejected'].includes(value)) return;
  try {
    await updateDoc(doc(db, 'reviews', id), {
      approved: value === 'Approved',
      status: value
    });
    notify('Review status updated in Firebase.');
  } catch (error) {
    console.error(error);
    notify('Could not update review.');
  }
}

$('review-list').addEventListener('click', async event => {
  const button = event.target.closest('[data-review-id]');
  if (!button) return;
  button.disabled = true;
  await updateReview(button.dataset.reviewId, button.dataset.reviewStatus);
  button.disabled = false;
});

$('review-filter').addEventListener('change', renderReviews);

function renderInquiries() {
  const filter = $('inquiry-filter').value;
  $('inquiry-list').innerHTML = data.inquiries
    .filter(i => filter === 'All' || i.status === filter)
    .map(i => `
            <article class="record">

                <div class="record-head">
                    <strong>${safe(i.customer)}</strong>
                    ${status(i.status)}
                </div>

                <p class="muted">${safe(i.email)}</p>
                <p>${safe(i.message)}</p>

                ${i.reply ? `<p class="muted"><b>Saved draft:</b> ${safe(i.reply)}</p>` : ''}

                <div class="record-actions">
                    <button class="action"
                        data-reply-id="${safe(i.id)}">
                        Write reply
                    </button>

                    <button class="action secondary"
                        data-resolve-id="${safe(i.id)}">
                        ${i.status === 'Open' ? 'Mark resolved' : 'Reopen'}
                    </button>
                </div>

            </article>
        `).join('') || '<p class="empty">No matching inquiries.</p>';
}

function replyInquiry(id) {
  const i = data.inquiries.find(i => i.id === id);
  if (!i) return;
  $('detail-content').innerHTML = `
        <h2>Reply to inquiry</h2>

        <p><b>To:</b> ${safe(i.email)}</p>

        <p><b>Customer inquiry:</b></p>
        <p>${safe(i.message)}</p>

        <label for="reply-subject">Subject</label>
        <input type="text" id="reply-subject"
            value="Re: Your inquiry - Soleil Fleur">

        <label for="reply">Your reply</label>

        <textarea id="reply"
            placeholder="Write your response here...">${safe(i.reply || '')}</textarea>

        <p id="reply-error"></p>

        <div class="record-actions">

            <button type="button" class="action" id="send-reply">
                Send Reply
            </button>

            <button type="button" class="action secondary"
                data-save-reply="${safe(id)}">
                Save Draft
            </button>

        </div>
    `;
  $('send-reply').addEventListener('click', () => {
    const subject = $('reply-subject').value.trim();
    const reply = $('reply').value.trim();
    const email = i.email.trim();
    $('reply-error').textContent = '';
    if (subject === '' || reply === '') {
      $('reply-error').textContent =
        'Please complete the required fields.';
      return;
    }
    if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(email)) {
      $('reply-error').textContent =
        'The customer email address is invalid.';
      return;
    }
    const emailLink =
      'mailto:' + encodeURIComponent(email) +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(reply);
    window.location.href = emailLink;
  });
  $('details').showModal();
}

async function saveReply(id) {
  if (!auth.currentUser) return;
  try {
    await updateDoc(doc(db, 'contacts', id), {
      reply: $('reply').value.trim()
    });
    if ($('details').open) $('details').close();
    notify('Reply draft saved. No email was sent.');
  } catch (error) {
    console.error(error);
    notify('Could not save reply draft.');
  }
}

async function updateInquiry(id) {
  const i = data.inquiries.find(i => i.id === id);
  if (!i || !auth.currentUser) return;
  try {
    await updateDoc(doc(db, 'contacts', id), {
      status: i.status === 'Open' ? 'Resolved' : 'Open'
    });
    notify('Inquiry updated in Firebase.');
  } catch (error) {
    console.error(error);
    notify('Could not update inquiry.');
  }
}

$('inquiry-list').addEventListener('click', async event => {
  const reply = event.target.closest('[data-reply-id]');
  if (reply) replyInquiry(reply.dataset.replyId);
  const resolve = event.target.closest('[data-resolve-id]');
  if (resolve) {
    resolve.disabled = true;
    await updateInquiry(resolve.dataset.resolveId);
    resolve.disabled = false;
  }
});

$('detail-content').addEventListener('click', async event => {
  const button = event.target.closest('[data-save-reply]');
  if (!button) return;
  button.disabled = true;
  await saveReply(button.dataset.saveReply);
  button.disabled = false;
});

$('inquiry-filter').addEventListener('change', renderInquiries);

function renderProducts() {
  const query = $('product-search').value.toLowerCase();
  const category = $('product-category').value;
  const filter = $('product-filter').value;
  const count = data.products.filter(p => p.available).length;
  stats('product-stats', [
    ['Total products', data.products.length],
    ['Available', count],
    ['Out of stock', data.products.length - count]
  ]);
  const products = data.products.filter(p =>
    `${p.name} ${p.type}`.toLowerCase().includes(query) &&
    (category === 'All' || p.category === category) &&
    (filter === 'All' || p.available === (filter === 'Available'))
  );
  const flowers = products.filter(p => p.category === 'Flowers');
  const cafe = products.filter(p => p.category === 'Café');
  function renderRows(items) {
    return items.map(p => `
            <tr>
                <td>
                    <strong>${safe(p.name)}</strong>
                </td>

                <td>${safe(p.type)}</td>

                <td>${safe(p.price)}</td>

                <td>
                    ${status(p.available ? 'Available' : 'Out of stock')}
                </td>

                <td>
                    <label class="switch">

                        <input type="checkbox"
                            aria-label="Availability of ${safe(p.name)}"
                            ${p.available ? 'checked' : ''}
                            onchange="updateProduct(${p.id}, this.checked)">

                        <span>${p.available ? 'On' : 'Off'}</span>

                    </label>
                </td>
            </tr>
        `).join('') || empty(5);
  }
  $('flower-list').innerHTML = renderRows(flowers);
  $('cafe-list').innerHTML = renderRows(cafe);
  $('flower-group').hidden = category === 'Café';
  $('cafe-group').hidden = category === 'Flowers';
}

async function updateProduct(id, value) {
  const p = data.products.find(p => p.id === id);
  if (!p) return;
  const productId = p.name.toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  try {
    await setDoc(doc(db, "products", productId), {
      name: p.name,
      category: p.category,
      price: Number(p.price.replace("₱", "")),
      available: value
    }, { merge: true });
    notify(
      p.name + (value
        ? " is now available."
        : " is now out of stock.")
    );
  } catch (error) {
    console.error(error);
    notify("Unable to update product availability.");
  } finally {
    renderProducts();
  }
}

$('product-search').addEventListener('input', renderProducts);
$('product-category').addEventListener('change', renderProducts);
$('product-filter').addEventListener('change', renderProducts);

function stopMessages() {
  if (unsubscribeReviews) unsubscribeReviews();
  if (unsubscribeInquiries) unsubscribeInquiries();
  unsubscribeReviews = null;
  unsubscribeInquiries = null;
  data.reviews = [];
  data.inquiries = [];
  renderReviews();
  renderInquiries();
}

function listenToMessages() {
  stopMessages();
  unsubscribeReviews = onSnapshot(collection(db, 'reviews'), { includeMetadataChanges: true }, snapshot => {
    if (snapshot.metadata.fromCache) return;
    data.reviews = snapshot.docs.map(record => {
      const r = record.data();
      return {
        id: record.id,
        customer: r.name || 'Anonymous',
        message: r.review || '',
        stars: Math.max(0, Math.min(5, Math.trunc(Number(r.rating) || 0))),
        status: r.approved === true ? 'Approved' : r.status === 'Rejected' ? 'Rejected' : 'Pending',
        created: r.createdAt?.seconds || 0
      };
    }).sort((a, b) => b.created - a.created);
    renderReviews();
  }, error => {
    console.error(error);
    data.reviews = [];
    renderReviews();
    notify('Cannot load reviews.');
  });
  unsubscribeInquiries = onSnapshot(collection(db, 'contacts'), { includeMetadataChanges: true }, snapshot => {
    if (snapshot.metadata.fromCache) return;
    data.inquiries = snapshot.docs.map(record => {
      const i = record.data();
      return {
        id: record.id,
        customer: i.name || '—',
        email: i.email || '',
        message: i.message || '',
        reply: i.reply || '',
        status: i.status === 'Resolved' ? 'Resolved' : 'Open',
        created: i.createdAt?.seconds || 0
      };
    }).sort((a, b) => b.created - a.created);
    renderInquiries();
  }, error => {
    console.error(error);
    data.inquiries = [];
    renderInquiries();
    notify('Cannot load inquiries.');
  });
}

const adminLogin = $('admin-login');
const loginMessage = $('login-message');
const logoutButton = $('admin-logout');
const adminNav = document.querySelector('.sidebar nav');
const adminMenuToggle = document.getElementById("admin-menu-toggle");
const adminSidebar = document.querySelector(".sidebar");

function closeAdminMenu() {
  adminSidebar.classList.remove("menu-open");
  adminMenuToggle.textContent = "☰";
  adminMenuToggle.setAttribute("aria-expanded", "false");
  adminMenuToggle.setAttribute("aria-label", "Open navigation");
}

adminMenuToggle.addEventListener("click", () => {
  const open = adminSidebar.classList.toggle("menu-open");
  adminMenuToggle.textContent = open ? "×" : "☰";
  adminMenuToggle.setAttribute("aria-expanded", String(open));
  adminMenuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});

adminNav.querySelectorAll(".nav").forEach(button => {
  button.addEventListener("click", closeAdminMenu);
});

document.addEventListener("click", event => {
  if (!adminNav.contains(event.target) && !adminMenuToggle.contains(event.target)) {
    closeAdminMenu();
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeAdminMenu();
});
const adminNotice = document.querySelector('.notice');

function hideAdminPages() {
  stopMessages();
  adminNav.hidden = true;
  adminNotice.hidden = true;
  document.querySelectorAll('.page').forEach(page => page.hidden = true);
  if ($('details').open) $('details').close();
  $('detail-content').textContent = '';
  $('feedback').hidden = true;
  data.orders = [];
  renderOrders();
}

function showAdminPages() {
  adminLogin.hidden = true;
  adminNav.hidden = false;
  adminNotice.hidden = false;
  document.querySelector('[data-page="orders"]').click();
}

adminLogin.addEventListener('submit', async event => {
  event.preventDefault();
  loginMessage.textContent = 'Signing in...';
  const button = adminLogin.querySelector('button[type="submit"]');
  button.disabled = true;
  try {
    await signInWithEmailAndPassword(auth, $('admin-email').value.trim(), $('admin-password').value);
    $('admin-password').value = '';
  } catch (error) {
    console.error(error);
    loginMessage.textContent = 'Unable to sign in. Check your email and password.';
  } finally {
    button.disabled = false;
  }
});

logoutButton.addEventListener('click', async () => {
  try { await signOut(auth); }
  catch (error) { console.error(error); notify('Unable to sign out.'); }
});

onAuthStateChanged(auth, user => {
  if (unsubscribeOrders) unsubscribeOrders();
  unsubscribeOrders = null;
  hideAdminPages();
  adminLogin.hidden = false;
  logoutButton.hidden = !user;
  loginMessage.textContent = user ? 'Checking admin permissions...' : '';
  if (!user) return;
  let firstLoad = true;
  unsubscribeOrders = onSnapshot(collection(db, 'orders'), { includeMetadataChanges: true }, snapshot => {
    if (firstLoad && snapshot.metadata.fromCache) return;
    data.orders = snapshot.docs.map(record => {
      const o = record.data();
      return {
        docId: record.id,
        id: 'SF-' + record.id,
        customer: o.name || '—',
        product: [o.bouquet, o.coffee].filter(Boolean).join(' / ') || '—',
        total: '₱' + (o.total ?? 0),
        payment: o.payment === 'Verified' ? 'Verified' : 'Unverified',
        status: orderStatuses[o.status] || 'Unknown',
        reference: o.reference || '—',
        contact: o.contact || '—',
        address: o.address || '—',
        schedule: o.when || '—',
        request: o.gift || '—',
        created: o.createdAt?.seconds || 0
      };
    }).sort((a, b) => b.created - a.created);
    renderOrders();
    if (firstLoad) {
      showAdminPages();
      listenToMessages();
      loginMessage.textContent = '';
      firstLoad = false;
    }
  }, error => {
    console.error(error);
    hideAdminPages();
    adminLogin.hidden = false;
    loginMessage.textContent = 'Cannot access orders. Check your admin account, connection and Firestore rules.';
  });
});

Object.assign(window, { updateProduct });

renderOrders();
renderReviews();
renderInquiries();
renderProducts();

onSnapshot(collection(db, "products"), snapshot => {
  const products = {};
  snapshot.forEach(record => {
    products[record.id] = record.data();
  });
  data.products = defaults.products.map(p => {
    const productId = p.name.toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    return {
      ...p,
      available: products[productId]?.available !== false
    };
  });
  renderProducts();
}, error => {
  console.error(error);
  notify("Unable to load product availability.");
});
