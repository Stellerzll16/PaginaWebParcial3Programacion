import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBVwBOCAIlvYUdGAFPGfrCY_lLuoF1eLqU",
  authDomain: "sistemaevidencias-e611d.firebaseapp.com",
  projectId: "sistemaevidencias-e611d",
  storageBucket: "sistemaevidencias-e611d.firebasestorage.app",
  messagingSenderId: "367887101867",
  appId: "1:367887101867:web:2c5488f15260ed303f6cee"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);