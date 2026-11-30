import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js";
import {
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  query, 
  where, 
  limit,
  serverTimestamp, 
  doc, 
  getDoc, 
  writeBatch, 
  onSnapshot
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCwXEDL4fKMdfp_H0aX8Zf_3SE5cuv6wkw",
  authDomain: "soleil-web.firebaseapp.com",
  projectId: "soleil-web",
  storageBucket: "soleil-web.firebasestorage.app",
  messagingSenderId: "167541730469",
  appId: "1:167541730469:web:1d0916143b48ef0178f14c",
  measurementId: "G-D6R07RJ54Q"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);

const orderForm = document.getElementById("order-form");
const nameInput = document.getElementById("order-name");
const contactInput = document.getElementById("order-contact");
const addressInput = document.getElementById("order-address");
const bouquetSelect = document.getElementById("order-bouquet");
const coffeeSelect = document.getElementById("order-coffee");
const dateInput = document.getElementById("order-date");
const giftInput = document.getElementById("order-gift");
const totalText = document.getElementById("order-total");
const messageText = document.getElementById("order-message");
const submitButton = orderForm.querySelector("button");

const reviewForm = document.getElementById("review-form");
const reviewFormNameInput = document.getElementById("review-name");
const reviewDescription = document.getElementById("review-description");
const reviewSubmitButton = reviewForm.querySelector("button");

const contactForm = document.querySelector(".contact-form");
const contactFormNameInput = document.getElementById("contact-name");
const contactFormEmail = document.getElementById("contact-email");
const contactFormMessage = document.getElementById("contact-message");
const contactFormButton = contactForm.querySelector("button");

const trackingForm = document.getElementById("tracking-form");
const trackingInput = document.getElementById("tracking-id");
const trackingResult = document.getElementById("tracking-result");

const reviewList = document.getElementById("review-list");
const reviewCount = document.getElementById("review-count");

let availabilityReady = false;
let productAvailability = {};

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
  setTimeout(() => {
    toast.remove();
  }, 5000);
}

function displayError(field, message) {
  field.classList.add("invalid-field");
  const error = document.createElement("p");
  error.className = "field-error";
  error.textContent = message;
  field.insertAdjacentElement("afterend", error);
}

function checkForm(form) {
  let valid = true;
  form.querySelectorAll(".field-error").forEach(error => {
    error.remove();
  });
  form.querySelectorAll(".invalid-field").forEach(field => {
    field.classList.remove("invalid-field");
  });
  form.querySelectorAll("[required]").forEach(field => {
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
  if (form === orderForm) {
    if (contactInput.value.trim() &&
      !/^09\d{9}$/.test(contactInput.value.replace(/[\s-]/g, ""))) {
      displayError(contactInput, "Please enter a valid mobile number.");
      valid = false;
    }
    if (!bouquetSelect.value && !coffeeSelect.value) {
      displayError(bouquetSelect, "Please select a bouquet or coffee.");
      coffeeSelect.classList.add("invalid-field");
      valid = false;
    }
    if (dateInput.value && new Date(dateInput.value) <= new Date()) {
      displayError(dateInput, "Please select a future date and time.");
      valid = false;
    }
  }
  return valid;
}

function validateOrder() {
  const errors = [];
  if (nameInput.value.trim() === "") {
    errors.push("Please enter your full name.");
  }
  const phone = contactInput.value.replace(/[\s-]/g, "");
  if (!/^09\d{9}$/.test(phone)) {
    errors.push("Please enter a valid mobile number (e.g. 09xx xxx xxxx).");
  }
  if (addressInput.value.trim() === "") {
    errors.push("Please enter a delivery or pickup address.");
  }
  if (getPrice(bouquetSelect.value) === 0 && getPrice(coffeeSelect.value) === 0) {
    errors.push("Please choose a bouquet or a coffee.");
  }
  if (dateInput.value === "") {
    errors.push("Please choose a pickup or delivery date and time.");
  } else if (new Date(dateInput.value) < new Date()) {
    errors.push("The date and time must be in the future.");
  }
  return errors;
}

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

function validateContact() {
  let errors = [];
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

function availabilityId(name) {
  return name.toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function updateAvailability() {
  document.querySelectorAll("#flowers .card, #cafe .card").forEach(card => {
    const name = card.querySelector("h3").textContent.trim();
    const id = availabilityId(name);
    const available = productAvailability[id] !== false;
    let label = card.querySelector(".availability");
    if (!label) {
      label = document.createElement("span");
      label.className = "availability";
      card.appendChild(label);
    }
    label.textContent = available
      ? "Available"
      : "Out of Stock";
    card.classList.toggle("out-of-stock", !available);
  });
  const moneyNames = {
    "10 Bills": "10pcs Bills simple design",
    "30 pcs": "30 pcs simple arrangement with flowers",
    "Tumbelina": "Fresh Flowers Tumbelina",
    "Premium Arrangement": "With Flowers Premium Arrangement",
    "70 Bills": "Flowers with 70 Bills",
    "80 pcs": "Full Bloom with 80 pcs bills",
    "100 pcs": "Flowers with 100 pcs bills",
    "150 Bills": "Flowers with 150 pcs bills"
  };
  [bouquetSelect, coffeeSelect].forEach(select => {
    Array.from(select.options).forEach(option => {
      if (!option.value) return;
      if (!option.dataset.originalLabel) {
        option.dataset.originalLabel = option.textContent;
        option.value = option.value;
      }
      let name = option.value
        .replace(/\s*-\s*₱\s*\d+$/, "")
        .replace(/^Money Bouquet /, "")
        .trim();
      name = moneyNames[name] || name;
      const id = availabilityId(name);
      const available = productAvailability[id] !== false;
      option.disabled = !available;
      option.textContent = option.dataset.originalLabel +
        (available ? "" : " — Out of Stock");
    });
  });
}

onSnapshot(collection(db, "products"), { includeMetadataChanges: true }, snapshot => {
  productAvailability = {};
  snapshot.forEach(record => {
    productAvailability[record.id] = record.data().available;
  });
  availabilityReady = !snapshot.metadata.fromCache;
  updateAvailability();
}, error => {
  availabilityReady = false;
  console.error(error);
});

function getPrice(optionText) {
  const match = optionText.match(/(\d+)$/);
  return match ? Number(match[1]) : 0;
}

function updateTotal() {
  const total = getPrice(bouquetSelect.value) + getPrice(coffeeSelect.value);
  totalText.textContent = "Total: ₱" + total;
  return total;
}

bouquetSelect.addEventListener("change", updateTotal);
coffeeSelect.addEventListener("change", updateTotal);

reviewDescription.required = true;
document.getElementById("s5").required = true;
addressInput.required = true;
dateInput.required = true;
const paymentReferenceField = document.getElementById("order-reference");
if (paymentReferenceField) paymentReferenceField.required = true;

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

orderForm.addEventListener("submit", function (event) {
  const unavailable = [bouquetSelect, coffeeSelect]
    .some(select => select.value && select.selectedOptions[0]?.disabled);
  if (!availabilityReady || unavailable) {
    event.preventDefault();
    event.stopImmediatePropagation();
    showToast("Unable to place order", unavailable
      ? "Please remove the out-of-stock product."
      : "Product availability could not be verified.", false);
  }
}, true);

orderForm.addEventListener("submit", async function (event) {
  event.preventDefault();
  const errors = validateOrder();
  if (errors.length > 0) {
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
  const order = {
    name: nameInput.value.trim(),
    contact: contactInput.value.trim(),
    address: addressInput.value.trim(),
    bouquet: getPrice(bouquetSelect.value) > 0 ? bouquetSelect.value : "",
    coffee: getPrice(coffeeSelect.value) > 0 ? coffeeSelect.value : "",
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
    const batch = writeBatch(db);
    batch.set(docRef, order);
    batch.set(doc(db, "orderTracking", docRef.id), {
      status: "new"
    });
    await batch.commit();
    messageText.className = "form-success";
    messageText.textContent = "Order submitted successfully! Your Order ID is: " +
      orderId + ". Please save this ID to track your order.";
    try {
      orderForm.reset();
      updateTotal();
      bouquetSelect.dispatchEvent(new Event("change"));
      coffeeSelect.dispatchEvent(new Event("change"));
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

function showOrderConfirmation(orderId, order) {
  document.getElementById("confirmation-id").textContent = orderId;
  document.getElementById("confirmation-name").textContent = order.name;
  document.getElementById("confirmation-product").textContent = [order.bouquet, order.coffee].filter(Boolean).join(" / ");
  document.getElementById("confirmation-total").textContent = "₱" + order.total;
  document.getElementById("confirmation-date").textContent = new Date(order.when).toLocaleString("en-PH", {
    dateStyle: "long",
    timeStyle: "short"
  });
  const confirmation = document.getElementById("order-confirmation");
  const copyButton = document.getElementById("copy-order-id");
  copyButton.textContent = "Copy Order ID";
  copyButton.onclick = async function () {
    try {
      await navigator.clipboard.writeText(orderId);
      copyButton.textContent = "Copied!";
    } catch (error) {
      showToast("Unable to copy", "Please copy your Order ID manually.", false);
    }
  };
  document.getElementById("confirmation-track").onclick = function () {
    document.getElementById("tracking-id").value = orderId;
    confirmation.close();
  };
  confirmation.showModal();
}

const statusLabels = {
  new: "Pending",
  confirmed: "Confirmed",
  preparing: "Preparing",
  ready: "Ready for Pickup",
  delivering: "Out for Delivery",
  completed: "Completed",
  cancelled: "Cancelled"
};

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

function getRating() {
  const checked = reviewForm.querySelector('input[name="rating"]:checked');
  return checked ? Number(checked.id.replace("s", "")) : 0;
}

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