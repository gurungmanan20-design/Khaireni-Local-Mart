
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
onAuthStateChanged,
sendPasswordResetEmail

} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  collection,
  query,
  where,
  getDocs,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBvaf7LEbp-duKMCOux7Lc37MVNHU3cQZk",
  authDomain: "manan-local-mart.firebaseapp.com",
  projectId: "manan-local-mart",
  storageBucket: "manan-local-mart.firebasestorage.app",
  messagingSenderId: "198522372233",
  appId: "1:198522372233:web:54bbe09e228dc52bd1c658",
  measurementId: "G-M7ZE49Y85W"
};

// Connect Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// HTML elements
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginBtn = document.getElementById("loginBtn");
const registerBtn = document.getElementById("registerBtn");
const forgotPasswordBtn = document.getElementById("forgotPasswordBtn");
const resetMessage = document.getElementById("resetMessage");

forgotPasswordBtn.addEventListener("click", async () => {
  const email = emailInput.value.trim();

  if (!email) {
    resetMessage.textContent = "Please enter your email first.";
    return;
  }

  try {
    await sendPasswordResetEmail(auth, email);
    resetMessage.textContent = "Password reset link sent! Check your email.";
  } catch (error) {
    resetMessage.textContent = error.message;
  }
});const logoutBtn = document.getElementById("logoutBtn");
const authPanel = document.getElementById("authPanel");
const dashboard = document.getElementById("dashboard");
const authMessage = document.getElementById("authMessage");

// Display messages
function showMessage(element, message) {
  if (element) element.textContent = message;
}

// Register customer
registerBtn.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    showMessage(authMessage, "Enter your email and password.");
    return;
  }

  if (password.length < 6) {
    showMessage(authMessage, "Password must be at least 6 characters.");
    return;
  }

  registerBtn.disabled = true;
  showMessage(authMessage, "Creating your account...");

  try {
    const result = await createUserWithEmailAndPassword(
      auth, email, password
    );

    await setDoc(doc(db, "users", result.user.uid), {
      email: result.user.email,
      role: "customer",
      createdAt: serverTimestamp()
    });

    showMessage(authMessage, "Account created successfully!");
  } catch (error) {
    showMessage(authMessage, error.message);
  } finally {
    registerBtn.disabled = false;
  }
});

// Login customer
loginBtn.addEventListener("click", async () => {
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    showMessage(authMessage, "Enter your email and password.");
    return;
  }

  loginBtn.disabled = true;
  showMessage(authMessage, "Logging in...");

  try {
    await signInWithEmailAndPassword(auth, email, password);
    showMessage(authMessage, "Login successful!");
  } catch (error) {
    showMessage(authMessage, error.message);
  } finally {
    loginBtn.disabled = false;
  }
});

// Logout
logoutBtn.addEventListener("click", async () => {
  try {
    await signOut(auth);
  } catch (error) {
    alert(error.message);
  }
});

// Login state
onAuthStateChanged(auth, async (user) => {
  if (user) {
    authPanel.classList.add("hidden");
    dashboard.classList.remove("hidden");

    document.getElementById("userEmail").textContent = user.email;

    // Ensure customer profile exists
    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      await setDoc(userRef, {
        email: user.email,
        role: "customer",
        createdAt: serverTimestamp()
      });
    }

    loadShops();
  } else {
    dashboard.classList.add("hidden");
    authPanel.classList.remove("hidden");
  }
});

// Load approved shops
async function loadShops() {
  const shopsList = document.getElementById("shopsList");
  shopsList.textContent = "Loading shops...";

  try {
    const shopsQuery = query(
      collection(db, "shops"),
      where("status", "==", "approved")
    );

    const snapshot = await getDocs(shopsQuery);

    shopsList.innerHTML = "";

    if (snapshot.empty) {
      shopsList.textContent = "No approved shops available yet.";
      return;
    }

    snapshot.forEach((shopDoc) => {
      const shop = shopDoc.data();
      const card = document.createElement("div");
      card.className = "shop-card";

      const name = document.createElement("h3");
      name.textContent = shop.name || "Local Shop";

      const address = document.createElement("p");
      address.textContent = shop.address || "";

      card.append(name, address);
      shopsList.appendChild(card);
    });
  } catch (error) {
    shopsList.textContent = "Could not load shops: " + error.message;
  }
}

// Submit shop application
document.getElementById("applyBtn").addEventListener("click", async () => {
  const user = auth.currentUser;
  const message = document.getElementById("applicationMessage");

  if (!user) {
    showMessage(message, "Please log in first.");
    return;
  }

  const name = document.getElementById("shopName").value.trim();
  const address = document.getElementById("shopAddress").value.trim();
  const phone = document.getElementById("shopPhone").value.trim();
  const description = document.getElementById("shopDescription").value.trim();

  if (!name || !address || !phone) {
    showMessage(message, "Please complete shop name, address and phone.");
    return;
  }

  const applyBtn = document.getElementById("applyBtn");
  applyBtn.disabled = true;
  showMessage(message, "Submitting application...");

  try {
    const applicationId = crypto.randomUUID();

    await setDoc(doc(db, "shopApplications", applicationId), {
      ownerUid: user.uid,
      name,
      address,
      phone,
      description,
      status: "pending",
      createdAt: serverTimestamp()
    });

    showMessage(message, "Application submitted successfully!");
  } catch (error) {
    showMessage(message, error.message);
  } finally {
    applyBtn.disabled = false;
  }
});

// Dashboard tabs
document.querySelectorAll(".tab").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((tab) => {
      tab.classList.remove("active");
    });

    button.classList.add("active");

    document.getElementById("shopsTab").classList.add("hidden");
    document.getElementById("applicationTab").classList.add("hidden");
    document.getElementById("ordersTab").classList.add("hidden");
document.getElementById("productsTab").classList.add("hidden");
    document.getElementById(
      button.dataset.tab + "Tab"
    ).classList.remove("hidden");
  });
});
