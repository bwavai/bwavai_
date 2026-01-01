import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDH12i2Ps8ElfXxmNGlP5_6nqebIKHT_Hc",
  authDomain: "bwavai.firebaseapp.com",
  projectId: "bwavai",
  storageBucket: "bwavai.firebasestorage.app",
  messagingSenderId: "619401819834",
  appId: "1:619401819834:web:2c5d674ae4305d3dc4f483",
  measurementId: "G-W19EH5MSCZ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

export { app, analytics, auth, db, googleProvider };
