// ---------- FIREBASE IMPORTS ----------
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js";
import {
  getFirestore,
  collection,
  addDoc,
  query,
  where,
  serverTimestamp,
  doc,
  getDoc,
  writeBatch,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// ---------- FIREBASE CONFIGURATION ----------
const firebaseConfig = {
  apiKey: "AIzaSyCwXEDL4fKMdfp_H0aX8Zf_3SE5cuv6wkw",
  authDomain: "soleil-web.firebaseapp.com",
  projectId: "soleil-web",
  storageBucket: "soleil-web.firebasestorage.app",
  messagingSenderId: "167541730469",
  appId: "1:167541730469:web:1d0916143b48ef0178f14c",
  measurementId: "G-D6R07RJ54Q"
};

// Initialize Firebase, Analytics and Firestore.
const app = initializeApp(firebaseConfig);
getAnalytics(app);
const db = getFirestore(app);

// ---------- HTML ELEMENTS ----------
// Order form, product selection and quantity summaries.
const orderForm = document.getElementById("order-form");
const nameInput = document.getElementById("order-name");
const contactInput = document.getElementById("order-contact");
const addressInput = document.getElementById("order-address");
const orderMethod = document.getElementById("order-method");
const deliveryAddressBox = document.getElementById("delivery-address-box");
const productList = document.getElementById("order-products");
const flowerList = document.getElementById("order-flowers");
const coffeeList = document.getElementById("order-drinks");
const addFlowerButton = document.getElementById("add-flower");
const addCoffeeButton = document.getElementById("add-coffee");
const bouquetSummary = document.getElementById("bouquet-quantity-summary");
const coffeeSummary = document.getElementById("coffee-quantity-summary");
const dateInput = document.getElementById("order-date");
const giftInput = document.getElementById("order-gift");
const totalText = document.getElementById("order-total");
const messageText = document.getElementById("order-message");
const submitButton = orderForm.querySelector('button[type="submit"]');

// Customer review form.
const reviewForm = document.getElementById("review-form");
const reviewFormNameInput = document.getElementById("review-name");
const reviewDescription = document.getElementById("review-description");
const reviewSubmitButton = reviewForm.querySelector("button");

// Customer inquiry form.
const contactForm = document.querySelector(".contact-form");
const contactFormNameInput = document.getElementById("contact-name");
const contactFormEmail = document.getElementById("contact-email");
const contactFormMessage = document.getElementById("contact-message");
const contactFormButton = contactForm.querySelector("button");

// Order tracking form.
const trackingForm = document.getElementById("tracking-form");
const trackingInput = document.getElementById("tracking-id");
const trackingResult = document.getElementById("tracking-result");

// Public review display.
const reviewList = document.getElementById("review-list");
const reviewCount = document.getElementById("review-count");

// ---------- PRODUCT STATE AND ORDER LIMITS ----------
let availabilityReady = false;
let productAvailability = {};
let orderProducts = [];
let rowNumber = 0;
const maxEntries = 5;
const maxBouquets = 10;
const maxDrinks = 50;

// ---------- SHARED NOTIFICATIONS ----------
// Display a temporary success or error message.
function showToast(title, message, success = true) {
  document.querySelector(".toast")?.remove();
  const toast = document.createElement("div");
  toast.className = success ? "toast" : "toast failed";
  toast.setAttribute("role", "status");
  const heading = document.createElement("strong");
  heading.textContent = title;
  const description = document.createElement("p");
  description.textContent = message;
  toast.append(heading, description);
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 5000);
}

// ---------- SHARED FORM VALIDATION ----------
// Highlight invalid fields and display their error messages.
function displayError(field, message) {
  field.classList.add("invalid-field");
  const error = document.createElement("p");
  error.className = "field-error";
  error.textContent = message;
  field.insertAdjacentElement("afterend", error);
}

// Check required fields, input formats and form-specific conditions.
function checkForm(form) {
  let valid = true;
  form.querySelectorAll(".field-error").forEach(error => error.remove());
  form.querySelectorAll(".invalid-field").forEach(field => field.classList.remove("invalid-field"));
  form.querySelectorAll("[required]").forEach(field => {
    if (field.disabled) return;
    if (field.type === "radio") {
      if (field.validity.valueMissing) {
        displayError(field.closest(".star-rating"), "Please select a star rating.");
        valid = false;
      }
    } else if (field.value.trim() === "") {
      displayError(field, "This field is required.");
      valid = false;
    } else if (!field.validity.valid) {
      displayError(field, field.validationMessage);
      valid = false;
    }
  });
  if (form === reviewForm && reviewDescription.value.trim().length > 1000) {
    displayError(reviewDescription, "Maximum of 1000 characters.");
    valid = false;
  }
  // Check the mobile number, selected products and preferred schedule.
  if (form === orderForm) {
    if (contactInput.value.trim() &&
      !/^09\d{9}$/.test(contactInput.value.replace(/[\s-]/g, ""))) {
      displayError(contactInput, "Please enter a valid mobile number.");
      valid = false;
    }
    const productError = validateProducts();
    if (productError) {
      displayError(productList, productError);
      valid = false;
    }
    if (dateInput.value && new Date(dateInput.value) <= new Date()) {
      displayError(dateInput, "Please select a future date and time.");
      valid = false;
    }
  }
  return valid;
}

// ---------- ORDER FORM: PICKUP AND DELIVERY ----------
// Show and require the address only for delivery orders.
function updateOrderMethod() {
  const delivery = orderMethod.value === "delivery";
  deliveryAddressBox.hidden = !delivery;
  addressInput.required = delivery;
  addressInput.disabled = !delivery;
  if (!delivery) addressInput.value = "";
}

// ---------- ORDER FORM: PRODUCT SELECTION ----------
// Populate the dropdown and disable unavailable products.
function fillProductOptions(select) {
  const selected = select.value;
  const category = select.closest(".order-item").dataset.category;
  select.replaceChildren(new Option(category === "Flowers" ? "Choose a bouquet" : "Choose a drink", ""));
  orderProducts.filter(p => p.category === category).forEach(p => {
    const option = new Option(p.name + " - ₱" + p.price, p.id);
    option.disabled = p.available !== true;
    if (option.disabled) option.textContent += " — Out of Stock";
    select.appendChild(option);
  });
  select.value = selected;
  if (select.selectedIndex === -1) select.value = "";
}

// Collect the current product rows.
function getRows() {
  return Array.from(productList.querySelectorAll(".order-item"));
}

// Find the catalog product selected in a row.
function getRowProduct(row) {
  return orderProducts.find(p => p.id === row.querySelector(".order-product").value &&
    p.category === row.dataset.category);
}

// Build the order items from valid selections and quantities.
function getOrderItems() {
  return getRows().map(row => {
    const p = getRowProduct(row);
    const quantity = Number(row.querySelector(".order-quantity").value);
    if (!p || !Number.isInteger(quantity) || quantity < 1 || quantity > maxDrinks) return null;
    return { productId: p.id, name: p.name, category: p.category, unitPrice: p.price, quantity };
  }).filter(Boolean);
}

// Count the total quantity in one product category.
function countCategory(items, category) {
  return items.filter(item => item.category === category)
    .reduce((sum, item) => sum + item.quantity, 0);
}

// Check availability, entry limits and category quantity limits.
function validateProducts() {
  const rows = getRows();
  const items = getOrderItems();
  if (!availabilityReady) return "Product availability could not be verified. Please try again.";
  if (rows.length < 1 || rows.length > maxEntries || items.length !== rows.length) {
    return "Please select valid products and quantities for every entry.";
  }
  if (rows.some(row => getRowProduct(row)?.available !== true)) return "Please remove unavailable products.";
  if (countCategory(items, "Flowers") > maxBouquets) return `Maximum of ${maxBouquets} bouquets per order.`;
  if (countCategory(items, "Café") > maxDrinks) return `Maximum of ${maxDrinks} café drinks per order.`;
  return "";
}

// ---------- ORDER FORM: PRICES AND TOTALS ----------
// Format each item for the order summary.
function formatOrderItem(item) {
  return item.quantity + " × " + item.name + " — ₱" + (item.unitPrice * item.quantity).toLocaleString("en-PH");
}

// Calculate subtotals and the total, update summaries and enforce add-button limits.
function updateTotal() {
  getRows().forEach(row => {
    const p = getRowProduct(row);
    const quantity = row.querySelector(".order-quantity");
    const n = Number(quantity.value);
    row.querySelector(".item-subtotal").textContent = "Subtotal: ₱" +
      (p && Number.isInteger(n) && n > 0 && n <= maxDrinks ? (p.price * n).toLocaleString("en-PH") : "0");
  });
  const items = getOrderItems();
  const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  totalText.textContent = "Total: ₱" + total.toLocaleString("en-PH");
  const bouquets = countCategory(items, "Flowers");
  const drinks = countCategory(items, "Café");
  bouquetSummary.textContent = `${bouquets} / ${maxBouquets} bouquets` + (bouquets > maxBouquets ? " — Reduce quantities." : "");
  coffeeSummary.textContent = `${drinks} / ${maxDrinks} drinks` + (drinks > maxDrinks ? " — Reduce quantities." : "");
  document.getElementById("selected-bouquet").textContent = items.filter(item => item.category === "Flowers").map(formatOrderItem).join("\n") || "No bouquets selected.";
  document.getElementById("selected-coffee").textContent = items.filter(item => item.category === "Café").map(formatOrderItem).join("\n") || "No drinks selected.";
  const limitReached = getRows().length >= maxEntries;
  addFlowerButton.disabled = limitReached || bouquets >= maxBouquets;
  addCoffeeButton.disabled = limitReached || drinks >= maxDrinks;
  return total;
}

// ---------- ORDER FORM: DYNAMIC PRODUCT ROWS ----------
// Add a bouquet or drink selector with quantity and remove controls.
function addProductRow(category) {
  const maximum = category === "Flowers" ? maxBouquets : maxDrinks;
  if (getRows().length >= maxEntries || countCategory(getOrderItems(), category) >= maximum) return;
  const id = ++rowNumber;
  const row = document.createElement("div");
  row.className = "order-item";
  row.dataset.category = category;
  row.innerHTML = `
    <div class="product-field">
      <label for="product-${id}">${category === "Flowers" ? "Bouquet" : "Drink"}</label>
      <select id="product-${id}" class="order-product" required></select>
    </div>
    <div>
      <label for="quantity-${id}">Quantity</label>
      <input id="quantity-${id}" type="number" class="order-quantity" min="1" max="${maximum}" step="1" value="1" required>
    </div>
    <button type="button" class="remove-order-item">Remove</button>
    <p class="item-subtotal">Subtotal: ₱0</p>
  `;
  (category === "Flowers" ? flowerList : coffeeList).appendChild(row);
  fillProductOptions(row.querySelector(".order-product"));
  row.querySelector(".remove-order-item").addEventListener("click", () => {
    row.remove();
    updateTotal();
    if (orderForm.querySelector(".field-error")) checkForm(orderForm);
  });
  updateTotal();
}

// ---------- FLOWER AND CAFE PRODUCT AVAILABILITY ----------
// Convert a product name into its Firestore document ID format.
function availabilityId(name) {
  return name.toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Update catalog stock labels and order dropdowns.
function updateAvailability() {
  document.querySelectorAll("#flowers .card, #cafe .card").forEach(card => {
    const name = card.querySelector("h3").textContent.trim();
    const id = availabilityId(name);
    const available = productAvailability[id] === true;
    let label = card.querySelector(".availability");
    if (!label) {
      label = document.createElement("span");
      label.className = "availability";
      card.appendChild(label);
    }
    label.textContent = available ? "Available" : "Out of Stock";
    card.classList.toggle("out-of-stock", !available);
  });
  getRows().forEach(row => fillProductOptions(row.querySelector(".order-product")));
  updateTotal();
}

// ---------- ORDER FORM EVENT LISTENERS ----------
orderMethod.addEventListener("change", updateOrderMethod);
updateOrderMethod();
addFlowerButton.addEventListener("click", () => addProductRow("Flowers"));
addCoffeeButton.addEventListener("click", () => addProductRow("Café"));
productList.addEventListener("change", updateTotal);
productList.addEventListener("input", updateTotal);
updateTotal();

// Listen for real-time catalog updates from Firestore.
onSnapshot(collection(db, "products"), { includeMetadataChanges: true }, snapshot => {
  productAvailability = {};
  orderProducts = snapshot.docs.map(record => ({ ...record.data(), id: record.id }))
    .filter(p => typeof p.name === "string" && /^[a-z0-9-]+$/.test(p.id) &&
      Number.isSafeInteger(p.price) && p.price > 0 && ["Flowers", "Café"].includes(p.category))
    .sort((a, b) => a.name.localeCompare(b.name));
  orderProducts.forEach(p => productAvailability[p.id] = p.available);
  availabilityReady = !snapshot.metadata.fromCache;
  updateAvailability();
}, error => {
  availabilityReady = false;
  console.error(error);
  showToast("Unable to load products", "Please refresh the page and try again.", false);
});

// ---------- REQUIRED FIELDS AND LIVE VALIDATION ----------
reviewDescription.required = true;
document.getElementById("s5").required = true;
dateInput.required = true;
const paymentReferenceField = document.getElementById("order-reference");
if (paymentReferenceField) paymentReferenceField.required = true;

// Validate before submission and refresh existing errors as the user types.
[orderForm, reviewForm, contactForm].forEach(form => {
  form.noValidate = true;
  form.addEventListener("submit", function (event) {
    if (!checkForm(form)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
  function updateErrors() {
    if (form.querySelector(".field-error")) {
      checkForm(form);
    }
  }
  form.addEventListener("input", updateErrors);
  form.addEventListener("change", updateErrors);
});

// ---------- ORDER SUBMISSION VALIDATION ----------
function validateOrder() {
  const errors = [];
  if (nameInput.value.trim() === "") {
    errors.push("Please enter your full name.");
  }
  const phone = contactInput.value.replace(/[\s-]/g, "");
  if (!/^09\d{9}$/.test(phone)) {
    errors.push("Please enter a valid mobile number (e.g. 09xx xxx xxxx).");
  }
  if (!["pickup", "delivery"].includes(orderMethod.value)) {
    errors.push("Please select pickup or delivery.");
  }
  if (orderMethod.value === "delivery" && !addressInput.value.trim()) {
    errors.push("Please enter your delivery address.");
  }
  const productError = validateProducts();
  if (productError) errors.push(productError);
  if (dateInput.value === "") {
    errors.push("Please choose a pickup or delivery date and time.");
  } else if (new Date(dateInput.value) < new Date()) {
    errors.push("The date and time must be in the future.");
  }
  return errors;
}

// ---------- SAVE CUSTOMER ORDERS ----------
orderForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  if (submitButton.disabled) return;
  const errors = validateOrder();
  if (errors.length > 0) {
    messageText.className = "form-failed";
    messageText.textContent = errors.join(" ");
    return;
  }
  const referenceInput = document.getElementById("order-reference");
  if (!referenceInput) {
    console.error("Missing input: order-reference");
    showToast("Unable to place order", "The payment reference field is missing.", false);
    return;
  }
  if (!referenceInput.value.trim()) {
    showToast("Unable to place order", "Please enter your payment reference number.", false);
    return;
  }
  // Prepare the order record for Firestore.
  const order = {
    name: nameInput.value.trim(),
    contact: contactInput.value.trim(),
    address: orderMethod.value === "pickup" ? "Pick-up at Soleil Fleur" : "Delivery: " + addressInput.value.trim(),
    items: getOrderItems(),
    when: dateInput.value,
    gift: giftInput.value.trim(),
    reference: referenceInput.value.trim(),
    total: updateTotal(),
    status: "new",
    createdAt: serverTimestamp()
  };
  submitButton.disabled = true;
  messageText.textContent = "Sending your order...";
  try {
    const docRef = doc(collection(db, "orders"));
    const orderId = "SF-" + docRef.id;
    // Save the private order and its public tracking status in one batch.
    const batch = writeBatch(db);
    batch.set(docRef, order);
    batch.set(doc(db, "orderTracking", docRef.id), { status: "new" });
    await batch.commit();
    messageText.className = "form-success";
    messageText.textContent = "Order submitted successfully! Your Order ID is: " +
      orderId + ". Please save this ID to track your order.";
    try {
      // Clear the form and show the order confirmation.
      orderForm.reset();
      updateOrderMethod();
      flowerList.replaceChildren();
      coffeeList.replaceChildren();
      updateTotal();
      showOrderConfirmation(orderId, order);
    } catch (popupError) {
      console.error("Order saved, but confirmation failed:", popupError);
      showToast("Order submitted successfully!", "Your Order ID is: " + orderId);
    }
  } catch (error) {
    messageText.className = "form-failed";
    console.error("Could not save order:", error);
    messageText.textContent = "We couldn't send your order. Please check your connection or message us on Facebook Messenger.";
  } finally {
    submitButton.disabled = false;
  }
});

// ---------- ORDER CONFIRMATION POPUP ----------
// Display the order ID, selected products, total and schedule.
function showOrderConfirmation(orderId, order) {
  document.getElementById("confirmation-id").textContent = orderId;
  document.getElementById("confirmation-name").textContent = order.name;
  document.getElementById("confirmation-product").textContent = ["Flowers", "Café"].map(category => {
    const items = order.items.filter(item => item.category === category);
    return items.length ? (category === "Flowers" ? "Flower bouquets" : "Café drinks") + ":\n" + items.map(formatOrderItem).join("\n") : "";
  }).filter(Boolean).join("\n\n");
  document.getElementById("confirmation-total").textContent = "₱" + order.total;
  document.getElementById("confirmation-date").textContent = new Date(order.when).toLocaleString("en-PH", {
    dateStyle: "long",
    timeStyle: "short"
  });
  const confirmation = document.getElementById("order-confirmation");
  const copyButton = document.getElementById("copy-order-id");
  copyButton.textContent = "Copy Order ID";
  // Copy the order ID to the clipboard.
  copyButton.onclick = async function () {
    try {
      await navigator.clipboard.writeText(orderId);
      copyButton.textContent = "Copied!";
    } catch (error) {
      showToast("Unable to copy", "Please copy your Order ID manually.", false);
    }
  };
  // Pre-fill the tracking form when the customer selects Track My Order.
  document.getElementById("confirmation-track").onclick = function () {
    document.getElementById("tracking-id").value = orderId;
    confirmation.close();
  };
  confirmation.showModal();
}

// ---------- ORDER TRACKING ----------
// Convert stored status values to customer-friendly labels.
const statusLabels = {
  new: "Pending",
  confirmed: "Confirmed",
  preparing: "Preparing",
  ready: "Ready for Pickup",
  delivering: "Out for Delivery",
  completed: "Completed",
  cancelled: "Cancelled"
};

// Look up the order status using the unique Order ID.
trackingForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  const orderId = trackingInput.value.trim();
  if (!/^SF-[A-Za-z0-9]{20}$/.test(orderId)) {
    trackingResult.textContent = "Please enter a valid Order ID.";
    return;
  }
  trackingResult.textContent = "Searching for your order...";
  try {
    const documentId = orderId.slice(3);
    const orderRef = doc(db, "orderTracking", documentId);
    const orderSnap = await getDoc(orderRef);
    if (!orderSnap.exists()) {
      trackingResult.textContent = "Order not found. Please check your Order ID.";
      return;
    }
    const order = orderSnap.data();
    trackingResult.textContent = "";
    const heading = document.createElement("h3");
    heading.textContent = "Order found!";
    const id = document.createElement("p");
    id.textContent = "Order ID: " + orderId;
    const status = document.createElement("p");
    status.textContent = "Order Status: " +
      (statusLabels[order.status] || "Status unavailable");
    trackingResult.append(heading, id, status);
  } catch (error) {
    trackingResult.textContent = "Unable to track your order. Please try again.";
    console.error(error);
  }
});

// ---------- CUSTOMER REVIEWS ----------
// Read the selected star rating.
function getRating() {
  const checked = reviewForm.querySelector('input[name="rating"]:checked');
  return checked ? Number(checked.id.replace("s", "")) : 0;
}

// Check the rating, review message and character limit.
function validateReview(review) {
  const errors = [];
  if (review.rating === 0) {
    errors.push("Please choose a star rating");
  }
  if (review.review === "") {
    errors.push("Please enter your review");
  }
  if (review.review.length > 1000) {
    errors.push("Your review is too long (1000 characters max)");
  }
  return errors;
}

// Submit the review for administrator approval.
reviewForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  reviewSubmitButton.disabled = true;
  const review = {
    name: reviewFormNameInput.value.trim(),
    review: reviewDescription.value.trim(),
    rating: getRating(),
    approved: false,
    createdAt: serverTimestamp()
  };
  const errors = validateReview(review);
  if (errors.length > 0) {
    console.log(errors);
    reviewSubmitButton.disabled = false;
    return;
  }
  try {
    await addDoc(collection(db, "reviews"), review);
    reviewForm.reset();
    showToast("✓ Review submitted successfully!", "Your review is awaiting approval.");
  } catch (error) {
    console.error(error);
    showToast("Submission failed", "Unable to submit your review. Please try again.", false);
  } finally {
    reviewSubmitButton.disabled = false;
  }
});

// ---------- DISPLAY APPROVED REVIEWS ----------
// Only retrieve and display approved customer reviews.
const approvedReviews = query(collection(db, "reviews"), where("approved", "==", true));

onSnapshot(approvedReviews, snapshot => {
  reviewList.innerHTML = "";
  reviewCount.textContent = snapshot.empty
    ? "No reviews yet."
    : snapshot.size + " customer review(s)";
  snapshot.forEach(record => {
    const review = record.data();
    const card = document.createElement("div");
    card.className = "review";
    const stars = document.createElement("p");
    stars.className = "stars";
    stars.textContent = "★".repeat(review.rating);
    const message = document.createElement("p");
    message.className = "quote";
    message.textContent = review.review;
    const name = document.createElement("p");
    name.className = "who";
    name.textContent = review.name || "Anonymous";
    card.append(stars, message, name);
    reviewList.appendChild(card);
  });
}, error => {
  console.error(error);
  reviewCount.textContent = "Unable to load reviews.";
});

// ---------- CUSTOMER INQUIRIES ----------
// Check the required inquiry fields.
function validateContact() {
  const errors = [];
  if (contactFormNameInput.value.trim() === "") {
    errors.push("Please enter your full name");
  }
  if (contactFormEmail.value.trim() === "") {
    errors.push("Please enter your email");
  }
  if (contactFormMessage.value.trim() === "") {
    errors.push("Please enter your message");
  }
  return errors;
}

// Save the inquiry and display submission feedback.
contactForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  const error = validateContact();
  contactFormButton.disabled = true;
  const contactInfo = {
    name: contactFormNameInput.value.trim(),
    email: contactFormEmail.value.trim(),
    message: contactFormMessage.value.trim(),
    createdAt: serverTimestamp()
  };
  if (error.length > 0) {
    contactFormButton.disabled = false;
    return;
  }
  try {
    await addDoc(collection(db, "contacts"), contactInfo);
    contactForm.reset();
    showToast("✓ Inquiry submitted successfully!", "We'll get back to you soon.");
  } catch (error) {
    console.error(error);
    showToast("Submission failed", "Unable to send your inquiry. Please try again.", false);
  } finally {
    contactFormButton.disabled = false;
  }
});
