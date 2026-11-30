
// ---------- PRODUCT CATALOG ----------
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

// ---------- DEFAULT DATA ----------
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

function save(message) {
    try {
        localStorage.setItem('soleil-admin-demo-v1', JSON.stringify(data));
    }
    catch {
        message += ' Browser storage unavailable; changes are temporary.';
    }

    $('feedback').textContent = message;
    $('feedback').hidden = false;

    clearTimeout(feedbackTimer);

    feedbackTimer = setTimeout(() => $('feedback').hidden = true, 2500);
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

// ---------- NAVIGATION ----------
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

// ---------- ORDERS ----------
function renderOrders() {
    const query = $('order-search').value.toLowerCase();
    const filter = $('order-filter').value;

    stats('order-stats', [
        ['Total orders', data.orders.length],
        ...['Pending','Confirmed','Completed'].map(s => [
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
                    onchange="updateOrder('${safe(o.id)}','payment',this.value)">
                    ${options(['Unverified','Verified'],o.payment)}
                </select>
            </td>

            <td>
                <select aria-label="Order status for ${safe(o.id)}"
                    onchange="updateOrder('${safe(o.id)}','status',this.value)">
                    ${options(['Pending','Confirmed','Completed','Cancelled'],o.status)}
                </select>
            </td>

            <td>
                <button class="action secondary"
                    onclick="viewOrder('${safe(o.id)}')">
                    View
                </button>
            </td>
        </tr>
    `).join('') || empty(6);
}

function updateOrder(id, field, value) {
    data.orders.find(o => o.id === id)[field] = value;

    save('Order updated.');
    renderOrders();
}

function viewOrder(id) {
    const o = data.orders.find(o => o.id === id);

    $('detail-content').innerHTML = `
        <h2>Order ${safe(o.id)}</h2>
        <p><b>Customer:</b> ${safe(o.customer)}</p>
        <p><b>Product:</b> ${safe(o.product)}</p>
        <p><b>Total:</b> ${safe(o.total)}</p>
        <p><b>Payment reference:</b> ${safe(o.reference)}</p>
        <p><b>Schedule:</b> ${safe(o.schedule)}</p>
        <p><b>Special request:</b> ${safe(o.request)}</p>
        <p>${status(o.status)} ${status(o.payment)}</p>
    `;

    $('details').showModal();
}

// ---------- REVIEWS ----------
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
                        onclick="updateReview(${r.id},'Approved')">
                        Approve
                    </button>

                    <button class="action secondary"
                        onclick="updateReview(${r.id},'Rejected')">
                        Reject
                    </button>
                </div>

            </article>
        `).join('') || '<p class="empty">No matching reviews.</p>';
}

function updateReview(id, value) {
    data.reviews.find(r => r.id === id).status = value;

    save('Review status updated.');
    renderReviews();
}

// ---------- INQUIRIES ----------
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
                        onclick="replyInquiry(${i.id})">
                        Write reply
                    </button>

                    <button class="action secondary"
                        onclick="updateInquiry(${i.id})">
                        ${i.status === 'Open' ? 'Mark resolved' : 'Reopen'}
                    </button>
                </div>

            </article>
        `).join('') || '<p class="empty">No matching inquiries.</p>';
}

function replyInquiry(id) {
    const i = data.inquiries.find(i => i.id === id);

    $('detail-content').innerHTML = `
        <h2>Reply to inquiry</h2>

        <p>${safe(i.message)}</p>

        <label for="reply">Reply draft (not sent)</label>

        <textarea id="reply">${safe(i.reply)}</textarea>

        <button class="action" onclick="saveReply(${id})">
            Save draft
        </button>
    `;

    $('details').showModal();
}

function saveReply(id) {
    data.inquiries.find(i => i.id === id).reply = $('reply').value.trim();

    $('details').close();

    save('Reply draft saved. No email was sent.');
    renderInquiries();
}

function updateInquiry(id) {
    const i = data.inquiries.find(i => i.id === id);

    i.status = i.status === 'Open' ? 'Resolved' : 'Open';

    save('Inquiry updated.');
    renderInquiries();
}

// ---------- PRODUCT AVAILABILITY ----------
function renderProducts() {
    const query = $('product-search').value.toLowerCase();
    const category = $('product-category').value;
    const filter = $('product-filter').value;

    const count = data.products.filter(p => p.available).length;

    stats('product-stats', [
        ['Total products', data.products.length],
        ['Available', count],
        ['Out of stock', data.products.length-count]
    ]);

    const products = data.products.filter(p =>
        `${p.name} ${p.type}`.toLowerCase().includes(query) &&
        (category === 'All' || p.category === category) &&
        (filter === 'All' || p.available === (filter === 'Available'))
    );

    $('product-list').innerHTML = products.map(p => `
        <tr>
            <td>
                <strong>${safe(p.name)}</strong>
            </td>

            <td>
                ${safe(p.category)}<br>
                <span class="muted">${safe(p.type)}</span>
            </td>

            <td>${safe(p.price)}</td>

            <td>
                ${status(p.available ? 'Available' : 'Out of stock')}
            </td>

            <td>
                <label class="switch">
                    <input type="checkbox"
                        aria-label="Availability of ${safe(p.name)}"
                        ${p.available ? 'checked' : ''}
                        onchange="updateProduct(${p.id},this.checked)">

                    <span>${p.available ? 'On' : 'Off'}</span>
                </label>
            </td>
        </tr>
    `).join('') || empty(5);
}

function updateProduct(id, value) {
    const p = data.products.find(p => p.id === id);

    p.available = value;

    save(`${p.name} marked ${value ? 'available' : 'out of stock'}.`);

    renderProducts();

    // Backend integration: save this status by product ID to the server.
}

// ---------- SEARCH AND FILTERING ----------
$('order-search').addEventListener('input', renderOrders);
$('order-filter').addEventListener('change', renderOrders);

$('review-filter').addEventListener('change', renderReviews);

$('inquiry-filter').addEventListener('change', renderInquiries);

$('product-search').addEventListener('input', renderProducts);
$('product-category').addEventListener('change', renderProducts);
$('product-filter').addEventListener('change', renderProducts);

// ---------- INITIAL DISPLAY ----------
renderOrders();
renderReviews();
renderInquiries();
renderProducts();
