import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDTUrZ5MQ6rQwYWv4IdJ9bKj6jG44uFt2I",
  authDomain: "repairlink-2026.firebaseapp.com",
  databaseURL: "https://repairlink-2026-default-rtdb.firebaseio.com",
  projectId: "repairlink-2026",
  storageBucket: "repairlink-2026.firebasestorage.app",
  messagingSenderId: "79818469762",
  appId: "1:79818469762:web:59b42688bb4aa27b0b5f9b"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);