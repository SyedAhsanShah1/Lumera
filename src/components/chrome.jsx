import React, { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate, Navigate } from 'react-router-dom'
import { Icon, Logo, Btn, Avatar } from './ui.jsx'
import { useStore, CLINIC } from '../store/store.jsx'

const ChatWidget = lazy(() => import('./ChatWidget.jsx'))

export function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo({ top: 0 }) }, [pathname])
  return null
}
export function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current; if (!el) return
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect() } }), { threshold: 0.12 })
    io.observe(el); return () => io.disconnect()
  }, [])
  return <div ref={ref} className={'reveal ' + className} style={{ transitionDelay: delay + 'ms' }}>{children}</div>
}

const NAV = [['/', 'Home'], ['/services', 'Services'], ['/doctors', 'Doctors'], ['/about', 'About'], ['/telehealth', 'Telehealth'], ['/contact', 'Contact']]
export function PublicLayout() {
  const [open, setOpen] = useState(false)
  const { user, settings } = useStore()
  const loc = useLocation()
  useEffect(() => { setOpen(false) }, [loc.pathname])
  return (
    <div className="pub-shell">
      <div className="glow" style={{ width: 900, height: 900, right: -320, top: -420, background: 'radial-gradient(closest-side,rgba(52,211,192,.34),transparent)' }} />
      <div className="glow" style={{ width: 720, height: 720, left: -340, top: 420, background: 'radial-gradient(closest-side,rgba(123,108,246,.2),transparent)' }} />
      <div className="nav-wrap">
        <nav className="nav" aria-label="Main">
          <Link to="/" aria-label="Lumera Health home"><Logo sub="Health" /></Link>
          <div className="links">
            {NAV.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => isActive ? 'on' : ''}>{label}</NavLink>)}
          </div>
          <div className="row ac g16">
            <a className="nav-phone" href={`tel:${CLINIC.phone}`}><Icon name="phone" size={16} />{CLINIC.phone}</a>
            <Link to={user ? (user.role === 'admin' ? '/admin' : '/portal') : '/signin'} className="nav-phone">
              <Icon name="user" size={16} />{user ? (user.role === 'admin' ? 'Clinic Admin' : 'My Portal') : 'Sign in'}
            </Link>
            <Btn to="/book" variant="d" size="sm">Book an Appointment</Btn>
            <button className="burger" onClick={() => setOpen(true)} aria-label="Open menu"><Icon name="list" size={21} /></button>
          </div>
        </nav>
      </div>
      {open && <>
        <div className="drawer-scrim" onClick={() => setOpen(false)} />
        <aside className="drawer" aria-label="Menu">
          <div className="row jb ac" style={{ marginBottom: 16 }}>
            <Logo sub="Health" />
            <button className="icon-btn" onClick={() => setOpen(false)} aria-label="Close menu"><Icon name="x" size={18} /></button>
          </div>
          {NAV.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => 'dlink' + (isActive ? ' on' : '')}>
            <Icon name={{ '/': 'home', '/services': 'layers', '/doctors': 'steth', '/about': 'heart', '/telehealth': 'video', '/contact': 'pin' }[to]} size={19} />{label}</NavLink>)}
          <NavLink to={user ? (user.role === 'admin' ? '/admin' : '/portal') : '/signin'} className="dlink"><Icon name="user" size={19} />{user ? 'My dashboard' : 'Patient sign in'}</NavLink>
          <NavLink to="/admin" className="dlink"><Icon name="grid" size={19} />Clinic admin</NavLink>
          <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Btn to="/book" variant="p" size="lg" arrow>Book an Appointment</Btn>
            <a className="btn o" href={`tel:${CLINIC.phone}`}><Icon name="phone" size={17} />{CLINIC.phone}</a>
            <p className="small muted tc">Urgent line: <a href={`tel:${CLINIC.urgent}`} className="b">{CLINIC.urgent}</a></p>
          </div>
        </aside>
      </>}
      <main><Outlet /></main>
      <Footer />
      {settings.clinic.chat && <Suspense fallback={null}><ChatWidget /></Suspense>}
    </div>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="wrap-page">
        <div className="footer-grid">
          <div>
            <Logo sub="Health" light />
            <p style={{ marginTop: 18, maxWidth: 320, fontSize: 14.5, lineHeight: 1.65 }}>
              Healthcare that feels effortlessly personal — expert physicians, modern technology and genuine time for every patient.
            </p>
            <div className="row g10 wrap" style={{ marginTop: 20 }}>
              <span className="chip t"><Icon name="shield" size={14} />HIPAA-ready</span>
              <span className="chip v"><Icon name="award" size={14} />ISO 9001 certified</span>
            </div>
          </div>
          <div><h4>Explore</h4>
            <Link to="/services">Services &amp; specialties</Link><Link to="/doctors">Our doctors</Link>
            <Link to="/about">About Lumera</Link><Link to="/telehealth">Telehealth</Link><Link to="/book">Book an appointment</Link>
          </div>
          <div><h4>Patient</h4>
            <Link to="/portal">Patient portal</Link><Link to="/portal/appointments">My appointments</Link>
            <Link to="/portal/records">Medical records</Link><Link to="/portal/billing">Billing</Link><Link to="/manage">Manage a booking</Link>
          </div>
          <div><h4>Visit us</h4>
            <p style={{ fontSize: 14.5, lineHeight: 1.7 }}>{CLINIC.address}<br />{CLINIC.hours}</p>
            <a href={`tel:${CLINIC.phone}`} style={{ marginTop: 10 }}><Icon name="phone" size={15} />&nbsp;{CLINIC.phone}</a>
            <a href={`mailto:${CLINIC.email}`}><Icon name="mail" size={15} />&nbsp;{CLINIC.email}</a>
            <p style={{ marginTop: 12, fontSize: 14 }}><span style={{ color: '#FFB59B' }} className="b">Urgent line:</span> {CLINIC.urgent}</p>
          </div>
        </div>
        <div className="footer-base">
          <span>© 2027 Lumera Health. Demo experience — all people, prices and records are fictional placeholder data.</span>
          <span>Privacy · Terms · Accessibility · AI chat never diagnoses — in an emergency call your local emergency number.</span>
        </div>
      </div>
    </footer>
  )
}

export function RequireAuth({ role, children }) {
  const { user } = useStore()
  const loc = useLocation()
  if (!user) return <Navigate to="/signin" replace state={{ from: loc.pathname, role }} />
  if (role && user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/portal'} replace />
  return children
}

export function DashLayout({ kind, items, title, sub, children }) {
  const { user, setUser, notifications, messages } = useStore()
  const nav = useNavigate()
  const unreadN = notifications.filter(n => !n.read).length
  const unreadM = messages.filter(m => !m.read && m.from === 'patient').length
  const badge = it => it.badge === 'notif' ? unreadN : it.badge === 'msg' ? (kind === 'admin' ? unreadM : 2) : it.badge
  const signOut = () => { setUser(null); nav('/') }
  const bottom = items.filter(i => i.bottom).slice(0, 5)
  return (
    <div className="dash">
      <aside className="sbar">
        <Link to="/" aria-label="Back to website"><Logo sub={kind === 'admin' ? 'Clinic Admin' : 'Patient'} light /></Link>
        {items.map((it, i) => it.section
          ? <div key={i} className="lbl">{it.section}</div>
          : <NavLink key={it.to} to={it.to} end={it.end} className={({ isActive }) => 'it' + (isActive ? ' on' : '')}>
              <Icon name={it.icon} size={19} />{it.label}{badge(it) ? <span className="nb">{badge(it)}</span> : null}
            </NavLink>)}
        <div className="sbar-foot">
          {kind === 'patient'
            ? <div className="glassd" style={{ padding: 17 }}>
                <div className="b" style={{ fontSize: 14.5 }}>Need help?</div>
                <p style={{ fontSize: 13, color: '#B5D2DC', margin: '5px 0 13px' }}>Chat with our care team — we usually reply within the hour.</p>
                <Btn to="/portal/messages" variant="p" size="sm" icon="msg">Message care team</Btn>
              </div>
            : <div className="glassd" style={{ padding: 17 }}>
                <div className="b" style={{ fontSize: 14.5 }}>Plan · Clinic Pro</div>
                <p style={{ fontSize: 13, color: '#B5D2DC', marginTop: 5 }}>5 doctors · 2 locations<br />Renewal 1 Feb 2027</p>
              </div>}
          <button className="it" onClick={signOut} style={{ marginTop: 14 }}><Icon name="ext" size={18} />Sign out</button>
          <Link to="/" className="it"><Icon name="globe" size={18} />View website</Link>
        </div>
      </aside>
      <div className="dmain">
        <div className="mobile-dash-top">
          <Link to="/"><Logo sub={kind === 'admin' ? 'Clinic Admin' : 'Patient'} size={34} /></Link>
          <div className="row g8 ac">
            <button className="icon-btn" onClick={signOut} aria-label="Sign out"><Icon name="ext" size={17} /></button>
          </div>
        </div>
        <div className="dtop">
          <div><h1>{title}</h1>{sub && <div className="sub">{sub}</div>}</div>
          <div className="row ac g12">
            <Link className="icon-btn" to={kind === 'admin' ? '/admin/notifications' : '/portal/messages'} aria-label="Notifications">
              <Icon name="bell" size={19} />{unreadN > 0 && <span className="bd" />}
            </Link>
            <span className="user-pill">
              <Avatar preset={kind === 'admin' ? 'sofia' : 'amelia'} size={34} clinician={kind === 'admin'} />
              <span>{user?.name || (kind === 'admin' ? 'Dr. Sofia Rahman' : 'Amelia Hart')}</span>
            </span>
          </div>
        </div>
        {children}
      </div>
      <nav className="bottom-nav" aria-label="Dashboard">
        {bottom.map(it => <NavLink key={it.to} to={it.to} end={it.end} className={({ isActive }) => isActive ? 'on' : ''}>
          <Icon name={it.icon} size={21} />{it.short || it.label}{badge(it) ? <span className="nb">{badge(it)}</span> : null}
        </NavLink>)}
      </nav>
    </div>
  )
}

export const PATIENT_ITEMS = [
  { section: 'My care' },
  { to: '/portal', end: true, icon: 'grid', label: 'Overview', bottom: true, short: 'Home' },
  { to: '/portal/appointments', icon: 'calendar', label: 'My Appointments', bottom: true, short: 'Visits' },
  { to: '/portal/records', icon: 'file', label: 'Medical Records', bottom: true, short: 'Records' },
  { to: '/portal/consultations', icon: 'video', label: 'Consultations', bottom: true, short: 'Video' },
  { section: 'Account' },
  { to: '/portal/billing', icon: 'card', label: 'Billing' },
  { to: '/portal/messages', icon: 'msg', label: 'Messages', badge: 'msg', bottom: true, short: 'Chat' },
  { to: '/portal/settings', icon: 'cog', label: 'Settings' },
]
export const ADMIN_ITEMS = [
  { section: 'Clinic' },
  { to: '/admin', end: true, icon: 'grid', label: 'Overview', bottom: true, short: 'Home' },
  { to: '/admin/appointments', icon: 'calendar', label: 'Appointments', badge: 12, bottom: true, short: 'Appts' },
  { to: '/admin/patients', icon: 'users', label: 'Patients', bottom: true, short: 'Patients' },
  { to: '/admin/calendar', icon: 'clock', label: 'Calendar', bottom: true, short: 'Calendar' },
  { section: 'Business' },
  { to: '/admin/services', icon: 'layers', label: 'Services' },
  { to: '/admin/finance', icon: 'chart', label: 'Finance', bottom: true, short: 'Finance' },
  { to: '/admin/website', icon: 'globe', label: 'Website' },
  { section: 'Inbox' },
  { to: '/admin/messages', icon: 'msg', label: 'Messages', badge: 'msg' },
  { to: '/admin/notifications', icon: 'bell', label: 'Notifications', badge: 'notif' },
  { to: '/admin/settings', icon: 'cog', label: 'Settings' },
]
