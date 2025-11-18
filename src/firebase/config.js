// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app'
import { getAnalytics } from 'firebase/analytics'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDX1mmnyF_8VB05mqaJfgm1oAURl9zJGT0",
  authDomain: "twitter-clon-c92ed.firebaseapp.com",
  projectId: "twitter-clon-c92ed",
  storageBucket: "twitter-clon-c92ed.firebasestorage.app",
  messagingSenderId: "447617526721",
  appId: "1:447617526721:web:ed7800f1827115a08c9d40",
  measurementId: "G-TLTTKMGNMG"
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)

// Initialize Analytics (solo en el navegador)
let analytics = null
if (typeof window !== 'undefined') {
  analytics = getAnalytics(app)
}

// Inicializar servicios
export const auth = getAuth(app)
export const db = getFirestore(app)
export { analytics }
export default app

