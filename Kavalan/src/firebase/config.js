import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyDX8tbMopMuxfbcXJB0MLUNSTeejk_ToTc',
  authDomain: 'kavalan-final.firebaseapp.com',
  projectId: 'kavalan-final',
  storageBucket: 'kavalan-final.firebasestorage.app',
  messagingSenderId: '946396001170',
  appId: '1:946396001170:web:03c7708aaf8a6366a1474b',
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
export default app
