import React, { Suspense, lazy, useEffect } from 'react'
import { Routes, Route, Navigate, Link } from 'react-router-dom'
import { PublicLayout, RequireAuth, ScrollTop } from './components/chrome.jsx'
import { Btn, Orb } from './components/ui.jsx'

// Route-level code splitting: portal/admin/telehealth never load on the public homepage.
const page = (mod, name) => {
  const C = lazy(() => mod().then(m => ({ default: m[name] })))
  return <Suspense fallback={<PageFallback />}><C /></Suspense>
}
// Stable module promises so each area is one chunk
const pubP = () => import('./pages/Public.jsx')
const bookP = () => import('./pages/Booking.jsx')
const portalP = () => import('./pages/Portal.jsx')
const adminP = () => import('./pages/Admin.jsx')

function PageFallback() {
  return (
    <div className="wrap-page" style={{ padding: '60px 28px', minHeight: '70vh' }} aria-busy="true">
      <div className="skel" style={{ width: 220, height: 18, marginBottom: 20 }} />
      <div className="skel" style={{ width: 'min(620px,90%)', height: 54, marginBottom: 16 }} />
      <div className="skel" style={{ width: 'min(480px,80%)', height: 22, marginBottom: 40 }} />
      <div className="grid-3">
        {[0, 1, 2].map(i => <div key={i} className="skel" style={{ height: 210 }} />)}
      </div>
    </div>
  )
}
function DashFallback() {
  return (
    <div style={{ minHeight: '100vh', background: '#F3F7F8', padding: 32 }} aria-busy="true">
      <div className="skel" style={{ width: 300, height: 34, marginBottom: 26 }} />
      <div className="kpi-grid">{[0, 1, 2, 3].map(i => <div key={i} className="skel" style={{ height: 118 }} />)}</div>
      <div className="skel" style={{ height: 320 }} />
    </div>
  )
}
const dash = (mod, name) => {
  const C = lazy(() => mod().then(m => ({ default: m[name] })))
  return <Suspense fallback={<DashFallback />}><C /></Suspense>
}

function NotFound() {
  return (
    <section className="section wrap-page tc" style={{ position: 'relative' }}>
      <Orb size={90} style={{ margin: '0 auto 24px' }} />
      <h1 className="disp" style={{ fontSize: 'clamp(40px,6vw,64px)' }}>This page took a <span className="ser gt">wrong turn</span></h1>
      <p className="lead" style={{ margin: '18px auto 30px', maxWidth: 480 }}>The page you’re looking for doesn’t exist — but great care is one click away.</p>
      <div className="row g12 jc wrap"><Btn to="/" variant="p" size="lg" arrow>Back home</Btn><Btn to="/book" variant="o" size="lg">Book an appointment</Btn></div>
    </section>
  )
}

export default function App() {
  // Prefetch the most likely next areas when the browser is idle.
  useEffect(() => {
    const idle = window.requestIdleCallback || (cb => setTimeout(cb, 1800))
    const id = idle(() => { bookP().catch(() => {}) })
    return () => { if (window.cancelIdleCallback) window.cancelIdleCallback(id) }
  }, [])
  return (
    <>
      <ScrollTop />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={page(pubP, 'Home')} />
          <Route path="services" element={page(pubP, 'Services')} />
          <Route path="services/:id" element={page(pubP, 'ServiceDetail')} />
          <Route path="doctors" element={page(pubP, 'Doctors')} />
          <Route path="doctors/:id" element={page(pubP, 'DoctorProfile')} />
          <Route path="about" element={page(pubP, 'About')} />
          <Route path="telehealth" element={page(pubP, 'TelehealthPage')} />
          <Route path="contact" element={page(pubP, 'Contact')} />
          <Route path="book" element={page(bookP, 'Booking')} />
          <Route path="manage" element={page(bookP, 'ManageBooking')} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="signin" element={<Suspense fallback={<DashFallback />}><AuthPage /></Suspense>} />
        <Route path="visit/:aptId" element={<RequireAuth role="patient"><Suspense fallback={<DashFallback />}><VisitPage /></Suspense></RequireAuth>} />
        <Route path="portal" element={<RequireAuth role="patient">{dash(portalP, 'PortalOverview')}</RequireAuth>} />
        <Route path="portal/appointments" element={<RequireAuth role="patient">{dash(portalP, 'PortalAppointments')}</RequireAuth>} />
        <Route path="portal/records" element={<RequireAuth role="patient">{dash(portalP, 'PortalRecords')}</RequireAuth>} />
        <Route path="portal/consultations" element={<RequireAuth role="patient">{dash(portalP, 'PortalConsultations')}</RequireAuth>} />
        <Route path="portal/billing" element={<RequireAuth role="patient">{dash(portalP, 'PortalBilling')}</RequireAuth>} />
        <Route path="portal/messages" element={<RequireAuth role="patient">{dash(portalP, 'PortalMessages')}</RequireAuth>} />
        <Route path="portal/settings" element={<RequireAuth role="patient">{dash(portalP, 'PortalSettings')}</RequireAuth>} />
        <Route path="admin" element={<RequireAuth role="admin">{dash(adminP, 'AdminOverview')}</RequireAuth>} />
        <Route path="admin/appointments" element={<RequireAuth role="admin">{dash(adminP, 'AdminAppointments')}</RequireAuth>} />
        <Route path="admin/patients" element={<RequireAuth role="admin">{dash(adminP, 'AdminPatients')}</RequireAuth>} />
        <Route path="admin/calendar" element={<RequireAuth role="admin">{dash(adminP, 'AdminCalendar')}</RequireAuth>} />
        <Route path="admin/services" element={<RequireAuth role="admin">{dash(adminP, 'AdminServices')}</RequireAuth>} />
        <Route path="admin/finance" element={<RequireAuth role="admin">{dash(adminP, 'AdminFinance')}</RequireAuth>} />
        <Route path="admin/website" element={<RequireAuth role="admin">{dash(adminP, 'AdminWebsite')}</RequireAuth>} />
        <Route path="admin/messages" element={<RequireAuth role="admin">{dash(adminP, 'AdminMessages')}</RequireAuth>} />
        <Route path="admin/notifications" element={<RequireAuth role="admin">{dash(adminP, 'AdminNotifications')}</RequireAuth>} />
        <Route path="admin/settings" element={<RequireAuth role="admin">{dash(adminP, 'AdminSettings')}</RequireAuth>} />
      </Routes>
    </>
  )
}
const AuthPage = lazy(() => import('./pages/Auth.jsx').then(m => ({ default: m.SignIn })))
const VisitPage = lazy(() => import('./pages/TelehealthRoom.jsx').then(m => ({ default: m.TelehealthRoom })))
