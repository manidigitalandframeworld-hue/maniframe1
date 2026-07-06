// ============================================================
//  MANI DIGITAL & FRAME WORLD — Firebase Configuration
// ============================================================
// 1. Go to https://console.firebase.google.com  → Create a project
// 2. Project Settings → General → "Your apps" → Web app (</>) → copy the config
// 3. Paste your real values below (replace the placeholders)
// 4. Enable "Firestore Database" (production or test mode)
// 5. Enable "Authentication" → Sign-in method → Email/Password
//    then add ONE admin user (yourself) under Authentication → Users
// ============================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  doc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// ---- Mani Digital & Frame World — live Firebase project ----
const firebaseConfig = {
  apiKey: "AIzaSyB2a0HT8v_VNWrTbGeKU6AUj40WcP-g80o",
  authDomain: "videoframe-17b11.firebaseapp.com",
  databaseURL: "https://videoframe-17b11-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "videoframe-17b11",
  storageBucket: "videoframe-17b11.firebasestorage.app",
  messagingSenderId: "866191944922",
  appId: "1:866191944922:web:8a96c173be6d68b8f249e3",
  measurementId: "G-H322GCJH6K",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// ---- Store / brand constants used by both pages ----
export const BRAND = {
  name: "Mani Digital & Frame World",
  shortName: "MDFW",
  phone: "8667692523",
  whatsapp: "918667692523", // country code 91 (India) + number, no + or spaces
  email: "manidigitalandframeworld@gmail.com",
};

const productsCol = collection(db, "products");

// ---- Live product feed (used on the storefront + admin panel) ----
export function listenToProducts(callback, onError) {
  const q = query(productsCol, orderBy("createdAt", "desc"));
  return onSnapshot(
    q,
    (snap) => {
      const items = [];
      snap.forEach((d) => items.push({ id: d.id, ...d.data() }));
      callback(items);
    },
    (err) => {
      console.error("Firestore listen error:", err);
      if (onError) onError(err);
    }
  );
}

export async function addProduct(product) {
  return addDoc(productsCol, {
    name: product.name,
    description: product.description || "",
    price: Number(product.price) || 0,
    category: product.category || "General",
    image: product.image || "",
    inStock: product.inStock !== false,
    createdAt: serverTimestamp(),
  });
}

export async function updateProduct(id, data) {
  return updateDoc(doc(db, "products", id), data);
}

export async function deleteProduct(id) {
  return deleteDoc(doc(db, "products", id));
}

// ---- Admin auth ----
export function adminLogin(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export function adminLogout() {
  return signOut(auth);
}

export function watchAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

// ---- WhatsApp order link builder (used on storefront) ----
export function buildWhatsAppOrderLink(cartItems, customerInfo) {
  const lines = [];
  lines.push(`*New Order — ${BRAND.name}*`);
  lines.push("");
  if (customerInfo?.name) lines.push(`Name: ${customerInfo.name}`);
  if (customerInfo?.phone) lines.push(`Phone: ${customerInfo.phone}`);
  if (customerInfo?.address) lines.push(`Address: ${customerInfo.address}`);
  lines.push("");
  lines.push("Order Details:");
  let total = 0;
  cartItems.forEach((item, i) => {
    const lineTotal = item.price * item.qty;
    total += lineTotal;
    const tag = item.custom ? " (Custom Item)" : "";
    lines.push(
      `${i + 1}. ${item.name}${tag} × ${item.qty} — ₹${lineTotal.toLocaleString("en-IN")}`
    );
  });
  lines.push("");
  lines.push(`*Total: ₹${total.toLocaleString("en-IN")}*`);
  if (customerInfo?.note) {
    lines.push("");
    lines.push(`Note: ${customerInfo.note}`);
  }
  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${BRAND.whatsapp}?text=${text}`;
}
