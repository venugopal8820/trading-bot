// firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBf04hqyigWeeCBLzFeu4WZ1tCvno_yAVM",
  authDomain: "bhavani-143143.firebaseapp.com",
  projectId: "bhavani-143143",
  storageBucket: "bhavani-143143.firebasestorage.app",
  messagingSenderId: "83724577201",
  appId: "1:83724577201:web:08bd92c6f42c433c08b590",
  measurementId: "G-VMS4MS2PVV"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
