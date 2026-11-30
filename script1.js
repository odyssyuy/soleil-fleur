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
  serverTimestamp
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

orderForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const errors = validateOrder();
  if (errors.length > 0) {
    messageText.textContent = errors.join(" ");
    return;
  }

  const order = {
    name:      nameInput.value.trim(),
    contact:   contactInput.value.trim(),
    address:   addressInput.value.trim(),
    bouquet:   getPrice(bouquetSelect.value) > 0 ? bouquetSelect.value : "",
    coffee:    getPrice(coffeeSelect.value)  > 0 ? coffeeSelect.value  : "",
    when:      dateInput.value,
    gift:      giftInput.value.trim(),
    total:     updateTotal(),
    status:    "new",
    createdAt: serverTimestamp()
  };

  submitButton.disabled = true;
  messageText.textContent = "Sending your order...";

  try {
    const docRef = await addDoc(collection(db, "orders"), order);

    messageText.textContent =
      "Thank you! Your order was received. Reference: " +
      docRef.id.slice(0, 6).toUpperCase();

    orderForm.reset();
    updateTotal();
  } catch (error) {
    console.error("Could not save order:", error);
    messageText.textContent =
      "We couldn't send your order. Please check your connection or message us on Facebook Messenger.";
  } finally {
    submitButton.disabled = false;
  }

});

function getRating() {
  const checked = reviewForm.querySelector('input[name="rating"]:checked');
  return checked ? Number(checked.id.replace("s", "")) : 0;
}

function validateReview(review){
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
  if(errors.length > 0){
    console.log(errors);
    return;
    reviewSubmitButton.disabled = false;
  }
  try {
    const docRef = await addDoc(collection(db, "reviews"), review);
  } catch (e) {
    console.log(e);
  } finally{
    reviewSubmitButton.disabled = false;
  }
})

function validateContact(){
  let errors = [];
  if(contactFormNameInput.value.trim() === ""){
    errors.push("Please enter your full name");
  }
    if(contactFormEmail.value.trim() === ""){
    errors.push("Please enter your full name");
  }
    if(contactFormMessage.value.trim() === ""){
    errors.push("Please enter your full name");
  }
  return errors;
}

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

  if(error.length > 0){
    contactFormButton.disabled = false;
    return;
  }

  try {
    const docRef = await addDoc(collection(db, "contacts"), contactInfo);
  } catch (e) {
    console.log(e);
  } finally{
    contactFormButton.disabled = false;
  }
})