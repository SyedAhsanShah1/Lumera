import React, { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useStore, DOCTORS, CLINIC, doctorById, fmtDate, SLOT_TIMES, slotTaken } from '../store/store.jsx'
import { Icon, Avatar, Orb, Btn, Chip, IBox, Field, Confirm, Empty, StatusBadge } from '../components/ui.jsx'
import { Reveal } from '../components/chrome.jsx'

/* ---------------- helpers ---------------- */
const isoOf = d => {
  const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset())
  return x.toISOString().slice(0, 10)
}
function nextDays(n = 14) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() + i)
    return {
      iso: isoOf(d),
      dow: d.toLocaleDateString('en-GB', { weekday: 'short' }),
      dnum: d.getDate(),
      dmon: d.toLocaleDateString('en-GB', { month: 'short' }),
      label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : fmtDate(isoOf(d)),
    }
  })
}
function slotIsPast(dateIso, time) {
  if (dateIso !== isoOf(new Date())) return false
  const m = time.match(/(\d+):(\d+)\s(AM|PM)/)
  if (!m) return false
  let h = Number(m[1]) % 12; if (m[3] === 'PM') h += 12
  const t = new Date(); t.setHours(h, Number(m[2]), 0, 0)
  return t.getTime() <= Date.now() + 30 * 60000
}
/** taken for a specific doctor, or for every doctor when doctorId === 'any' */
function taken(store, doctorId, date, time, ignoreAptId) {
  if (slotIsPast(date, time)) return 'past'
  const check = id => {
    if (ignoreAptId) {
      const own = store.appointments.find(a => a.id === ignoreAptId)
      if (own && own.doctorId === id && own.date === date && own.time === time) return null
    }
    return slotTaken(store, id, date, time)
  }
  if (doctorId !== 'any') return check(doctorId)
  return DOCTORS.every(d => check(d.id)) ? 'booked' : null
}
function firstFreeDoctor(store, date, time) {
  return DOCTORS.find(d => !slotTaken(store, d.id, date, time)) || DOCTORS[0]
}
function DateStrip({ days, value, onChange, label }) {
  return (
    <div className="date-strip" role="group" aria-label={label || 'Choose a date'}>
      {days.map(d => (
        <button key={d.iso} type="button" aria-pressed={value === d.iso} aria-label={d.label}
          className={'date-cell' + (value === d.iso ? ' sel' : '')} onClick={() => onChange(d.iso)}>
          <div className="dow">{d.dow}</div>
          <div className="dnum">{d.dnum}</div>
          <div className="dmon">{d.dmon}</div>
        </button>
      ))}
    </div>
  )
}
function SlotGrid({ store, doctorId, date, value, onChange, ignoreAptId }) {
  const free = SLOT_TIMES.filter(t => !taken(store, doctorId, date, t, ignoreAptId)).length
  return (
    <>
      <p className="small muted" style={{ margin: '6px 0 12px' }}>
        Available times · {fmtDate(date)} · <b style={{ color: '#0B7F7C' }}>{free} slot{free === 1 ? '' : 's'} left</b>
        {doctorId === 'any' && ' across all doctors'}
      </p>
      <div className="slot-grid" role="group" aria-label={`Available times on ${fmtDate(date)}`}>
        {SLOT_TIMES.map(t => {
          const state = taken(store, doctorId, date, t, ignoreAptId)
          return (
            <button key={t} type="button" disabled={!!state} aria-pressed={value === t}
              aria-label={state ? `${t}, unavailable` : `Book at ${t}`}
              className={'slot' + (value === t ? ' sel' : '')} onClick={() => onChange(t)}>
              {t}
            </button>
          )
        })}
      </div>
      {free === 0 && <p className="small" style={{ color: '#C63B3B', fontWeight: 600, marginTop: 12 }}>No times left on this day — please pick another date above.</p>}
    </>
  )
}
function SummaryRows({ service, doctorLabel, date, time, type }) {
  return (
    <>
      <div className="kv"><span className="muted">Service</span><b>{service ? service.title : 'Choose a service'}</b></div>
      <div className="kv"><span className="muted">Doctor</span><b>{doctorLabel}</b></div>
      <div className="kv"><span className="muted">Date</span><b>{date ? fmtDate(date) : '—'}</b></div>
      <div className="kv"><span className="muted">Time</span><b>{time || '—'}{service && time ? ` · ${service.duration} min` : ''}</b></div>
      <div className="kv"><span className="muted">Type</span><b>{type === 'Video' ? 'Online (video)' : 'In-person'}</b></div>
      <div className="kv"><span className="muted">Fee</span><b>{service ? `$${service.price}.00` : '—'}</b></div>
    </>
  )
}

/* ---------------- Booking ---------------- */
export function Booking() {
  const store = useStore()
  const [params] = useSearchParams()
  const services = store.services.filter(s => s.active)
  const days = useMemo(() => nextDays(14), [])
  const preService = services.find(s => s.id === params.get('service'))
  const preDoctor = DOCTORS.find(d => d.id === params.get('doctor'))

  const [step, setStep] = useState(preService ? 2 : 1)
  const [serviceId, setServiceId] = useState(preService ? preService.id : null)
  const [doctorId, setDoctorId] = useState(preDoctor ? preDoctor.id : 'any')
  const [type, setType] = useState('In person')
  const [date, setDate] = useState(days[1].iso)
  const [time, setTime] = useState(null)
  const [details, setDetails] = useState(() => ({
    name: store.user?.role === 'patient' ? (store.user.name || '') : '',
    email: store.user?.role === 'patient' ? (store.user.email || '') : '',
    phone: '',
    reason: '',
  }))
  const [errors, setErrors] = useState({})
  const [done, setDone] = useState(null)

  const service = services.find(s => s.id === serviceId)
  const doctorLabel = doctorId === 'any'
    ? (time ? `${firstFreeDoctor(store, date, time).name} (first available)` : 'First available')
    : doctorById(doctorId).name

  const pickDate = iso => { setDate(iso); setTime(null) }
  const pickDoctor = id => { setDoctorId(id); setTime(null) }

  const validateDetails = () => {
    const e = {}
    if (details.name.trim().length < 2) e.name = 'Please enter your full name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim())) e.email = 'Enter a valid email for your confirmation.'
    if (details.phone.replace(/\D/g, '').length < 7) e.phone = 'Enter a phone number we can reach you on.'
    setErrors(e)
    return Object.keys(e).length === 0
  }
  const next = () => {
    if (step === 1 && !serviceId) { store.toast('Choose a service to continue.', 'err'); return }
    if (step === 3 && !time) { store.toast('Pick an available time to continue.', 'err'); return }
    if (step === 4) { confirm(); return }
    setStep(s => Math.min(4, s + 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const back = () => { setStep(s => Math.max(1, s - 1)); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const confirm = () => {
    if (!validateDetails()) { store.toast('Please fix the highlighted fields.', 'err'); return }
    const doc = doctorId === 'any' ? firstFreeDoctor(store, date, time) : doctorById(doctorId)
    const apt = store.addAppointment({
      patient: details.name.trim(),
      patientEmail: details.email.trim().toLowerCase(),
      doctorId: doc.id,
      serviceId,
      date, time, type,
      reason: details.reason.trim() || service.title,
    })
    store.setUser({ role: 'patient', name: details.name.trim(), email: details.email.trim().toLowerCase() })
    setDone(apt)
    store.toast(`You’re booked! Reference ${apt.ref}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const reset = () => {
    setDone(null); setStep(1); setServiceId(null); setDoctorId('any'); setType('In person')
    setDate(days[1].iso); setTime(null); setDetails(d => ({ ...d, reason: '' })); setErrors({})
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const setD = (k, v) => { setDetails(d => ({ ...d, [k]: v })); setErrors(e => ({ ...e, [k]: undefined })) }

  if (done) {
    const doc = doctorById(done.doctorId)
    const svc = store.services.find(s => s.id === done.serviceId)
    return (
      <section className="section" style={{ paddingTop: 44 }}>
        <div className="wrap-page" style={{ maxWidth: 860 }}>
          <Reveal>
            <div className="card" style={{ borderRadius: 32, overflow: 'hidden' }}>
              <div className="success-hero">
                <div className="success-ring"><Icon name="check" size={42} /></div>
                <span className="chip t"><span className="dot" aria-hidden="true" />Appointment {done.status.toLowerCase()}</span>
                <h1 className="disp" style={{ fontSize: 'clamp(34px,4.4vw,48px)', margin: '16px 0 10px' }}>You’re <span className="ser gt">booked!</span></h1>
                <p className="lead" style={{ fontSize: 16.5 }}>
                  {fmtDate(done.date)} · {done.time} with {doc.name}
                </p>
                <p className="small muted" style={{ marginTop: 8 }}>
                  Booking reference <b style={{ color: 'var(--text)', fontSize: 15 }}>{done.ref}</b> · Confirmation sent via email &amp; SMS to {done.patientEmail}
                </p>
              </div>
              <div style={{ padding: '0 34px 34px' }}>
                <div className="row ac g12 wrap" style={{ marginBottom: 8 }}>
                  <Avatar preset={doc.avatar} clinician size={56} />
                  <div>
                    <b style={{ display: 'block' }}>{doc.name}</b>
                    <span className="small muted">{doc.specialty} · {done.type === 'Video' ? 'Video room — join link in your portal' : CLINIC.address + ' · ' + done.room}</span>
                  </div>
                  <span style={{ marginLeft: 'auto' }}><StatusBadge status={done.status} /></span>
                </div>
                <SummaryRows service={svc} doctorLabel={doc.name} date={done.date} time={done.time} type={done.type} />
                {done.reason && <div className="kv"><span className="muted">Reason</span><b>{done.reason}</b></div>}
                <div className="row g12 wrap" style={{ marginTop: 26 }}>
                  <Btn to="/portal/appointments" variant="p" size="lg" arrow>View in patient portal</Btn>
                  <Btn to={`/manage?ref=${done.ref}`} variant="o" size="lg">Manage booking</Btn>
                  <Btn variant="g" size="lg" onClick={reset}>Add another booking</Btn>
                </div>
                <p className="disclaimer" style={{ marginTop: 18 }}>
                  You’re signed in to your patient portal as {done.patient}. Free rescheduling or cancellation up to 24 hours before your visit —
                  use Manage booking with reference {done.ref}. In an emergency, call 911.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    )
  }

  const stepNames = ['Service', 'Doctor', 'Date & time', 'Your details']
  return (
    <>
      <section className="page-hero">
        <div className="wrap-page rel">
          <Orb size={84} style={{ position: 'absolute', right: 30, top: 0, opacity: .85 }} />
          <Reveal>
            <span className="eyebrow">Appointment booking</span>
            <h1 className="disp">Book your <span className="ser gt">appointment</span></h1>
            <p className="lead" style={{ maxWidth: 620 }}>Four calm steps. Progress is always visible, pricing is upfront, and nothing is ever lost.</p>
          </Reveal>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 22 }}>
        <div className="wrap-page">
          <div className="steps-bar" aria-label={`Booking step ${step} of 4: ${stepNames[step - 1]}`}>
            {stepNames.map((name, i) => {
              const n = i + 1
              const cls = n === step ? 'on' : n < step ? 'done' : ''
              return (
                <button key={name} type="button" className={'step-pill ' + cls} aria-current={n === step ? 'step' : undefined}
                  onClick={() => { if (n < step) setStep(n) }} style={{ cursor: n < step ? 'pointer' : 'default', minHeight: 46 }}>
                  <span className="n">{n < step ? <Icon name="check" size={13} /> : n}</span>{name}
                </button>
              )
            })}
          </div>

          <div className="book-layout">
            <Reveal>
              <div className="card" style={{ padding: 32, borderRadius: 28 }}>
                {step === 1 && (
                  <>
                    <h2 className="disp" style={{ fontSize: 26, marginBottom: 6 }}>What do you <span className="ser gt">need</span>?</h2>
                    <p className="muted small" style={{ marginBottom: 22 }}>Pick a service — price and duration are shown upfront.</p>
                    <div className="pick-grid" role="group" aria-label="Choose a service">
                      {services.map((s, i) => (
                        <button key={s.id} type="button" aria-pressed={serviceId === s.id}
                          className={'pick' + (serviceId === s.id ? ' sel' : '')}
                          onClick={() => setServiceId(s.id)}>
                          <IBox icon={s.icon} tone={['', 'v', 'c', 'l'][i % 4]} />
                          <span>
                            <h4>{s.title}</h4>
                            <p>{s.desc}</p>
                            <span className="row g8 wrap" style={{ marginTop: 10 }}>
                              <Chip icon="clock">{s.duration} min</Chip>
                              <Chip tone="t">${s.price}</Chip>
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {step === 2 && (
                  <>
                    <h2 className="disp" style={{ fontSize: 26, marginBottom: 6 }}>Who would you like to <span className="ser gt">see</span>?</h2>
                    <p className="muted small" style={{ marginBottom: 20 }}>Choose a doctor, or take the first available slot.</p>
                    <p className="lab">Visit type</p>
                    <div className="tabs" role="group" aria-label="Visit type" style={{ marginBottom: 24 }}>
                      <button type="button" aria-pressed={type === 'In person'} className={type === 'In person' ? 'on' : ''} onClick={() => setType('In person')}>
                        In-person
                      </button>
                      <button type="button" aria-pressed={type === 'Video'} className={type === 'Video' ? 'on' : ''} onClick={() => setType('Video')}>
                        Online (video)
                      </button>
                    </div>
                    <div className="pick-grid" role="group" aria-label="Choose a doctor">
                      <button type="button" aria-pressed={doctorId === 'any'}
                        className={'pick' + (doctorId === 'any' ? ' sel' : '')} onClick={() => pickDoctor('any')}>
                        <IBox icon="zap" tone="v" />
                        <span>
                          <h4>First available</h4>
                          <p>Fastest appointment — we match you with the first doctor free at your chosen time.</p>
                          <span className="row g8 wrap" style={{ marginTop: 10 }}><Chip tone="v">Earliest slots</Chip></span>
                        </span>
                      </button>
                      {DOCTORS.map(d => (
                        <button key={d.id} type="button" aria-pressed={doctorId === d.id}
                          className={'pick' + (doctorId === d.id ? ' sel' : '')} onClick={() => pickDoctor(d.id)}>
                          <Avatar preset={d.avatar} clinician size={54} />
                          <span>
                            <h4>{d.name}</h4>
                            <p>{d.specialty} · {d.cred}</p>
                            <span className="row g8 wrap" style={{ marginTop: 10 }}>
                              <Chip tone="a"><Icon name="star" size={13} />{d.rating.toFixed(1)}</Chip>
                              <Chip tone="t">Next · {d.next}</Chip>
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {step === 3 && (
                  <>
                    <h2 className="disp" style={{ fontSize: 26, marginBottom: 6 }}>Choose a date <span className="ser gt">&amp; time</span></h2>
                    <p className="muted small" style={{ marginBottom: 20 }}>
                      Next 14 days · times shown in your local timezone
                      {doctorId !== 'any' ? ` · with ${doctorById(doctorId).name}` : ' · first available doctor'}
                    </p>
                    <DateStrip days={days} value={date} onChange={pickDate} />
                    <SlotGrid store={store} doctorId={doctorId} date={date} value={time} onChange={setTime} />
                    {time && (
                      <p className="small sb" style={{ color: '#0B7F7C', marginTop: 16 }}>
                        {fmtDate(date)} · {time} with {doctorLabel} · {type === 'Video' ? 'Online (video)' : 'In-person'}
                      </p>
                    )}
                  </>
                )}

                {step === 4 && (
                  <>
                    <h2 className="disp" style={{ fontSize: 26, marginBottom: 6 }}>Your <span className="ser gt">details</span></h2>
                    <p className="muted small" style={{ marginBottom: 22 }}>We’ll send your confirmation and join link (for video visits) to this email.</p>
                    <div className="col g16">
                      <div className="grid-2" style={{ gap: 14 }}>
                        <Field label="Full name" error={errors.name}>
                          <input className="inp" value={details.name} onChange={e => setD('name', e.target.value)} placeholder="Amelia Hart" autoComplete="name" aria-invalid={!!errors.name} />
                        </Field>
                        <Field label="Email" error={errors.email}>
                          <input className="inp" type="email" value={details.email} onChange={e => setD('email', e.target.value)} placeholder="you@example.com" autoComplete="email" aria-invalid={!!errors.email} />
                        </Field>
                      </div>
                      <Field label="Phone" error={errors.phone} hint="For reminders and same-day changes.">
                        <input className="inp" type="tel" value={details.phone} onChange={e => setD('phone', e.target.value)} placeholder="+1 (555) 014-2201" autoComplete="tel" aria-invalid={!!errors.phone} />
                      </Field>
                      <Field label="Reason for visit (optional)">
                        <textarea className="inp" style={{ minHeight: 86 }} value={details.reason} onChange={e => setD('reason', e.target.value)}
                          placeholder="Anything your doctor should know beforehand…" />
                      </Field>
                    </div>
                  </>
                )}

                <div className="row jb ac wrap g12" style={{ marginTop: 30 }}>
                  {step > 1
                    ? <Btn variant="o" onClick={back} icon="chl">Back</Btn>
                    : <Btn to="/services" variant="o">Browse services first</Btn>}
                  <Btn variant="p" size="lg" arrow onClick={next}
                    disabled={(step === 1 && !serviceId) || (step === 3 && !time)}>
                    {step === 4 ? 'Confirm booking' : 'Continue'}
                  </Btn>
                </div>
              </div>
            </Reveal>

            <Reveal delay={90}>
              <aside className="card summary-card" aria-label="Your booking summary">
                <h3>Your booking</h3>
                <p className="small muted" style={{ marginBottom: 10 }}>Updates as you choose — no surprises at the end.</p>
                {doctorId !== 'any' && (
                  <div className="row ac g12" style={{ margin: '6px 0 10px' }}>
                    <Avatar preset={doctorById(doctorId).avatar} clinician size={48} />
                    <div>
                      <b style={{ display: 'block', fontSize: 14.5 }}>{doctorById(doctorId).name}</b>
                      <span className="small muted">{doctorById(doctorId).specialty}</span>
                    </div>
                  </div>
                )}
                <SummaryRows service={service} doctorLabel={doctorLabel} date={date} time={time} type={type} />
                <div className="tabs" role="group" aria-label="Visit type" style={{ margin: '18px 0 6px', width: '100%' }}>
                  <button type="button" aria-pressed={type === 'In person'} className={type === 'In person' ? 'on' : ''} style={{ flex: 1 }} onClick={() => setType('In person')}>In-person</button>
                  <button type="button" aria-pressed={type === 'Video'} className={type === 'Video' ? 'on' : ''} style={{ flex: 1 }} onClick={() => setType('Video')}>Online</button>
                </div>
                <p className="disclaimer" style={{ marginTop: 14 }}>
                  <Icon name="lock" size={12} /> Secure &amp; encrypted · Free cancellation up to 24h before ·
                  Confirmation by email &amp; SMS. Questions? <a href={`tel:${CLINIC.phone}`} className="b" style={{ color: '#0B7F7C' }}>{CLINIC.phone}</a>
                </p>
              </aside>
            </Reveal>
          </div>
        </div>
      </section>
    </>
  )
}

/* ---------------- Manage booking ---------------- */
export function ManageBooking() {
  const store = useStore()
  const [params] = useSearchParams()
  const days = useMemo(() => nextDays(14), [])
  const [ref, setRef] = useState(params.get('ref') || '')
  const [email, setEmail] = useState(store.user?.role === 'patient' ? (store.user.email || '') : '')
  const [foundId, setFoundId] = useState(null)
  const [searched, setSearched] = useState(false)
  const [errors, setErrors] = useState({})
  const [rescheduling, setRescheduling] = useState(false)
  const [newDate, setNewDate] = useState(days[1].iso)
  const [newTime, setNewTime] = useState(null)
  const [cancelOpen, setCancelOpen] = useState(false)

  const apt = foundId ? store.appointments.find(a => a.id === foundId) : null
  const myBookings = store.user?.role === 'patient'
    ? store.appointments.filter(a =>
        (store.user.email && a.patientEmail?.toLowerCase() === store.user.email.toLowerCase()) ||
        a.patient === store.user.name)
    : []

  const lookup = () => {
    const e = {}
    if (!ref.trim()) e.ref = 'Enter your booking reference (e.g. LM-123456).'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) e.email = 'Enter the email used for the booking.'
    setErrors(e)
    if (Object.keys(e).length) return
    const hit = store.appointments.find(a =>
      a.ref.toLowerCase() === ref.trim().toLowerCase() &&
      a.patientEmail?.toLowerCase() === email.trim().toLowerCase())
    setSearched(true)
    setRescheduling(false); setNewTime(null)
    if (hit) { setFoundId(hit.id); store.toast(`Booking ${hit.ref} found.`) }
    else { setFoundId(null); store.toast('No booking matches that reference and email.', 'err') }
  }
  const openBooking = a => {
    setFoundId(a.id); setRef(a.ref); setEmail(a.patientEmail || ''); setSearched(true)
    setRescheduling(false); setNewTime(null); setErrors({})
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const confirmReschedule = () => {
    if (!apt || !newTime) { store.toast('Pick a new date and time first.', 'err'); return }
    store.updateAppointment(apt.id, { date: newDate, time: newTime, status: apt.status === 'Cancelled' ? 'Pending' : apt.status })
    setRescheduling(false); setNewTime(null)
    store.toast(`Rescheduled to ${fmtDate(newDate)} · ${newTime}. Confirmation sent.`)
  }
  const confirmCancel = () => {
    if (!apt) return
    store.updateAppointment(apt.id, { status: 'Cancelled' })
    setCancelOpen(false); setRescheduling(false)
    store.toast(`Booking ${apt.ref} cancelled. We hope to see you soon.`)
  }

  const doc = apt ? doctorById(apt.doctorId) : null
  const svc = apt ? store.services.find(s => s.id === apt.serviceId) : null
  const canChange = apt && apt.status !== 'Cancelled' && apt.status !== 'Completed'

  return (
    <>
      <section className="page-hero">
        <div className="wrap-page rel">
          <Orb size={84} violet style={{ position: 'absolute', right: 30, top: 0, opacity: .85 }} />
          <Reveal>
            <span className="eyebrow">Manage booking</span>
            <h1 className="disp">Reschedule in <span className="ser gt">two taps</span></h1>
            <p className="lead" style={{ maxWidth: 620 }}>Enter your booking reference and email to view, move or cancel your appointment — free up to 24 hours before.</p>
          </Reveal>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 22 }}>
        <div className="wrap-page">
          <div className="book-layout">
            <div className="col g20">
              <Reveal>
                <div className="card" style={{ padding: 32, borderRadius: 28 }}>
                  <h2 className="disp" style={{ fontSize: 24, marginBottom: 18 }}>Find your <span className="ser gt">booking</span></h2>
                  <div className="col g16">
                    <div className="grid-2" style={{ gap: 14 }}>
                      <Field label="Booking reference" error={errors.ref}>
                        <input className="inp" value={ref} onChange={e => { setRef(e.target.value); setErrors(x => ({ ...x, ref: undefined })) }}
                          placeholder="LM-123456" autoComplete="off" aria-invalid={!!errors.ref} />
                      </Field>
                      <Field label="Email used for booking" error={errors.email}>
                        <input className="inp" type="email" value={email} onChange={e => { setEmail(e.target.value); setErrors(x => ({ ...x, email: undefined })) }}
                          placeholder="you@example.com" autoComplete="email" aria-invalid={!!errors.email} />
                      </Field>
                    </div>
                    <div className="row g12 wrap">
                      <Btn variant="p" size="lg" arrow onClick={lookup}>Find booking</Btn>
                      <Btn to="/book" variant="o" size="lg">Book a new appointment</Btn>
                    </div>
                    <p className="disclaimer">Your reference is in your confirmation email and SMS. Demo tip: book an appointment first, then manage it here with the reference shown.</p>
                  </div>
                </div>
              </Reveal>

              {searched && !apt && (
                <Reveal>
                  <div className="card" style={{ borderRadius: 28 }}>
                    <Empty icon="search" title="No booking found"
                      body="Check the reference and email match your confirmation exactly. If you booked by phone, call us and we’ll sort it out." />
                    <div className="row jc g12 wrap" style={{ paddingBottom: 28 }}>
                      <a className="btn o" href={`tel:${CLINIC.phone}`}><Icon name="phone" size={16} />{CLINIC.phone}</a>
                      <Btn to="/contact" variant="p">Message the care team</Btn>
                    </div>
                  </div>
                </Reveal>
              )}

              {apt && (
                <Reveal>
                  <div className="card" style={{ padding: 32, borderRadius: 28 }}>
                    <div className="row jb ac wrap g12" style={{ marginBottom: 8 }}>
                      <div className="row ac g12">
                        <Avatar preset={doc.avatar} clinician size={58} />
                        <div>
                          <h2 className="disp" style={{ fontSize: 23 }}>{svc ? svc.title : 'Appointment'}</h2>
                          <p className="small muted">{doc.name} · {doc.specialty} · Ref {apt.ref}</p>
                        </div>
                      </div>
                      <StatusBadge status={apt.status} />
                    </div>
                    <SummaryRows service={svc} doctorLabel={doc.name} date={apt.date} time={apt.time} type={apt.type} />
                    <div className="kv"><span className="muted">Patient</span><b>{apt.patient}</b></div>
                    <div className="kv"><span className="muted">Where</span><b>{apt.type === 'Video' ? 'Video room — join from your portal' : `${CLINIC.address} · ${apt.room || 'Room 204'}`}</b></div>
                    {apt.reason && <div className="kv"><span className="muted">Reason</span><b>{apt.reason}</b></div>}

                    {canChange ? (
                      <>
                        {!rescheduling ? (
                          <div className="row g12 wrap" style={{ marginTop: 24 }}>
                            <Btn variant="p" size="lg" icon="calendar" onClick={() => { setRescheduling(true); setNewDate(apt.date >= days[0].iso && apt.date <= days[13].iso ? apt.date : days[1].iso); setNewTime(null) }}>
                              Reschedule
                            </Btn>
                            {apt.type === 'Video' && <Btn to={`/visit/${apt.id}`} variant="v" size="lg" icon="video">Join video visit</Btn>}
                            <Btn variant="o" size="lg" onClick={() => setCancelOpen(true)}>Cancel visit</Btn>
                          </div>
                        ) : (
                          <div style={{ marginTop: 26, borderTop: '1px solid var(--line)', paddingTop: 24 }}>
                            <h3 className="disp" style={{ fontSize: 20, marginBottom: 4 }}>Choose a new <span className="ser gt">time</span></h3>
                            <p className="small muted" style={{ marginBottom: 16 }}>
                              Currently {fmtDate(apt.date)} · {apt.time} with {doc.name}
                            </p>
                            <DateStrip days={days} value={newDate} onChange={iso => { setNewDate(iso); setNewTime(null) }} label="Choose a new date" />
                            <SlotGrid store={store} doctorId={apt.doctorId} date={newDate} value={newTime} onChange={setNewTime} ignoreAptId={apt.id} />
                            <div className="row g12 wrap" style={{ marginTop: 22 }}>
                              <Btn variant="p" size="lg" arrow disabled={!newTime} onClick={confirmReschedule}>Confirm new time</Btn>
                              <Btn variant="o" size="lg" onClick={() => { setRescheduling(false); setNewTime(null) }}>Keep current time</Btn>
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="row g12 wrap" style={{ marginTop: 24 }}>
                        <p className="small muted" style={{ width: '100%' }}>
                          {apt.status === 'Cancelled'
                            ? 'This booking was cancelled. You can book a new appointment any time — same-week slots are open.'
                            : 'This visit is complete. Your summary and results are in your patient portal.'}
                        </p>
                        <Btn to="/book" variant="p" arrow>Book a new appointment</Btn>
                        <Btn to="/portal/appointments" variant="o">Open patient portal</Btn>
                      </div>
                    )}
                  </div>
                </Reveal>
              )}
            </div>

            <Reveal delay={90}>
              <aside className="card summary-card" aria-label="Your bookings">
                {store.user?.role === 'patient' ? (
                  <>
                    <h3>Your bookings</h3>
                    <p className="small muted" style={{ marginBottom: 14 }}>Signed in as {store.user.name}. Tap a booking to manage it.</p>
                    {myBookings.length === 0 ? (
                      <>
                        <p className="muted small" style={{ lineHeight: 1.6, marginBottom: 16 }}>No bookings under this account yet.</p>
                        <Btn to="/book" variant="p" arrow>Book an appointment</Btn>
                      </>
                    ) : (
                      <div className="col g10">
                        {myBookings.slice(0, 6).map(a => {
                          const d = doctorById(a.doctorId)
                          const s = store.services.find(x => x.id === a.serviceId)
                          return (
                            <button key={a.id} type="button" onClick={() => openBooking(a)}
                              aria-pressed={foundId === a.id}
                              style={{ textAlign: 'left', padding: '14px 16px', borderRadius: 16, border: foundId === a.id ? '2px solid var(--teal)' : '1.5px solid var(--line)', background: foundId === a.id ? '#F0FBF8' : '#fff', minHeight: 64 }}>
                              <span className="row jb ac g10">
                                <b style={{ fontSize: 14 }}>{s ? s.title : 'Appointment'}</b>
                                <StatusBadge status={a.status} />
                              </span>
                              <span className="small muted" style={{ display: 'block', marginTop: 3 }}>
                                {fmtDate(a.date)} · {a.time} · {d.name} · {a.ref}
                              </span>
                            </button>
                          )
                        })}
                        <Btn to="/portal/appointments" variant="o" size="sm">View all in portal</Btn>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    <h3>Need a hand?</h3>
                    <p className="small muted" style={{ lineHeight: 1.65, marginBottom: 16 }}>
                      Sign in to your patient portal to see all your bookings in one place, or call us and we’ll move things for you.
                    </p>
                    <div className="col g10">
                      <Btn to="/signin" variant="d" arrow>Sign in to portal</Btn>
                      <a className="btn o" href={`tel:${CLINIC.phone}`}><Icon name="phone" size={16} />{CLINIC.phone}</a>
                      <p className="disclaimer">Urgent line 24/7 · {CLINIC.urgent}. In an emergency dial 911.</p>
                    </div>
                  </>
                )}
              </aside>
            </Reveal>
          </div>
        </div>
      </section>
      <Confirm open={cancelOpen} onClose={() => setCancelOpen(false)} onConfirm={confirmCancel} danger
        title="Cancel this visit?"
        body={apt ? `${svc ? svc.title : 'Your appointment'} with ${doc.name} on ${fmtDate(apt.date)} at ${apt.time} will be cancelled. This is free, and you can rebook any time.` : ''}
        confirmLabel="Yes, cancel visit" />
    </>
  )
}
