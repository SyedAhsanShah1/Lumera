import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore, DOCTORS, doctorById, PATIENTS, CLINIC, fmtDate, fmtDateShort, SLOT_TIMES } from '../store/store.jsx'
import { Icon, Logo, Avatar, Btn, Chip, IBox, Stars, StatusBadge, Toggle, Field, Modal, Confirm, Empty, AreaChart, BarChart, Donut, Kpi } from '../components/ui.jsx'
import { DashLayout, ADMIN_ITEMS } from '../components/chrome.jsx'

/* ---------- helpers ---------- */
const pad = n => String(n).padStart(2, '0')
const isoOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const todayISO = () => isoOf(new Date())
const money = n => '$' + Math.round(n).toLocaleString('en-US')
const avatarFor = name => (PATIENTS.find(p => p.name === name) || {}).avatar || 'amelia'
const svcOf = (services, id) => services.find(s => s.id === id) || { title: id, price: 0, duration: 30, icon: 'steth' }
const byTime = (a, b) => (a.date + a.time).localeCompare(b.date + b.time)

function downloadCSV(filename, rows) {
  const esc = v => `"${String(v ?? '').replace(/"/g, '""')}"`
  const blob = new Blob([rows.map(r => r.map(esc).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 800)
}

function SearchBox({ value, onChange, placeholder, label }) {
  return (
    <div className="sbox" style={{ flex: 1, minWidth: 210 }}>
      <Icon name="search" size={17} />
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} aria-label={label || placeholder} />
      {value && <button type="button" onClick={() => onChange('')} aria-label="Clear search" style={{ display: 'grid', placeItems: 'center' }}><Icon name="x" size={15} /></button>}
    </div>
  )
}

function ApptActions({ a, compact }) {
  const { updateAppointment, toast } = useStore()
  const [confirmCancel, setConfirmCancel] = useState(false)
  const act = (status, msg) => { updateAppointment(a.id, { status }); toast(msg) }
  if (['Completed', 'Cancelled'].includes(a.status)) return <span className="muted small">—</span>
  return (
    <span className="row-actions">
      {a.status === 'Pending' && <button className="mini-btn" onClick={() => act('Confirmed', `Confirmed ${a.patient} · ${fmtDateShort(a.date)} ${a.time}`)}><Icon name="check" size={13} />Confirm</button>}
      {a.status === 'Confirmed' && <button className="mini-btn violet" onClick={() => act('Checked-in', `${a.patient} checked in`)}>Check in</button>}
      {a.status === 'Checked-in' && <button className="mini-btn" onClick={() => act('Completed', `Visit completed for ${a.patient}`)}><Icon name="check" size={13} />Complete</button>}
      {a.status === 'Pending' && !compact && <button className="mini-btn danger" onClick={() => act('Cancelled', `Request declined for ${a.patient}`)}>Decline</button>}
      {a.status !== 'Pending' && <button className="mini-btn ghost" onClick={() => setConfirmCancel(true)}>Cancel</button>}
      <Confirm open={confirmCancel} onClose={() => setConfirmCancel(false)} danger confirmLabel="Cancel appointment"
        title="Cancel this appointment?"
        body={`${a.patient} · ${fmtDate(a.date)} at ${a.time} with ${doctorById(a.doctorId).name}. The patient will see the cancellation in their portal.`}
        onConfirm={() => { setConfirmCancel(false); act('Cancelled', `Cancelled ${a.patient} · ${fmtDateShort(a.date)} ${a.time}`) }} />
    </span>
  )
}

const NOTIF_ICON = { checkin: 'check', booking: 'calendar', payment: 'card', record: 'file', message: 'msg' }

/* ================= Overview ================= */
export function AdminOverview() {
  const s = useStore()
  const today = todayISO()
  const todays = s.appointments.filter(a => a.date === today && a.status !== 'Cancelled').sort(byTime)
  const pending = s.appointments.filter(a => a.status === 'Pending').sort(byTime)
  const now = new Date()
  const revenueMonth = s.invoices.filter(i => i.status === 'Paid' && i.date.slice(0, 7) === today.slice(0, 7)).reduce((t, i) => t + i.amount, 0)
  const revenueAllPaid = s.invoices.filter(i => i.status === 'Paid').reduce((t, i) => t + i.amount, 0)
  const newPatients = PATIENTS.filter(p => Number(p.since) >= now.getFullYear() - 1).length
  const mix = useMemo(() => {
    const live = s.appointments.filter(a => a.status !== 'Cancelled')
    const follow = live.filter(a => a.serviceId === 'followup').length
    const video = live.filter(a => a.serviceId !== 'followup' && a.type === 'Video').length
    const inPerson = Math.max(live.length - follow - video, 0)
    const total = Math.max(live.length, 1)
    return [
      { label: 'In person', value: Math.round(inPerson / total * 100), color: '#0FA3A0' },
      { label: 'Video', value: Math.round(video / total * 100), color: '#7B6CF6' },
      { label: 'Follow-up', value: Math.round(follow / total * 100), color: '#FF7A5C' },
    ]
  }, [s.appointments])

  return (
    <DashLayout kind="admin" items={ADMIN_ITEMS} title="Clinic overview"
      sub={`${now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} · ${todays.length} appointment${todays.length === 1 ? '' : 's'} today · ${pending.length} awaiting response`}>
      <div className="kpi-grid">
        <Kpi label="Today's appointments" value={todays.length} delta="+4 vs yesterday" icon="calendar" spark={[4, 6, 5, 8, 7, 9, todays.length + 4]} />
        <Kpi label="Revenue this month" value={money(revenueMonth || revenueAllPaid)} delta="+14.8% vs last month" icon="dollar" tone="v" spark={[18, 22, 20, 27, 25, 31, 36]} />
        <Kpi label="New patients" value={newPatients} delta="+5.7% this quarter" icon="users" spark={[2, 3, 3, 4, 5, 5, 7]} />
        <Kpi label="Average rating" value="4.9" delta="2,310 verified reviews" icon="star" tone="c" spark={[46, 47, 47, 48, 48, 49, 49]} />
      </div>

      <div className="dash-grid" style={{ marginBottom: 20 }}>
        <section className="pan" aria-label="Appointment analytics">
          <div className="pan-head">
            <div><h3>Appointments — last 12 weeks</h3><div className="sub">Bookings vs. completed visits across all doctors</div></div>
            <Chip tone="t" icon="trend">Live analytics</Chip>
          </div>
          <AreaChart data={[64, 72, 68, 80, 76, 88, 84, 94, 90, 102, 98, 112]}
            labels={['W1', '', 'W3', '', 'W5', '', 'W7', '', 'W9', '', 'W11', '']} />
          <div className="row g16 wrap" style={{ marginTop: 8 }}>
            <span className="small muted"><b style={{ color: 'var(--text)' }}>112</b> bookings this week</span>
            <span className="small muted"><b style={{ color: 'var(--text)' }}>{s.appointments.filter(a => a.status === 'Completed').length}</b> completed in demo data</span>
            <Link to="/admin/appointments" className="small b" style={{ color: '#0B7F7C' }}>Manage appointments →</Link>
          </div>
        </section>

        <section className="pan" aria-label="Visit mix">
          <div className="pan-head"><div><h3>Visit mix</h3><div className="sub">How patients are seen</div></div></div>
          <Donut segments={mix} center={s.appointments.filter(a => a.status !== 'Cancelled').length} sub="visits" />
          <div style={{ marginTop: 16 }}><Stars n={5} /> <span className="small muted">4.9 / 5 patient satisfaction</span></div>
        </section>
      </div>

      <div className="dash-grid">
        <section className="pan" aria-label="Today's schedule">
          <div className="pan-head">
            <div><h3>Today's schedule</h3><div className="sub">{fmtDate(today)} · {CLINIC.address}</div></div>
            <Btn to="/admin/calendar" variant="o" size="sm" icon="calendar">View calendar</Btn>
          </div>
          {todays.length === 0 ? <Empty icon="calendar" title="Nothing scheduled today" body="New bookings will appear here as patients book online." /> :
            todays.map(a => (
              <div className="appt-row" key={a.id}>
                <div className="appt-when"><div className="d">{a.time.split(' ')[0]}</div><div className="t">{a.time.split(' ')[1]} · {a.type}</div></div>
                <Avatar preset={avatarFor(a.patient)} size={44} />
                <div className="f1" style={{ minWidth: 150 }}>
                  <div className="b">{a.patient}</div>
                  <div className="small muted">{svcOf(s.services, a.serviceId).title} · {doctorById(a.doctorId).name} · {a.room}</div>
                </div>
                <StatusBadge status={a.status} />
                <ApptActions a={a} compact />
              </div>
            ))}
        </section>

        <div className="col g20">
          <section className="pan" aria-label="Pending requests">
            <div className="pan-head">
              <div><h3>Pending requests</h3><div className="sub">Awaiting your response</div></div>
              {pending.length > 0 && <Chip tone="a">{pending.length} new</Chip>}
            </div>
            {pending.length === 0 ? <Empty icon="check" title="All caught up" body="No booking requests are waiting for a response." /> :
              pending.map(a => (
                <div className="appt-row" key={a.id}>
                  <Avatar preset={avatarFor(a.patient)} size={42} />
                  <div className="f1" style={{ minWidth: 140 }}>
                    <div className="b">{a.patient}</div>
                    <div className="small muted">{svcOf(s.services, a.serviceId).title} · {fmtDateShort(a.date)} · {a.time} · {doctorById(a.doctorId).name}</div>
                  </div>
                  <ApptActions a={a} />
                </div>
              ))}
          </section>

          <section className="pan" aria-label="Recent notifications">
            <div className="pan-head">
              <div><h3>Recent activity</h3><div className="sub">Requests, payments, messages</div></div>
              <Link to="/admin/notifications" className="small b" style={{ color: '#0B7F7C' }}>View all →</Link>
            </div>
            {s.notifications.slice(0, 4).map(n => (
              <div className="row g12 ac" key={n.id} style={{ padding: '10px 0', borderBottom: '1px solid #EDF2F4' }}>
                <IBox icon={NOTIF_ICON[n.kind] || 'bell'} tone={n.read ? 'l' : ''} small />
                <div className="f1" style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: n.read ? 500 : 700 }}>{n.text}</div>
                  <div className="small muted">{n.time}</div>
                </div>
                {!n.read && <span className="dot" aria-label="Unread" />}
              </div>
            ))}
          </section>
        </div>
      </div>
    </DashLayout>
  )
}

/* ================= Appointments ================= */
const APPT_TABS = ['All', 'Pending', 'Confirmed', 'Checked-in', 'Completed', 'Cancelled']
export function AdminAppointments() {
  const s = useStore()
  const [q, setQ] = useState('')
  const [tab, setTab] = useState('All')
  const [doctor, setDoctor] = useState('all')
  const counts = useMemo(() => {
    const c = { All: s.appointments.length }
    APPT_TABS.slice(1).forEach(t => { c[t] = s.appointments.filter(a => a.status === t).length })
    return c
  }, [s.appointments])
  const rows = s.appointments
    .filter(a => tab === 'All' || a.status === tab)
    .filter(a => doctor === 'all' || a.doctorId === doctor)
    .filter(a => {
      const hay = `${a.patient} ${doctorById(a.doctorId).name} ${svcOf(s.services, a.serviceId).title} ${a.ref} ${a.reason || ''}`.toLowerCase()
      return hay.includes(q.trim().toLowerCase())
    })
    .sort(byTime)

  const exportCSV = () => {
    downloadCSV('lumera-appointments.csv', [
      ['Reference', 'Patient', 'Doctor', 'Service', 'Date', 'Time', 'Type', 'Status', 'Reason', 'Room'],
      ...rows.map(a => [a.ref, a.patient, doctorById(a.doctorId).name, svcOf(s.services, a.serviceId).title, a.date, a.time, a.type, a.status, a.reason || '', a.room]),
    ])
    s.toast(`Exported ${rows.length} appointment${rows.length === 1 ? '' : 's'} to CSV`)
  }

  return (
    <DashLayout kind="admin" items={ADMIN_ITEMS} title="Appointments"
      sub={`${counts.Pending} awaiting response · changes reflect instantly in the patient portal`}>
      <div className="row g8 wrap" style={{ marginBottom: 16 }} aria-label="Appointment counts">
        {APPT_TABS.map(t => (
          <button key={t} type="button" onClick={() => setTab(t)} aria-pressed={tab === t}>
            <Chip tone={tab === t ? 't' : ''}>{t} · {counts[t]}</Chip>
          </button>
        ))}
      </div>
      <section className="pan">
        <div className="row g12 wrap ac" style={{ marginBottom: 18 }}>
          <SearchBox value={q} onChange={setQ} placeholder="Search patient, doctor, service or reference…" />
          <div className="tabs" role="tablist" aria-label="Filter by status">
            {APPT_TABS.map(t => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}
          </div>
          <label className="row ac g8 small sb muted">Doctor
            <select className="inp" style={{ width: 'auto', minHeight: 46 }} value={doctor} onChange={e => setDoctor(e.target.value)} aria-label="Filter by doctor">
              <option value="all">All doctors</option>
              {DOCTORS.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </label>
          <Btn variant="o" size="sm" icon="dl" onClick={exportCSV}>Export CSV</Btn>
        </div>

        {rows.length === 0 ? <Empty icon="search" title="No appointments match" body="Try a different search, status or doctor filter." /> : (
          <div className="tbl-wrap"><table className="tbl">
            <thead><tr><th>Patient</th><th>Doctor</th><th>Service</th><th>Date &amp; time</th><th>Type</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {rows.map(a => (
                <tr key={a.id}>
                  <td className="n"><span className="row ac g10"><Avatar preset={avatarFor(a.patient)} size={36} />
                    <span>{a.patient}<span className="small muted" style={{ display: 'block', fontWeight: 500 }}>{a.ref}{a.reason ? ` · ${a.reason}` : ''}</span></span></span></td>
                  <td>{doctorById(a.doctorId).name}<span className="small muted" style={{ display: 'block' }}>{doctorById(a.doctorId).specialty}</span></td>
                  <td>{svcOf(s.services, a.serviceId).title}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{fmtDateShort(a.date)}<span className="small muted" style={{ display: 'block' }}>{a.time} · {a.room}</span></td>
                  <td><Chip tone={a.type === 'Video' ? 'v' : 't'} icon={a.type === 'Video' ? 'video' : 'pin'}>{a.type}</Chip></td>
                  <td><StatusBadge status={a.status} /></td>
                  <td><ApptActions a={a} /></td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
        <p className="small muted" style={{ marginTop: 14 }}>Showing {rows.length} of {s.appointments.length} appointments. Confirming, checking in or cancelling updates the patient's portal immediately.</p>
      </section>
    </DashLayout>
  )
}

/* ================= Patients ================= */
export function AdminPatients() {
  const s = useStore()
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(null)
  const today = todayISO()
  const nextFor = name => s.appointments.filter(a => a.patient === name && a.date >= today && !['Cancelled', 'Completed'].includes(a.status)).sort(byTime)[0]
  const list = PATIENTS.filter(p => `${p.name} ${p.email} ${p.plan} ${p.conditions.join(' ')}`.toLowerCase().includes(q.trim().toLowerCase()))
  const selAppts = sel ? s.appointments.filter(a => a.patient === sel.name).sort(byTime) : []
  const selInvoices = sel ? s.invoices.filter(i => i.patient === sel.name) : []

  return (
    <DashLayout kind="admin" items={ADMIN_ITEMS} title="Patients"
      sub={`${PATIENTS.length} registered in this demo directory · click a patient for full context`}>
      <div className="row g12 wrap ac" style={{ marginBottom: 18 }}>
        <SearchBox value={q} onChange={setQ} placeholder="Search patients by name, plan or condition…" />
        <Chip tone="t" icon="users">{list.length} shown</Chip>
      </div>
      {list.length === 0 ? <section className="pan"><Empty icon="users" title="No patients match" body="Try searching by name, plan or condition." /></section> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(min(320px,100%),1fr))', gap: 16 }}>
          {list.map(p => {
            const next = nextFor(p.name)
            return (
              <button key={p.id} type="button" className="pan" onClick={() => setSel(p)} aria-label={`View ${p.name}`}
                style={{ textAlign: 'left', cursor: 'pointer', width: '100%' }}>
                <div className="row ac g14" style={{ gap: 14 }}>
                  <Avatar preset={p.avatar} size={56} />
                  <div className="f1" style={{ minWidth: 0 }}>
                    <div className="b" style={{ fontSize: 16.5 }}>{p.name}</div>
                    <div className="small muted">{p.age} yrs · patient since {p.since}</div>
                  </div>
                  <Chip tone={p.plan === 'Clinic Pro' ? 'v' : 't'}>{p.plan}</Chip>
                </div>
                <div className="row g8 wrap" style={{ margin: '14px 0' }}>
                  {p.conditions.map(c => <Chip key={c} icon="heart">{c}</Chip>)}
                </div>
                <div className="small muted row ac g8">
                  <Icon name="calendar" size={15} />
                  {next ? <span>Next: <b style={{ color: 'var(--text)' }}>{fmtDateShort(next.date)} · {next.time}</b> with {doctorById(next.doctorId).name}</span> : 'No upcoming appointment'}
                </div>
              </button>
            )
          })}
        </div>
      )}

      {sel && <>
        <div className="drawer-scrim" onClick={() => setSel(null)} />
        <aside className="drawer-panel" aria-label={`Patient detail for ${sel.name}`}>
          <div className="row jb ac" style={{ marginBottom: 18 }}>
            <span className="eyebrow">Patient profile</span>
            <button className="icon-btn" onClick={() => setSel(null)} aria-label="Close patient detail"><Icon name="x" size={18} /></button>
          </div>
          <div className="row ac" style={{ gap: 16, marginBottom: 18 }}>
            <Avatar preset={sel.avatar} size={72} />
            <div>
              <h3 style={{ fontFamily: 'Inter,sans-serif', fontSize: 22, letterSpacing: '-.02em' }}>{sel.name}</h3>
              <div className="small muted">{sel.age} yrs · since {sel.since} · {sel.plan}</div>
              <div className="row g8 wrap" style={{ marginTop: 8 }}>{sel.conditions.map(c => <Chip key={c} tone="t">{c}</Chip>)}</div>
            </div>
          </div>
          <div className="kv"><span className="muted">Email</span><b>{sel.email}</b></div>
          <div className="kv"><span className="muted">Phone</span><b>{sel.phone}</b></div>
          <div className="kv"><span className="muted">Plan</span><b>{sel.plan}</b></div>
          <div className="row g10 wrap" style={{ margin: '18px 0 24px' }}>
            <Btn to="/admin/messages" variant="p" size="sm" icon="msg">Message patient</Btn>
            <Btn to="/admin/appointments" variant="o" size="sm" icon="calendar">Appointments</Btn>
          </div>

          <h4 style={{ fontFamily: 'Inter,sans-serif', marginBottom: 6 }}>Appointment history</h4>
          {selAppts.length === 0 ? <p className="small muted">No appointments on record.</p> : selAppts.map(a => (
            <div className="appt-row" key={a.id}>
              <div className="f1" style={{ minWidth: 160 }}>
                <div className="b" style={{ fontSize: 14.5 }}>{svcOf(s.services, a.serviceId).title}</div>
                <div className="small muted">{fmtDate(a.date)} · {a.time} · {doctorById(a.doctorId).name} · {a.type}</div>
              </div>
              <StatusBadge status={a.status} />
            </div>
          ))}

          <h4 style={{ fontFamily: 'Inter,sans-serif', margin: '22px 0 6px' }}>Invoices</h4>
          {selInvoices.length === 0 ? <p className="small muted">No invoices for this patient.</p> : selInvoices.map(i => (
            <div className="kv" key={i.id}>
              <span>{i.id}<span className="small muted" style={{ display: 'block' }}>{i.desc} · {fmtDateShort(i.date)}</span></span>
              <span className="row ac g8"><b>{money(i.amount)}</b><StatusBadge status={i.status} /></span>
            </div>
          ))}
        </aside>
      </>}
    </DashLayout>
  )
}

/* ================= Calendar ================= */
export function AdminCalendar() {
  const s = useStore()
  const [weekOff, setWeekOff] = useState(0)
  const [blockFor, setBlockFor] = useState(null) // iso date
  const [doctorId, setDoctorId] = useState(DOCTORS[0].id)
  const [time, setTime] = useState(SLOT_TIMES[4])
  const today = todayISO()

  const monday = useMemo(() => {
    const d = new Date(); const dow = (d.getDay() + 6) % 7
    d.setDate(d.getDate() - dow + weekOff * 7); return d
  }, [weekOff])
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(monday); d.setDate(monday.getDate() + i); return d })

  const doBlock = () => {
    if (s.blockedSlots.some(b => b.doctorId === doctorId && b.date === blockFor && b.time === time)) {
      s.toast('That slot is already blocked', 'err'); return
    }
    s.blockSlot(doctorId, blockFor, time)
    s.toast(`Blocked ${doctorById(doctorId).name} · ${fmtDateShort(blockFor)} ${time} — hidden from booking`)
    setBlockFor(null)
  }

  return (
    <DashLayout kind="admin" items={ADMIN_ITEMS} title="Calendar & scheduling"
      sub={`Week of ${fmtDateShort(isoOf(days[0]))} – ${fmtDateShort(isoOf(days[6]))} · click a day to block a slot`}>
      <div className="row jb ac wrap g12" style={{ marginBottom: 16 }}>
        <div className="row g8 ac wrap">
          <button className="mini-btn ghost" onClick={() => setWeekOff(w => w - 1)} aria-label="Previous week"><Icon name="chl" size={14} />Prev week</button>
          <button className="mini-btn" onClick={() => setWeekOff(0)}>Today</button>
          <button className="mini-btn ghost" onClick={() => setWeekOff(w => w + 1)} aria-label="Next week">Next week<Icon name="chr" size={14} /></button>
        </div>
        <div className="row g8 wrap ac" aria-label="Legend">
          <Chip tone="t">In person</Chip><Chip tone="v">Video</Chip><Chip tone="c">Blocked</Chip>
          <Btn variant="p" size="sm" icon="ban" onClick={() => setBlockFor(today)}>Block a slot</Btn>
        </div>
      </div>

      <section className="pan" style={{ marginBottom: 20 }}>
        <div className="cal-grid">
          {days.map(d => {
            const iso = isoOf(d)
            const evs = s.appointments.filter(a => a.date === iso && a.status !== 'Cancelled').sort(byTime)
            const blocks = s.blockedSlots.filter(b => b.date === iso)
            return (
              <div key={iso} className={'cal-day' + (iso === today ? ' today' : '')}
                role="button" tabIndex={0} aria-label={`${fmtDate(iso)} — click to block a slot`}
                onClick={() => setBlockFor(iso)}
                onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setBlockFor(iso) } }}
                style={{ cursor: 'pointer' }}>
                <h5>{d.toLocaleDateString('en-GB', { weekday: 'short' })} {d.getDate()}{iso === today ? ' · Today' : ''}</h5>
                {evs.length === 0 && blocks.length === 0 && <div className="small muted">No visits<br /><span style={{ fontSize: 11.5 }}>Click to block a slot</span></div>}
                {evs.map(a => (
                  <div key={a.id} className={'cal-ev' + (a.type === 'Video' ? ' video' : '')} title={`${a.patient} — ${svcOf(s.services, a.serviceId).title}`}>
                    {a.time} · {a.patient.split(' ')[0]} {a.patient.split(' ')[1]?.[0]}.<br />
                    <span className="muted">{svcOf(s.services, a.serviceId).title} · {a.status}</span>
                  </div>
                ))}
                {blocks.map(b => (
                  <div key={b.id} className="cal-ev blocked">
                    {b.time} · Blocked<br /><span>{doctorById(b.doctorId).name}</span>
                    <button type="button" className="mini-btn danger" style={{ marginTop: 6, minHeight: 28, fontSize: 11.5 }}
                      onClick={e => { e.stopPropagation(); s.unblockSlot(b.id); s.toast(`Slot reopened · ${fmtDateShort(b.date)} ${b.time}`) }}>
                      Unblock
                    </button>
                  </div>
                ))}
              </div>
            )
          })}
        </div>
      </section>

      <div className="dash-grid eq">
        <section className="pan" aria-label="Doctor availability">
          <div className="pan-head"><div><h3>Doctor availability</h3><div className="sub">Working patterns this week</div></div></div>
          {DOCTORS.map((d, i) => (
            <div className="row ac g12" key={d.id} style={{ padding: '10px 0', borderBottom: i < DOCTORS.length - 1 ? '1px solid #EDF2F4' : 'none' }}>
              <Avatar preset={d.avatar} size={40} clinician />
              <div className="f1"><div className="b" style={{ fontSize: 14.5 }}>{d.name}</div><div className="small muted">{d.specialty}</div></div>
              <Chip tone="t">{['Mon–Fri · 8–8', 'Tue–Sat · 9–5', 'Mon, Wed, Fri', 'Mon–Thu · 8–6', 'Tue–Fri · 9–5'][i]}</Chip>
            </div>
          ))}
        </section>
        <section className="pan" aria-label="Consultation hours">
          <div className="pan-head"><div><h3>Consultation hours</h3><div className="sub">Clinic-wide opening</div></div></div>
          <div className="kv"><span className="muted">Monday – Friday</span><b>8:00 AM – 8:00 PM</b></div>
          <div className="kv"><span className="muted">Saturday</span><b>9:00 AM – 5:00 PM</b></div>
          <div className="kv"><span className="muted">Sunday</span><b>Urgent line only</b></div>
          <div className="kv"><span className="muted">Slot length</span><b>30 min</b></div>
          <div className="kv"><span className="muted">Blocked slots</span><b>{s.blockedSlots.length} active</b></div>
          <p className="small muted" style={{ marginTop: 12 }}>Blocked slots disappear from the public booking picker immediately — patients can never book over leave, training or admin time.</p>
        </section>
      </div>

      <Modal open={!!blockFor} onClose={() => setBlockFor(null)} title="Block a slot">
        {blockFor && <>
          <p className="muted" style={{ marginBottom: 18 }}>Block time on <b style={{ color: 'var(--text)' }}>{fmtDate(blockFor)}</b> so it can't be booked online.</p>
          <div className="col g16">
            <Field label="Doctor">
              <select className="inp" value={doctorId} onChange={e => setDoctorId(e.target.value)}>
                {DOCTORS.map(d => <option key={d.id} value={d.id}>{d.name} — {d.specialty}</option>)}
              </select>
            </Field>
            <Field label="Time">
              <select className="inp" value={time} onChange={e => setTime(e.target.value)}>
                {SLOT_TIMES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </Field>
            <div className="row g12 wrap">
              <Btn variant="coral" icon="ban" onClick={doBlock}>Block this slot</Btn>
              <Btn variant="o" onClick={() => setBlockFor(null)}>Cancel</Btn>
            </div>
          </div>
        </>}
      </Modal>
    </DashLayout>
  )
}

/* ================= Services ================= */
function ServiceForm({ initial, onSave, onClose, saveLabel }) {
  const [f, setF] = useState(initial)
  const [err, setErr] = useState('')
  const set = (k, v) => setF(x => ({ ...x, [k]: v }))
  const submit = () => {
    if (!f.title.trim()) return setErr('Give the service a title.')
    if (!(Number(f.price) > 0)) return setErr('Price must be more than $0.')
    if (!(Number(f.duration) >= 5)) return setErr('Duration must be at least 5 minutes.')
    onSave({ title: f.title.trim(), desc: f.desc.trim(), price: Number(f.price), duration: Number(f.duration) })
  }
  return (
    <div className="col g16">
      <Field label="Service title"><input className="inp" value={f.title} onChange={e => set('title', e.target.value)} placeholder="e.g. Primary Consultation" /></Field>
      <Field label="Description"><textarea className="inp" style={{ minHeight: 84 }} value={f.desc} onChange={e => set('desc', e.target.value)} placeholder="What patients get, in one or two sentences." /></Field>
      <div className="row g12 wrap">
        <div className="f1" style={{ minWidth: 140 }}><Field label="Price (USD)"><input className="inp" type="number" min="1" value={f.price} onChange={e => set('price', e.target.value)} /></Field></div>
        <div className="f1" style={{ minWidth: 140 }}><Field label="Duration (minutes)"><input className="inp" type="number" min="5" step="5" value={f.duration} onChange={e => set('duration', e.target.value)} /></Field></div>
      </div>
      {err && <p className="err" role="alert">{err}</p>}
      <div className="row g12 wrap"><Btn variant="p" icon="check" onClick={submit}>{saveLabel}</Btn><Btn variant="o" onClick={onClose}>Cancel</Btn></div>
    </div>
  )
}

export function AdminServices() {
  const s = useStore()
  const [editing, setEditing] = useState(null)
  const [adding, setAdding] = useState(false)
  const active = s.services.filter(x => x.active).length
  return (
    <DashLayout kind="admin" items={ADMIN_ITEMS} title="Services management"
      sub={`${active} of ${s.services.length} services live on the public website`}>
      <section className="pan">
        <div className="pan-head">
          <div><h3>Services</h3><div className="sub">Add, edit and price every service — no developer needed</div></div>
          <Btn variant="p" size="sm" icon="plus" onClick={() => setAdding(true)}>Add service</Btn>
        </div>
        <div className="row ac g10" style={{ background: 'var(--lilac)', borderRadius: 14, padding: '12px 16px', marginBottom: 8 }}>
          <Icon name="eye" size={18} />
          <p className="small" style={{ color: '#4A3FBF' }}>Switching a service off hides it from the public website <b>and</b> from online booking straight away. Existing appointments are untouched.</p>
        </div>
        {s.services.map(svc => (
          <div className="appt-row" key={svc.id} style={{ opacity: svc.active ? 1 : 0.62 }}>
            <IBox icon={svc.icon || 'steth'} tone={svc.active ? '' : 'l'} />
            <div className="f1" style={{ minWidth: 200 }}>
              <div className="b">{svc.title} {!svc.active && <StatusBadge status="Inactive" />}</div>
              <div className="small muted">{svc.desc}</div>
            </div>
            <Chip tone="t" icon="clock">{svc.duration} min</Chip>
            <span className="b" style={{ minWidth: 64, textAlign: 'right' }}>{money(svc.price)}</span>
            <span className="row ac g8">
              <Toggle on={svc.active} label={`${svc.title} active`} onChange={() => {
                s.toggleService(svc.id)
                s.toast(svc.active ? `${svc.title} hidden from website & booking` : `${svc.title} is live on the website`)
              }} />
              <button className="mini-btn ghost" onClick={() => setEditing(svc)}><Icon name="edit" size={13} />Edit</button>
            </span>
          </div>
        ))}
      </section>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing ? `Edit — ${editing.title}` : 'Edit service'}>
        {editing && <ServiceForm key={editing.id} initial={editing} saveLabel="Save changes" onClose={() => setEditing(null)}
          onSave={patch => { s.updateService(editing.id, patch); s.toast(`${patch.title} updated — live on the website`); setEditing(null) }} />}
      </Modal>
      <Modal open={adding} onClose={() => setAdding(false)} title="Add a service">
        <ServiceForm initial={{ title: '', desc: '', price: 100, duration: 30 }} saveLabel="Add service" onClose={() => setAdding(false)}
          onSave={svc => { s.addService(svc); s.toast(`${svc.title} added and live on the website`); setAdding(false) }} />
      </Modal>
    </DashLayout>
  )
}

/* ================= Finance ================= */
export function AdminFinance() {
  const s = useStore()
  const [tab, setTab] = useState('All')
  const [q, setQ] = useState('')
  const paid = s.invoices.filter(i => i.status === 'Paid')
  const due = s.invoices.filter(i => i.status === 'Due')
  const overdue = s.invoices.filter(i => i.status === 'Overdue')
  const sum = list => list.reduce((t, i) => t + i.amount, 0)
  const avg = s.invoices.length ? sum(s.invoices) / s.invoices.length : 0

  const months = useMemo(() => {
    const labels = [], data = []
    const base = [32, 36, 34, 41, 39, 44, 42, 46]
    for (let k = 7; k >= 0; k--) {
      const d = new Date(); d.setMonth(d.getMonth() - k)
      labels.push(d.toLocaleDateString('en-GB', { month: 'short' }))
      const key = `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
      const extra = paid.filter(i => i.date.startsWith(key)).reduce((t, i) => t + i.amount, 0) / 100
      data.push(Math.round(base[7 - k] + extra))
    }
    return { labels, data }
  }, [s.invoices]) // eslint-disable-line react-hooks/exhaustive-deps

  const byCategory = useMemo(() => {
    const cats = [
      { label: 'Consultations', color: '#0FA3A0', match: /consult|specialist/i },
      { label: 'Diagnostics', color: '#7B6CF6', match: /diagnost|screen|ecg|lab/i },
      { label: 'Procedures', color: '#FF7A5C', match: /procedure|therapy/i },
      { label: 'Wellness', color: '#F4B13E', match: /follow|wellness|preventive/i },
    ]
    const totals = cats.map(c => ({ ...c, amount: paid.filter(i => c.match.test(i.desc)).reduce((t, i) => t + i.amount, 0) }))
    const total = Math.max(totals.reduce((t, c) => t + c.amount, 0), 1)
    return totals.map(c => ({ label: c.label, color: c.color, value: Math.round(c.amount / total * 100) }))
  }, [s.invoices]) // eslint-disable-line react-hooks/exhaustive-deps

  const rows = s.invoices
    .filter(i => tab === 'All' || i.status === tab)
    .filter(i => `${i.id} ${i.patient} ${i.desc}`.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date))

  const exportCSV = () => {
    downloadCSV('lumera-transactions.csv', [
      ['Invoice', 'Patient', 'Description', 'Date', 'Amount', 'Status', 'Method'],
      ...rows.map(i => [i.id, i.patient, i.desc, i.date, i.amount, i.status, i.method]),
    ])
    s.toast(`Exported ${rows.length} transaction${rows.length === 1 ? '' : 's'} to CSV`)
  }

  return (
    <DashLayout kind="admin" items={ADMIN_ITEMS} title="Finance"
      sub="Revenue you can see — payments, outstanding balances and transactions">
      <div className="kpi-grid">
        <Kpi label="Revenue collected" value={money(sum(paid))} delta="+14.8% vs last month" icon="dollar" spark={[20, 24, 22, 28, 27, 33, 38]} />
        <Kpi label="Outstanding" value={money(sum(due))} delta={`${due.length} invoice${due.length === 1 ? '' : 's'} due`} icon="clock" tone="v" spark={[9, 8, 10, 7, 8, 6, 6]} />
        <Kpi label="Overdue" value={money(sum(overdue))} delta={overdue.length ? 'Needs a nudge' : 'Nothing overdue'} down={overdue.length > 0} icon="bell" tone="c" spark={[3, 4, 3, 2, 3, 2, 1]} />
        <Kpi label="Avg. invoice" value={money(avg)} delta="+3.5% per visit" icon="chart" spark={[98, 104, 102, 110, 108, 115, 120]} />
      </div>

      <div className="dash-grid" style={{ marginBottom: 20 }}>
        <section className="pan" aria-label="Revenue by month">
          <div className="pan-head"><div><h3>Revenue by month</h3><div className="sub">Last 8 months · USD thousands</div></div><Chip tone="t" icon="trend">+14.8%</Chip></div>
          <BarChart data={months.data} labels={months.labels} />
        </section>
        <section className="pan" aria-label="Revenue by service category">
          <div className="pan-head"><div><h3>Revenue by service</h3><div className="sub">Share of collected revenue</div></div></div>
          <Donut segments={byCategory} center={money(sum(paid))} sub="collected" />
        </section>
      </div>

      <section className="pan">
        <div className="pan-head">
          <div><h3>Transactions</h3><div className="sub">Every invoice, in one place</div></div>
          <Btn variant="o" size="sm" icon="dl" onClick={exportCSV}>Export CSV</Btn>
        </div>
        <div className="row g12 wrap ac" style={{ marginBottom: 16 }}>
          <SearchBox value={q} onChange={setQ} placeholder="Search invoice, patient or service…" />
          <div className="tabs" role="tablist" aria-label="Filter by invoice status">
            {['All', 'Paid', 'Due', 'Overdue'].map(t => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t}</button>)}
          </div>
        </div>
        {rows.length === 0 ? <Empty icon="card" title="No transactions match" body="Try a different search or status filter." /> : (
          <div className="tbl-wrap"><table className="tbl">
            <thead><tr><th>Invoice</th><th>Patient</th><th>Date</th><th>Method</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {rows.map(i => (
                <tr key={i.id}>
                  <td className="n">{i.id}<span className="small muted" style={{ display: 'block', fontWeight: 500 }}>{i.desc}</span></td>
                  <td><span className="row ac g10"><Avatar preset={avatarFor(i.patient)} size={34} />{i.patient}</span></td>
                  <td style={{ whiteSpace: 'nowrap' }}>{fmtDateShort(i.date)}</td>
                  <td>{i.method}</td>
                  <td className="n">{money(i.amount)}</td>
                  <td><StatusBadge status={i.status} /></td>
                  <td>{i.status === 'Paid'
                    ? <span className="small muted row ac g6"><Icon name="check" size={14} />Settled</span>
                    : <button className="mini-btn" onClick={() => { s.payInvoice(i.id); s.toast(`${i.id} marked paid — ${money(i.amount)} from ${i.patient}`) }}>Mark paid</button>}</td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </section>
    </DashLayout>
  )
}

/* ================= Website ================= */
const THEMES = [
  { id: 'dental', name: 'Dental', icon: 'tooth', headline: 'Smiles that feel as good as they look.', chips: ['Cleanings', 'Implants', 'Aligners'], grad: 'linear-gradient(135deg,#1B9BD8,#39D0C4)', tint: '#E3F4FB' },
  { id: 'derm', name: 'Dermatology', icon: 'drop', headline: 'Skin, understood.', chips: ['Acne care', 'Anti-ageing', 'Skin checks'], grad: 'linear-gradient(135deg,#E56B8C,#FFB59B)', tint: '#FDEBF1' },
  { id: 'peds', name: 'Pediatrics', icon: 'baby', headline: 'Gentle care for growing families.', chips: ['Vaccines', 'Growth', 'Same-day sick'], grad: 'linear-gradient(135deg,#F4B13E,#FF7A5C)', tint: '#FFF3DF' },
  { id: 'physio', name: 'Physiotherapy', icon: 'bone', headline: 'Move well. Live better.', chips: ['Rehab', 'Sports injury', 'Posture'], grad: 'linear-gradient(135deg,#19B37A,#7FD36B)', tint: '#E4F7EC' },
  { id: 'vet', name: 'Veterinary', icon: 'paw', headline: 'Because they’re family too.', chips: ['Wellness', 'Surgery', 'Dental'], grad: 'linear-gradient(135deg,#1E5B4A,#D9A441)', tint: '#EAF3EC' },
  { id: 'cardio', name: 'Cardiology', icon: 'heart', headline: 'Heart health, precisely.', chips: ['ECG', 'Echo', 'Prevention'], grad: 'linear-gradient(135deg,#C62F4D,#1D2A6B)', tint: '#FBE9ED' },
]
const CLINIC_TOGGLES = [
  ['onlineBooking', 'Online booking', 'Patients can book appointments on the public website.'],
  ['telehealth', 'Telehealth', 'Offer video consultations alongside in-person visits.'],
  ['chat', 'Chat widget', 'Show the “Ask Lumera” concierge on the public website.'],
  ['autoConfirm', 'Auto-confirm bookings', 'New bookings are confirmed instantly instead of awaiting review.'],
]

export function AdminWebsite() {
  const s = useStore()
  const clinic = s.settings.clinic
  const [form, setForm] = useState({ name: clinic.name, phone: clinic.phone, announcement: clinic.announcement || '' })
  const [theme, setTheme] = useState('current')
  const save = () => {
    if (!form.name.trim()) return s.toast('Clinic name can’t be empty', 'err')
    s.updateSettings('clinic', { name: form.name.trim(), phone: form.phone.trim(), announcement: form.announcement.trim() })
    s.toast('Website settings published')
  }
  const previewTheme = THEMES.find(t => t.id === theme)

  return (
    <DashLayout kind="admin" items={ADMIN_ITEMS} title="Website management"
      sub="Run the public site without a developer — changes publish instantly">
      <div className="dash-grid" style={{ marginBottom: 20 }}>
        <section className="pan" aria-label="Clinic settings">
          <div className="pan-head"><div><h3>Clinic details</h3><div className="sub">Shown across the public website</div></div><Chip tone="t" icon="globe">lumera.health</Chip></div>
          <div className="col g16">
            <Field label="Clinic name"><input className="inp" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></Field>
            <Field label="Phone"><input className="inp" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} /></Field>
            <Field label="Announcement banner" hint="Leave empty to hide the banner on the homepage.">
              <input className="inp" value={form.announcement} onChange={e => setForm(f => ({ ...f, announcement: e.target.value }))}
                placeholder="e.g. Now open Saturdays — same-week appointments available" />
            </Field>
            <div><Btn variant="p" icon="check" onClick={save}>Publish changes</Btn></div>
          </div>
          <h4 style={{ margin: '26px 0 4px' }}>Site features</h4>
          {CLINIC_TOGGLES.map(([key, label, desc]) => (
            <div className="row jb ac g16" key={key} style={{ padding: '13px 0', borderBottom: '1px solid #EDF2F4' }}>
              <div><div className="b" style={{ fontSize: 14.5 }}>{label}</div><div className="small muted">{desc}</div></div>
              <Toggle on={!!clinic[key]} label={label} onChange={v => {
                s.updateSettings('clinic', { [key]: v })
                s.toast(key === 'chat' ? (v ? 'Chat widget is now visible on the website' : 'Chat widget hidden from the website')
                  : `${label} ${v ? 'switched on' : 'switched off'}`)
              }} />
            </div>
          ))}
        </section>

        <section className="pan" aria-label="Homepage preview" style={{ padding: 0, overflow: 'hidden' }}>
          <div className="row ac g8" style={{ padding: '13px 18px', borderBottom: '1px solid #EDF2F4' }}>
            <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#FF7A5C' }} />
            <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#F4B13E' }} />
            <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#19B37A' }} />
            <span className="small muted sb" style={{ marginLeft: 8 }}>lumera.health — homepage preview</span>
          </div>
          {form.announcement.trim() && (
            <div className="tc small b" style={{ background: 'var(--ink)', color: '#7FE3D3', padding: '9px 16px' }}>{form.announcement.trim()}</div>
          )}
          <div style={{ padding: 26, background: previewTheme ? previewTheme.tint : 'linear-gradient(160deg,#F8F5EF,#EEF6F5)' }}>
            <div className="row jb ac wrap g12">
              <Logo sub="Health" size={34} />
              <span className="small sb muted">{form.phone || CLINIC.phone}</span>
            </div>
            <h3 className="disp" style={{ fontSize: 34, margin: '26px 0 12px', maxWidth: 420 }}>
              {previewTheme ? previewTheme.headline : <>Healthcare that feels <span className="ser gt">effortlessly</span> personal.</>}
            </h3>
            <p className="muted" style={{ maxWidth: 440, fontSize: 14.5 }}>
              {previewTheme ? `${previewTheme.name} rebrand preview — same layout, booking engine and dashboards; only logo, colour, imagery and copy change.`
                : 'Expert physicians, modern technology and genuine time for every patient — from first booking to long-term care.'}
            </p>
            <div className="row g10 wrap" style={{ marginTop: 20 }}>
              <span className="btn p sm" style={previewTheme ? { background: previewTheme.grad } : undefined}>Book an Appointment</span>
              <span className="btn o sm">Explore Our Services</span>
            </div>
            <div className="row g8 wrap" style={{ marginTop: 18 }}>
              {(previewTheme ? previewTheme.chips : s.services.filter(x => x.active).slice(0, 3).map(x => x.title)).map(c => <Chip key={c}>{c}</Chip>)}
              <Chip tone="t" icon="star">4.9 · 2,310 reviews</Chip>
            </div>
            <p className="small muted" style={{ marginTop: 18 }}>
              {form.name || 'Lumera Health'} · {clinic.onlineBooking ? 'Online booking on' : 'Online booking off'} · {clinic.chat ? 'Chat widget visible' : 'Chat widget hidden'}
            </p>
          </div>
        </section>
      </div>

      <section className="pan" aria-label="Specialty rebrand themes">
        <div className="pan-head">
          <div><h3>Specialty rebrand themes</h3><div className="sub">Same system, every specialty — preview a theme to see it in the homepage mock above</div></div>
          {theme !== 'current' && <button className="mini-btn ghost" onClick={() => { setTheme('current'); s.toast('Back to the current Lumera Health theme') }}>Reset to current</button>}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(min(300px,100%),1fr))', gap: 16 }}>
          {THEMES.map(t => (
            <button key={t.id} type="button" onClick={() => { setTheme(t.id); s.toast(`Theme preview: ${t.name} — nothing published yet`) }}
              aria-pressed={theme === t.id}
              style={{ textAlign: 'left', borderRadius: 20, padding: 20, background: t.tint, cursor: 'pointer', width: '100%',
                border: theme === t.id ? '2.5px solid var(--teal)' : '2.5px solid transparent' }}>
              <span className="row jb ac">
                <span className="ibox" style={{ background: t.grad }}><Icon name={t.icon} size={22} /></span>
                {theme === t.id ? <Chip tone="t" icon="eye">Previewing</Chip> : <span className="small sb muted">{t.name} Clinic</span>}
              </span>
              <span className="disp" style={{ display: 'block', fontSize: 21, margin: '14px 0 10px' }}>{t.headline}</span>
              <span className="row g8 wrap">{t.chips.map(c => <Chip key={c}>{c}</Chip>)}</span>
              <span className="row ac g8" style={{ marginTop: 14 }}>
                <span style={{ width: 14, height: 14, borderRadius: '50%', background: t.grad }} />
                <span className="small muted">Brand tokens · layout, booking &amp; chat stay</span>
              </span>
            </button>
          ))}
        </div>
      </section>
    </DashLayout>
  )
}

/* ================= Messages ================= */
const THREADS = [
  { id: 'care', patient: 'Amelia Hart', avatar: 'amelia', context: 'Screening results' },
  { id: 'raj', patient: 'Raj Patel', avatar: 'raj', context: 'Cardiology review' },
  { id: 'mei', patient: 'Mei Tanaka', avatar: 'mei', context: 'Wellness plan' },
  { id: 'grace', patient: 'Grace Mensah', avatar: 'grace', context: 'ECG summary' },
]
const AUTO_REPLIES = [
  'Thank you, that’s really helpful.',
  'Perfect — see you then. Anything I should bring?',
  'Great, thanks for the quick reply!',
  'Understood, thank you for letting me know.',
]
export function AdminMessages() {
  const s = useStore()
  const [active, setActive] = useState('care')
  const [draft, setDraft] = useState('')
  const threadRef = useRef(null)
  const replyIdx = useRef(0)
  const thread = THREADS.find(t => t.id === active)
  const msgs = s.messages.filter(m => m.thread === active)
  const unreadFor = id => s.messages.filter(m => m.thread === id && m.from === 'patient' && !m.read).length

  useEffect(() => { s.markThreadRead(active) }, [active]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const el = threadRef.current; if (el) el.scrollTop = el.scrollHeight }, [msgs.length, active])

  const send = text => {
    const body = (text ?? draft).trim()
    if (!body) return
    s.sendMessage(active, body, 'care', 'Lumera Care Team')
    setDraft('')
    const reply = AUTO_REPLIES[replyIdx.current++ % AUTO_REPLIES.length]
    const who = thread.patient, tid = active
    setTimeout(() => { s.sendMessage(tid, reply, 'patient', who); s.markThreadRead(tid) }, 1600)
  }

  return (
    <DashLayout kind="admin" items={ADMIN_ITEMS} title="Messages"
      sub="Patient conversations · replies appear in the patient portal instantly">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(330px,100%),1fr))', gap: 20, alignItems: 'start' }}>
        <section className="pan" aria-label="Conversations">
          <div className="pan-head"><div><h3>Inbox</h3><div className="sub">{THREADS.reduce((t, x) => t + unreadFor(x.id), 0)} unread</div></div></div>
          {THREADS.map(t => {
            const last = [...s.messages].reverse().find(m => m.thread === t.id)
            const unread = unreadFor(t.id)
            return (
              <button key={t.id} type="button" onClick={() => setActive(t.id)} aria-pressed={active === t.id}
                style={{ display: 'flex', gap: 13, alignItems: 'center', width: '100%', textAlign: 'left', padding: '14px 12px', borderRadius: 16, cursor: 'pointer',
                  background: active === t.id ? 'var(--mint)' : 'transparent' }}>
                <Avatar preset={t.avatar} size={48} />
                <span className="f1" style={{ minWidth: 0 }}>
                  <span className="row jb ac"><b>{t.patient}</b><span className="small muted">{last?.time}</span></span>
                  <span className="small muted" style={{ display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {last ? `${last.from === 'care' ? 'You: ' : ''}${last.text}` : t.context}
                  </span>
                </span>
                {unread > 0 && <span style={{ background: 'var(--coral)', color: '#fff', fontSize: 11, fontWeight: 700, borderRadius: 999, padding: '2px 8px' }}>{unread}</span>}
              </button>
            )
          })}
          <p className="small muted" style={{ marginTop: 14 }}>Secure messaging only — clinical advice is given by clinicians in consultations, never over chat.</p>
        </section>

        <section className="pan" aria-label={`Conversation with ${thread.patient}`}>
          <div className="pan-head">
            <div className="row ac g12">
              <Avatar preset={thread.avatar} size={46} />
              <div><h3>{thread.patient}</h3><div className="sub">{thread.context} · assigned to Lumera Care Team</div></div>
            </div>
            <Chip tone="t"><span className="dot" />Online</Chip>
          </div>
          <div className="msg-thread" ref={threadRef} aria-live="polite">
            {msgs.length === 0 && <Empty icon="msg" title="No messages yet" body="Start the conversation below." />}
            {msgs.map(m => (
              <div key={m.id} className={'bubble ' + (m.from === 'care' ? 'me' : 'them')}>
                {m.text}
                <div className="meta">{m.name} · {m.time}</div>
              </div>
            ))}
          </div>
          <div className="row g8 wrap" style={{ marginTop: 16 }}>
            {['Your results are in your portal.', 'We can offer tomorrow morning — would that work?', 'Please bring your medication list.'].map(q => (
              <button key={q} type="button" className="quick" onClick={() => send(q)}>{q}</button>
            ))}
          </div>
          <form className="composer" onSubmit={e => { e.preventDefault(); send() }}>
            <input className="inp" value={draft} onChange={e => setDraft(e.target.value)}
              placeholder={`Reply to ${thread.patient.split(' ')[0]} as Lumera Care Team…`} aria-label="Message text" />
            <Btn variant="p" icon="send" type="submit" disabled={!draft.trim()}>Send</Btn>
          </form>
        </section>
      </div>
    </DashLayout>
  )
}

/* ================= Notifications ================= */
export function AdminNotifications() {
  const s = useStore()
  const [filter, setFilter] = useState('all')
  const unread = s.notifications.filter(n => !n.read).length
  const list = s.notifications.filter(n => filter === 'all' || !n.read)
  return (
    <DashLayout kind="admin" items={ADMIN_ITEMS} title="Notifications"
      sub={unread ? `${unread} unread update${unread === 1 ? '' : 's'} across the clinic` : 'You are all caught up'}>
      <section className="pan">
        <div className="pan-head">
          <div className="tabs" role="tablist" aria-label="Filter notifications">
            <button role="tab" aria-selected={filter === 'all'} className={filter === 'all' ? 'on' : ''} onClick={() => setFilter('all')}>All</button>
            <button role="tab" aria-selected={filter === 'unread'} className={filter === 'unread' ? 'on' : ''} onClick={() => setFilter('unread')}>Unread{unread ? ` (${unread})` : ''}</button>
          </div>
          <Btn variant="o" size="sm" icon="check" disabled={unread === 0}
            onClick={() => { s.markNotifsRead(); s.toast('All notifications marked read') }}>Mark all read</Btn>
        </div>
        {list.length === 0 ? <Empty icon="bell" title={filter === 'unread' ? 'Nothing unread' : 'No notifications yet'} body="Bookings, payments and check-ins will land here." /> :
          list.map(n => (
            <div key={n.id} className="row ac g14" style={{ gap: 14, padding: '15px 14px', borderRadius: 16, marginBottom: 8,
              background: n.read ? 'transparent' : 'linear-gradient(120deg,#F0FBF8,#F4F1FF)', border: '1px solid ' + (n.read ? '#EDF2F4' : 'rgba(15,163,160,.3)') }}>
              <IBox icon={NOTIF_ICON[n.kind] || 'bell'} tone={n.read ? 'l' : ''} small />
              <div className="f1" style={{ minWidth: 0 }}>
                <div style={{ fontWeight: n.read ? 500 : 700 }}>{n.text}</div>
                <div className="small muted">{n.time}{n.read ? '' : ' · unread'}</div>
              </div>
              {!n.read && <span className="dot" aria-label="Unread" />}
            </div>
          ))}
      </section>
    </DashLayout>
  )
}

/* ================= Settings ================= */
export function AdminSettings() {
  const s = useStore()
  const clinic = s.settings.clinic
  const [form, setForm] = useState({ name: clinic.name, phone: clinic.phone })
  const [confirmReset, setConfirmReset] = useState(false)
  return (
    <DashLayout kind="admin" items={ADMIN_ITEMS} title="Settings"
      sub="Clinic profile, booking rules, team and plan">
      <div className="dash-grid eq" style={{ marginBottom: 20 }}>
        <section className="pan" aria-label="Clinic profile">
          <div className="pan-head"><div><h3>Clinic profile</h3><div className="sub">{CLINIC.address} · {CLINIC.city}</div></div></div>
          <div className="col g16">
            <Field label="Clinic name"><input className="inp" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></Field>
            <Field label="Phone"><input className="inp" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} /></Field>
            <Field label="Email"><input className="inp" value={CLINIC.email} readOnly /></Field>
            <Field label="Opening hours"><input className="inp" value={CLINIC.hours} readOnly /></Field>
            <div><Btn variant="p" icon="check" onClick={() => {
              if (!form.name.trim()) return s.toast('Clinic name can’t be empty', 'err')
              s.updateSettings('clinic', { name: form.name.trim(), phone: form.phone.trim() })
              s.toast('Clinic profile saved')
            }}>Save profile</Btn></div>
          </div>
        </section>

        <div className="col g20">
          <section className="pan" aria-label="Booking rules">
            <div className="pan-head"><div><h3>Booking rules</h3><div className="sub">How patients book and reach you</div></div></div>
            {CLINIC_TOGGLES.map(([key, label, desc]) => (
              <div className="row jb ac g16" key={key} style={{ padding: '12px 0', borderBottom: '1px solid #EDF2F4' }}>
                <div><div className="b" style={{ fontSize: 14.5 }}>{label}</div><div className="small muted">{desc}</div></div>
                <Toggle on={!!clinic[key]} label={label} onChange={v => { s.updateSettings('clinic', { [key]: v }); s.toast(`${label} ${v ? 'switched on' : 'switched off'}`) }} />
              </div>
            ))}
          </section>

          <section className="pan" aria-label="Plan" style={{ background: 'linear-gradient(120deg,#0FA3A0,#0B4F5C 55%,#2B2A78)', color: '#fff', border: 'none' }}>
            <div className="row jb ac wrap g12">
              <div>
                <div className="small sb" style={{ color: '#7FE3D3', letterSpacing: '.12em', textTransform: 'uppercase' }}>Current plan</div>
                <h3 style={{ fontSize: 26, margin: '4px 0' }}>Clinic Pro</h3>
                <p className="small" style={{ color: '#BFE3DE' }}>5 doctors · 2 locations · AI concierge included<br />Renewal 1 Feb 2027</p>
              </div>
              <Btn variant="g" size="sm" onClick={() => s.toast('Plan management is handled by your Lumera account team')}>Manage plan</Btn>
            </div>
          </section>
        </div>
      </div>

      <section className="pan" style={{ marginBottom: 20 }} aria-label="Team">
        <div className="pan-head"><div><h3>Team</h3><div className="sub">{DOCTORS.length} clinicians on Clinic Pro</div></div>
          <Btn to="/doctors" variant="o" size="sm" icon="ext">Public profiles</Btn></div>
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>Clinician</th><th>Role</th><th>Specialty</th><th>Rating</th><th>Consult fee</th></tr></thead>
          <tbody>
            {DOCTORS.map(d => (
              <tr key={d.id}>
                <td className="n"><span className="row ac g10"><Avatar preset={d.avatar} size={38} clinician />{d.name}<span className="small muted" style={{ fontWeight: 500 }}>{d.cred}</span></span></td>
                <td>{d.role}</td><td>{d.specialty}</td>
                <td><span className="row ac g6"><Icon name="star" size={14} filled />{d.rating.toFixed(1)} <span className="muted small">({d.reviews})</span></span></td>
                <td className="n">{money(d.fee)}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      </section>

      <section className="pan" aria-label="Danger zone" style={{ borderColor: 'rgba(239,91,91,.45)' }}>
        <div className="row jb ac wrap g16">
          <div>
            <h3 style={{ color: '#C63B3B' }}>Danger zone</h3>
            <p className="small muted" style={{ marginTop: 4, maxWidth: 560 }}>Reset the demo to its original data — appointments, invoices, messages, services and settings all return to the seeded state.</p>
          </div>
          <Btn variant="coral" icon="refresh" onClick={() => setConfirmReset(true)}>Reset demo data</Btn>
        </div>
      </section>
      <Confirm open={confirmReset} onClose={() => setConfirmReset(false)} danger confirmLabel="Reset everything"
        title="Reset the demo?"
        body="All changes made in this demo — bookings, payments, messages, service edits and settings — will be replaced with the original seeded data."
        onConfirm={() => { setConfirmReset(false); s.resetDemo(); s.toast('Demo reset to original data') }} />
    </DashLayout>
  )
}
