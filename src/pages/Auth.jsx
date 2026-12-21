import React, { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useStore, CLINIC } from '../store/store.jsx'
import { Icon, Logo, Avatar, Orb, Capsule, Btn, Chip, Field } from '../components/ui.jsx'

const ROLES = {
  patient: { role: 'patient', name: 'Amelia Hart', email: 'amelia.hart@example.com', avatar: 'amelia', clinician: false,
    label: 'Patient', desc: 'Appointments, records, billing & messages', home: '/portal' },
  admin: { role: 'admin', name: 'Dr. Sofia Rahman', email: 'sofia.rahman@lumera.health', avatar: 'sofia', clinician: true,
    label: 'Clinic Admin', desc: 'Schedule, patients, finance & website', home: '/admin' },
}
const FEATURES = [
  ['calendar', 'Book & reschedule in two taps', 'Real-time availability across every doctor.'],
  ['video', 'Video visits, one click away', 'Encrypted telehealth with captions and chat.'],
  ['file', 'Records you actually understand', 'Results reviewed with you, never just sent.'],
  ['shield', 'Private by design', 'Encrypted records and role-based access.'],
]

export function SignIn() {
  const s = useStore(); const nav = useNavigate(); const loc = useLocation()
  const initialRole = loc.state?.role === 'admin' ? 'admin' : 'patient'
  const [role, setRole] = useState(initialRole)
  const [email, setEmail] = useState(ROLES[initialRole].email)
  const [password, setPassword] = useState('demo1234')
  const [showPw, setShowPw] = useState(false)
  const [errs, setErrs] = useState({})
  const [busy, setBusy] = useState(false)

  const pickRole = r => { setRole(r); setEmail(ROLES[r].email); setPassword('demo1234'); setErrs({}) }
  const destination = r => {
    const from = loc.state?.from
    if (from && (r === 'admin' ? from.startsWith('/admin') : !from.startsWith('/admin'))) return from
    return ROLES[r].home
  }
  const signInAs = (r, mail) => {
    s.setUser({ role: r, name: ROLES[r].name, email: mail || ROLES[r].email })
    s.toast(`Welcome back, ${ROLES[r].name.split(' ')[r === 'admin' ? 1 : 0]}`)
    nav(destination(r), { replace: true })
  }
  const submit = e => {
    e.preventDefault(); const er = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) er.email = 'Enter a valid email address.'
    if (password.length < 6) er.password = 'Password must be at least 6 characters (demo: demo1234).'
    setErrs(er); if (Object.keys(er).length) return
    setBusy(true); setTimeout(() => signInAs(role, email.trim()), 550)
  }
  const other = s.user ? (s.user.role === 'admin' ? 'patient' : 'admin') : null

  return (
    <div className="auth-shell">
      <aside className="auth-side">
        <Orb size={150} style={{ position: 'absolute', right: -40, top: 90, opacity: .9 }} />
        <Capsule size={130} style={{ position: 'absolute', right: 70, bottom: 120, opacity: .9 }} />
        <Orb size={64} violet style={{ position: 'absolute', left: 46, bottom: 56, opacity: .85 }} />
        <Link to="/" aria-label="Back to Lumera Health home" style={{ position: 'relative' }}><Logo sub="Health" light /></Link>
        <div style={{ margin: 'auto 0', position: 'relative', maxWidth: 520, padding: '44px 0' }}>
          <span className="chip t"><Icon name="spark" size={14} />Patient portal · Clinic admin · Telehealth</span>
          <h1 className="disp" style={{ fontSize: 'clamp(38px,4.6vw,58px)', margin: '22px 0 16px' }}>
            Welcome back to <span className="ser" style={{ color: '#7FE3D3' }}>calmer</span> care.
          </h1>
          <p style={{ color: '#B5D2DC', fontSize: 16.5, lineHeight: 1.65, maxWidth: 460 }}>
            Your appointments, records and care team — in one beautifully simple place, from first booking to long-term care.
          </p>
          <div className="col" style={{ gap: 16, marginTop: 30 }}>
            {FEATURES.map(([icon, t, d]) => (
              <div key={t} className="row ac" style={{ gap: 14 }}>
                <span className="ibox s" style={{ background: 'rgba(52,211,192,.16)', color: '#7FE3D3', boxShadow: 'none' }}><Icon name={icon} size={18} /></span>
                <div><div className="b" style={{ fontSize: 15 }}>{t}</div>
                  <div className="small" style={{ color: '#9FC3D1' }}>{d}</div></div>
              </div>))}
          </div>
        </div>
        <div className="glassd row ac g16 wrap" style={{ padding: '16px 20px', position: 'relative' }}>
          <span className="disp" style={{ fontSize: 30 }}>4.9<span style={{ fontSize: 16, color: '#9FE8DC' }}>/5</span></span>
          <span className="small" style={{ color: '#CDE9E6' }}>Patient satisfaction<br />from 2,310 verified reviews</span>
          <span className="chip t" style={{ marginLeft: 'auto' }}><Icon name="shield" size={14} />HIPAA-ready</span>
        </div>
      </aside>

      <main className="auth-form">
        <div style={{ width: 'min(460px,100%)' }}>
          <Link to="/" className="small b row ac g6" style={{ color: '#0B7F7C', marginBottom: 18 }}>
            <Icon name="chl" size={15} />Back to website</Link>
          <h2 className="disp" style={{ fontSize: 32 }}>Sign in</h2>
          <p className="muted" style={{ marginTop: 6 }}>Choose how you’d like to explore Lumera.</p>

          {s.user && (
            <div className="pan" style={{ marginTop: 20, background: '#F0FBF8', borderColor: 'rgba(15,163,160,.35)' }} role="status">
              <div className="row ac g12 wrap">
                <Avatar preset={ROLES[s.user.role]?.avatar || 'amelia'} clinician={s.user.role === 'admin'} size={44} />
                <div className="f1" style={{ minWidth: 170 }}>
                  <div className="b">You’re signed in as {s.user.name}</div>
                  <div className="small muted">{ROLES[s.user.role]?.label} · {s.user.email}</div>
                </div>
              </div>
              <div className="row g10 wrap" style={{ marginTop: 14 }}>
                <Btn size="sm" arrow onClick={() => nav(ROLES[s.user.role].home)}>Continue to {s.user.role === 'admin' ? 'clinic admin' : 'my portal'}</Btn>
                <Btn size="sm" variant="o" onClick={() => signInAs(other)}>Switch to {ROLES[other].label}</Btn>
                <button className="mini-btn danger" onClick={() => { s.setUser(null); s.toast('Signed out') }}>Sign out</button>
              </div>
            </div>)}

          <div className="role-pick" role="radiogroup" aria-label="Sign in as">
            {Object.values(ROLES).map(r => (
              <button key={r.role} type="button" role="radio" aria-checked={role === r.role}
                className={'role-card' + (role === r.role ? ' sel' : '')} onClick={() => pickRole(r.role)}>
                <div className="row jb ac">
                  <Avatar preset={r.avatar} clinician={r.clinician} size={48} />
                  {role === r.role && <span className="ibox s" style={{ width: 26, height: 26, borderRadius: 9 }}><Icon name="check" size={15} /></span>}
                </div>
                <div className="b" style={{ marginTop: 12 }}>{r.label}</div>
                <div className="small sb">{r.name}</div>
                <div className="small muted" style={{ marginTop: 3, lineHeight: 1.45 }}>{r.desc}</div>
              </button>))}
          </div>

          <form onSubmit={submit} noValidate className="col" style={{ gap: 15 }}>
            <Field label="Email address" error={errs.email}>
              <input className="inp" type="email" autoComplete="email" value={email}
                onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></Field>
            <Field label="Password" error={errs.password}>
              <span className="row ac" style={{ position: 'relative' }}>
                <input className="inp" type={showPw ? 'text' : 'password'} autoComplete="current-password" value={password}
                  onChange={e => setPassword(e.target.value)} style={{ paddingRight: 52 }} />
                <button type="button" className="icon-btn" aria-label={showPw ? 'Hide password' : 'Show password'}
                  aria-pressed={showPw} onClick={() => setShowPw(v => !v)}
                  style={{ position: 'absolute', right: 5, width: 38, height: 38, border: 'none', background: 'transparent' }}>
                  <Icon name="eye" size={18} /></button>
              </span></Field>
            <div className="row jb ac wrap g10">
              <label className="row ac g8 small sb" style={{ cursor: 'pointer' }}>
                <input type="checkbox" defaultChecked style={{ width: 17, height: 17, accentColor: '#0FA3A0' }} />Keep me signed in</label>
              <button type="button" className="small b" style={{ color: '#0B7F7C' }}
                onClick={() => s.toast('Demo account — the password is demo1234, already filled in for you.')}>Forgot password?</button>
            </div>
            <Btn type="submit" size="lg" disabled={busy} arrow style={{ width: '100%' }}>
              {busy ? 'Signing you in…' : `Sign in as ${ROLES[role].label}`}</Btn>
          </form>

          <div className="row ac g12" style={{ margin: '20px 0' }} aria-hidden="true">
            <span style={{ flex: 1, height: 1, background: 'var(--line)' }} /><span className="small muted b">OR</span>
            <span style={{ flex: 1, height: 1, background: 'var(--line)' }} /></div>
          <Btn variant="o" size="lg" icon="user" style={{ width: '100%' }} onClick={() => signInAs('patient')}>
            Continue as guest patient</Btn>

          <p className="disclaimer tc" style={{ marginTop: 18 }}>
            Demo credentials are prefilled (password <b>demo1234</b>) — pick a role and sign in.
            This is a fictional clinic experience; no real account or data is involved.<br />
            Need help? <a className="b" href={`tel:${CLINIC.phone}`}>{CLINIC.phone}</a> · {CLINIC.hours}
          </p>
        </div>
      </main>
    </div>
  )
}
