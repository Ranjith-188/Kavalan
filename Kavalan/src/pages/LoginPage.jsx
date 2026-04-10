import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { registerStudent } from '../services/studentService'

function LoginPage() {
  const navigate = useNavigate()
  const { signIn, signUp, user } = useAuth()
  const [role, setRole] = useState('student')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [isSignUp, setIsSignUp] = useState(false)

  // If already logged in, redirect
  if (user) {
    navigate('/dashboard', { replace: true })
    return null
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      if (isSignUp) {
        const cred = await signUp(email, password)
        await registerStudent({
          uid: cred.user.uid,
          name: name.trim() || email.split('@')[0],
          email,
          role,
        })
      } else {
        await signIn(email, password)
      }
      navigate('/dashboard')
    } catch (err) {
      const code = err.code
      if (code === 'auth/user-not-found' || code === 'auth/invalid-credential') {
        setError('Invalid credentials. Check your email and password.')
      } else if (code === 'auth/wrong-password') {
        setError('Incorrect password. Try again.')
      } else if (code === 'auth/email-already-in-use') {
        setError('This email is already registered. Try signing in.')
      } else if (code === 'auth/weak-password') {
        setError('Password must be at least 6 characters.')
      } else if (code === 'auth/invalid-email') {
        setError('Please enter a valid email address.')
      } else {
        setError(err.message || 'Authentication failed.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleGuestAccess = () => {
    navigate('/dashboard')
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,#10284b_0%,#07111f_55%)] p-6 text-[var(--text-primary)]">
      <section className="panel w-full max-w-[460px] p-6">
        <h2 className="text-center text-4xl font-extrabold tracking-tight text-[var(--teal)]">
          KAVALAN | காவலன்
        </h2>
        <p className="mt-2 text-center text-xs uppercase tracking-[0.2em] text-[var(--text-muted)]">
          Sentinel Pulse Intelligence Network
        </p>

        <div className="mt-7 grid grid-cols-3 rounded-md bg-[rgba(4,12,24,0.85)] p-1">
          {[
            ['student', 'Student'],
            ['volunteer', 'Volunteer'],
            ['admin', 'Admin'],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setRole(id)}
              className={`rounded-md py-2 text-xs font-bold uppercase ${
                role === id ? 'bg-[rgba(0,201,177,0.2)] text-[var(--teal)]' : 'text-[var(--text-muted)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Sign In / Sign Up toggle */}
        <div className="mt-5 flex items-center justify-center gap-4">
          <button
            onClick={() => { setIsSignUp(false); setError('') }}
            className={`text-sm font-bold transition ${
              !isSignUp ? 'text-[var(--teal)]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Sign In
          </button>
          <span className="h-4 w-px bg-[rgba(122,143,168,0.3)]" />
          <button
            onClick={() => { setIsSignUp(true); setError('') }}
            className={`text-sm font-bold transition ${
              isSignUp ? 'text-[var(--teal)]' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-md bg-[rgba(255,71,87,0.12)] px-3 py-2 text-xs font-semibold text-[var(--red)] shadow-[0_0_12px_rgba(255,71,87,0.2)]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {isSignUp && (
            <div>
              <label className="mb-2 block text-xs font-semibold text-[var(--text-muted)]">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Adithya K."
                required
                className="w-full rounded-md bg-[rgba(4,12,24,0.8)] px-3 py-2 outline-none ring-1 ring-[rgba(0,201,177,0.08)] transition focus:ring-[rgba(0,201,177,0.35)]"
              />
            </div>
          )}
          <div>
            <label className="mb-2 block text-xs font-semibold text-[var(--text-muted)]">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              className="w-full rounded-md bg-[rgba(4,12,24,0.8)] px-3 py-2 outline-none ring-1 ring-[rgba(0,201,177,0.08)] transition focus:ring-[rgba(0,201,177,0.35)]"
            />
          </div>
          <div>
            <label className="mb-2 block text-xs font-semibold text-[var(--text-muted)]">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              minLength={6}
              className="w-full rounded-md bg-[rgba(4,12,24,0.8)] px-3 py-2 outline-none ring-1 ring-[rgba(0,201,177,0.08)] transition focus:ring-[rgba(0,201,177,0.35)]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-[var(--teal)] py-3 text-sm font-extrabold text-[#00211d] shadow-[0_0_24px_rgba(0,201,177,0.35)] transition disabled:opacity-60"
          >
            {loading
              ? (isSignUp ? 'Creating Account...' : 'Signing In...')
              : (isSignUp ? 'Create Account / கணக்கை உருவாக்கு' : 'Sign In / உள்நுழை')}
          </button>
          <button
            type="button"
            onClick={handleGuestAccess}
            className="w-full rounded-md bg-[var(--red)] py-3 text-sm font-extrabold text-white transition hover:shadow-[0_0_18px_rgba(255,71,87,0.4)]"
          >
            Emergency Guest Access
          </button>
        </form>

        <p className="mt-5 text-center text-[11px] text-[var(--text-muted)]">
          {isSignUp
            ? 'Already have an account? '
            : "Don't have an account? "}
          <button
            onClick={() => { setIsSignUp(!isSignUp); setError('') }}
            className="font-bold text-[var(--teal)] hover:underline"
          >
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </button>
        </p>
      </section>
    </div>
  )
}

export default LoginPage
