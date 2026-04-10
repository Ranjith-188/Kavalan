import {
  collection,
  doc,
  setDoc,
  updateDoc,
  arrayUnion,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase/config'

const STUDENTS_COLLECTION = 'students'

/**
 * Register a new student in Firestore after sign-up.
 */
export async function registerStudent({ uid, name, email, role }) {
  const studentId = `#${uid.slice(0, 6).toUpperCase()}`
  const now = new Date()
  const time = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })

  const studentDoc = {
    uid,
    name,
    email,
    role: role || 'student',
    id: studentId,
    status: 'Safe',
    location: 'Lobby',
    time,
    department: 'Undeclared',
    year: '1st Year',
    campus: 'SRM Kattankulathur',
    hostel: 'Not Assigned',
    bloodGroup: 'N/A',
    ward: 'Ward 172',
    zone: 'Adyar South',
    lastCheckIn: `${time} — Lobby`,
    enrolledSince: now.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
    phone: 'N/A',
    emergencyContacts: [],
    skills: [],
    stats: { checkins: 1, drills: 0, alerts: 0 },
    activityLog: [
      { time, event: 'Account created — First check-in', type: 'checkin' },
    ],
    createdAt: serverTimestamp(),
  }

  await setDoc(doc(db, STUDENTS_COLLECTION, uid), studentDoc)
  return studentDoc
}

/**
 * Create a guest check-in directly without an account.
 */
export async function registerGuest(name) {
  const uid = crypto.randomUUID()
  return registerStudent({ uid, name, email: 'Emergency Guest', role: 'student' })
}

/**
 * Update an existing user's check-in status.
 */
export async function updateStudentStatus(uid) {
  const now = new Date()
  const time = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false })
  const docRef = doc(db, STUDENTS_COLLECTION, uid)

  await updateDoc(docRef, {
    status: 'Safe',
    time,
    lastCheckIn: `${time} — Zone 4`,
    activityLog: arrayUnion({
      time,
      event: 'Checked in Safe via Dashboard',
      type: 'checkin'
    })
  })
}

/**
 * Subscribe to real-time student list updates from Firestore.
 */
export function subscribeToStudents(callback) {
  const colRef = collection(db, STUDENTS_COLLECTION)
  return onSnapshot(colRef, (snapshot) => {
    const students = snapshot.docs.map((d) => ({ ...d.data(), _docId: d.id }))
    callback(students)
  }, (error) => {
    console.warn('Firestore students subscription error:', error)
    callback([])
  })
}
