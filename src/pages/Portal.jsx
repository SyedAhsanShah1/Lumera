import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore, doctorById, CLINIC, fmtDate, fmtDateShort, SLOT_TIMES, slotTaken } from '../store/store.jsx'
import { Icon, Avatar, Orb, Capsule, Btn, Chip, IBox, StatusBadge, Toggle, Field, Modal, Confirm, Empty, Kpi } from '../components/ui.jsx'
import { DashLayout, PATIENT_ITEMS } from '../components/chrome.jsx'

const PATIENT = 'Amelia Hart'
const todayISO = () => new Date().toISOString().slice(0, 10)
const isoOff = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10) }
const money = n => '$' + Number(n || 0).toFixed(2)
const parseTime = t => { const m = /(\d+):(\d+)\s*(AM|PM)/i.exec(t || ''); if (!m) return 0; let h = +m[1] % 12; if (/pm/i.test(m[3])) h += 12; return h * 60 + +m[2] }
const byWhen = (a, b) => (a.date + String(parseTime(a.time)).padStart(4, '0')).localeCompare(b.date + String(parseTime(b.time)).padStart(4, '0'))
const isUpcoming = a => a.status !== 'Cancelled' && a.status !== 'Completed' && a.date >= todayISO()
const isPast = a => a.status !== 'Cancelled' && (a.status === 'Completed' || a.date < todayISO())

function downloadTxt(filename, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 800)
}
function useMine() {
  const s = useStore()
  const appointments = useMemo(() => s.appointments.filter(a => a.patient === PATIENT).slice().sort(byWhen), [s.appointments])
  const invoices = useMemo(() => s.invoices.filter(i => i.patient === PATIENT).slice().sort((a, b) => b.date.localeCompare(a.date)), [s.invoices])
  const records = useMemo(() => s.records.filter(r => r.patient === PATIENT).slice().sort((a, b) => b.date.localeCompare(a.date)), [s.records])
  const svcTitle = id => (s.services.find(x => x.id === id) || {}).title || 'Consultation'
  return { s, appointments, invoices, records, svcTitle, upcoming: appointments.filter(isUpcoming) }
}

/* ---------------- shared appointment pieces ---------------- */
function RescheduleModal({ apt, onClose }) {
  const s = useStore()
  const [date, setDate] = useState(apt && apt.date > todayISO() ? apt.date : isoOff(1))
  const [time, setTime] = useState(null)
  if (!apt) return null
  const doc = doctorById(apt.doctorId)
  const days = Array.from({ length: 14 }, (_, i) => isoOff(i + 1))
  const confirm = () => {
    if (!time) return
    s.updateAppointment(apt.id, { date, time, status: apt.status === 'Pending' ? 'Pending' : 'Confirmed' })
    s.toast(`Rescheduled — ${doc.name}, ${fmtDate(date)} at ${time}`)
    onClose()
  }
  return (
    <Modal open onClose={onClose} title="Reschedule appointment" wide>
      <div className="row ac g12 wrap" style={{ marginBottom: 16 }}>
        <Avatar preset={doc.avatar} clinician size={48} />
        <div className="f1" style={{ minWidth: 180 }}>
          <div className="b">{doc.name} · {doc.specialty}</div>
          <div className="small muted">Currently {fmtDate(apt.date)} · {apt.time} · {apt.type} · Ref {apt.ref}</div>
        </div>
        <Chip tone="t" icon="refresh">Free up to 24h before</Chip>
      </div>
      <div className="lab" style={{ marginBottom: 8 }}>Choose a new date</div>
      <div className="date-strip" role="listbox" aria-label="New appointment date">
        {days.map(d => { const dt = new Date(d + 'T12:00:00'); return (
          <button key={d} type="button" role="option" aria-selected={date === d} className={'date-cell' + (date === d ? ' sel' : '')}
            onClick={() => { setDate(d); setTime(null) }}>
            <div className="dow">{dt.toLocaleDateString('en-GB', { weekday: 'short' })}</div>
            <div className="dnum">{dt.getDate()}</div>
            <div className="dmon">{dt.toLocaleDateString('en-GB', { month: 'short' })}</div>
          </button>) })}
      </div>
      <div className="lab" style={{ margin: '6px 0 8px' }}>Available times · {fmtDate(date)}</div>
      <div className="slot-grid">
        {SLOT_TIMES.map(t => {
          const taken = slotTaken(s, apt.doctorId, date, t) && !(date === apt.date && t === apt.time)
          return <button key={t} type="button" disabled={!!taken} aria-pressed={time === t}
            className={'slot' + (time === t ? ' sel' : '')} onClick={() => setTime(t)}>{t}</button>
        })}
      </div>
      <div className="row g12 wrap" style={{ marginTop: 22 }}>
        <Btn onClick={confirm} disabled={!time} arrow>{time ? `Confirm ${fmtDateShort(date)} · ${time}` : 'Pick a time to continue'}</Btn>
        <Btn variant="o" onClick={onClose}>Keep current time</Btn>
      </div>
    </Modal>
  )
}

function ApptRow({ apt, svcTitle, onReschedule, onCancel, compact }) {
  const doc = doctorById(apt.doctorId)
  const upcoming = isUpcoming(apt)
  return (
    <div className="appt-row">
      <div className="appt-when"><div className="d">{fmtDateShort(apt.date)}</div><div className="t">{apt.time}</div></div>
      <Avatar preset={doc.avatar} clinician size={50} />
      <div className="f1" style={{ minWidth: 190 }}>
        <div className="row ac g10 wrap"><span className="b">{doc.name}</span><StatusBadge status={apt.status} /></div>
        <div className="small muted">{svcTitle(apt.serviceId)} · {apt.reason}</div>
        <div className="small muted row ac g8 wrap" style={{ marginTop: 3 }}>
          <span className="row ac g4"><Icon name={apt.type === 'Video' ? 'video' : 'pin'} size={14} />{apt.type === 'Video' ? 'Video visit' : apt.room}</span>
          <span>· {fmtDate(apt.date)}</span><span>· Ref {apt.ref}</span>
        </div>
      </div>
      {!compact && (
        <div className="row-actions">
          {upcoming && apt.type === 'Video' && <Link className="mini-btn violet" to={`/visit/${apt.id}`}><Icon name="video" size={14} />Join</Link>}
          {upcoming && <button className="mini-btn" onClick={() => onReschedule(apt)}>Reschedule</button>}
          {upcoming && <button className="mini-btn danger" onClick={() => onCancel(apt)}>Cancel</button>}
          {!upcoming && <Link className="mini-btn ghost" to="/book">Book again</Link>}
        </div>
      )}
    </div>
  )
}

function useApptActions() {
  const s = useStore()
  const [resched, setResched] = useState(null)
  const [cancel, setCancel] = useState(null)
  const modals = (<>
    {resched && <RescheduleModal apt={resched} onClose={() => setResched(null)} />}
    <Confirm open={!!cancel} onClose={() => setCancel(null)} danger confirmLabel="Yes, cancel visit"
      title="Cancel this appointment?"
      body={cancel ? `${doctorById(cancel.doctorId).name} · ${fmtDate(cancel.date)} at ${cancel.time}. You can rebook any time from the booking page — there's no cancellation fee.` : ''}
      onConfirm={() => { s.updateAppointment(cancel.id, { status: 'Cancelled' }); s.toast('Appointment cancelled. We hope to see you soon.'); setCancel(null) }} />
  </>)
  return { setResched, setCancel, modals }
}

const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening' }

/* ---------------- Overview ---------------- */
export function PortalOverview() {
  const { s, appointments, invoices, records, svcTitle, upcoming } = useMine()
  const { setResched, setCancel, modals } = useApptActions()
  const next = upcoming[0]
  const due = invoices.filter(i => i.status !== 'Paid').reduce((a, i) => a + i.amount, 0)
  const unread = s.messages.filter(m => m.thread === 'care' && m.from === 'care' && !m.read).length
  const first = (s.settings.patient.name || PATIENT).split(' ')[0]
  const health = [
    { label: 'Annual screening', note: 'Blood panel & ECG reviewed', pct: 86, color: 'var(--grad)' },
    { label: 'Wellness plan', note: 'Sleep, movement & vitamin D', pct: 64, color: 'linear-gradient(135deg,#7B6CF6,#A99BFF)' },
    { label: 'Vaccinations', note: 'Up to date — next due in autumn', pct: 100, color: 'linear-gradient(135deg,#19B37A,#34D3C0)' },
  ]
  return (
    <DashLayout kind="patient" items={PATIENT_ITEMS} title={`${greeting()}, ${first}`}
      sub={`${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} · you have ${upcoming.length} upcoming visit${upcoming.length === 1 ? '' : 's'} · Patient ID LH-20418`}>
      {next ? (() => { const doc = doctorById(next.doctorId); return (
        <section className="pan" aria-label="Next appointment" style={{ position: 'relative', overflow: 'hidden', background: 'linear-gradient(120deg,#0FA3A0,#0B4F5C 58%,#2B2A78)', color: '#fff', border: 'none', padding: 28, marginBottom: 20 }}>
          <Orb size={120} style={{ position: 'absolute', right: 130, top: -46, opacity: .85 }} />
          <Capsule size={84} style={{ position: 'absolute', right: 30, top: 18, opacity: .55 }} />
          <div className="row ac g20 wrap" style={{ position: 'relative' }}>
            <Avatar preset={doc.avatar} clinician size={86} />
            <div className="f1" style={{ minWidth: 230 }}>
              <div className="small b" style={{ letterSpacing: '.14em', textTransform: 'uppercase', color: '#9FE8DC' }}>Next appointment</div>
              <h2 className="disp" style={{ fontSize: 27, margin: '5px 0 4px' }}>{doc.name}</h2>
              <p style={{ color: '#CDE9E6', fontSize: 14.5 }}>{svcTitle(next.serviceId)} · {next.reason}<br />
                <b style={{ color: '#fff' }}>{fmtDate(next.date)} · {next.time}</b> · {next.type === 'Video' ? 'Video room — join from anywhere' : `${next.room}, ${CLINIC.address}`}</p>
            </div>
            <div className="col g10" style={{ position: 'relative' }}>
              {next.type === 'Video'
                ? <Btn to={`/visit/${next.id}`} variant="g" icon="video">Join video visit</Btn>
                : <Btn to="/portal/consultations" variant="g" icon="video">Video visits</Btn>}
              <div className="row g10 wrap">
                <button className="btn g sm" onClick={() => setResched(next)}>Reschedule</button>
                <button className="btn sm" style={{ background: 'rgba(255,255,255,.14)', color: '#fff', border: '1px solid rgba(255,255,255,.35)' }} onClick={() => setCancel(next)}>Cancel</button>
              </div>
            </div>
          </div>
        </section>) })()
        : <section className="pan" style={{ marginBottom: 20 }}><Empty icon="calendar" title="No upcoming visits"
            body="When you book, your next appointment will appear here with one-tap rescheduling." />
            <div className="tc"><Btn to="/book" arrow>Book an appointment</Btn></div></section>}

      <div className="kpi-grid">
        <Kpi label="Upcoming visits" value={upcoming.length} icon="calendar" delta={next ? `Next ${fmtDateShort(next.date)}` : 'None booked'} spark={[2, 3, 2, 4, 3, upcoming.length]} />
        <Kpi label="Medical records" value={records.length} icon="file" tone="v" delta="Latest reviewed" spark={[1, 2, 2, 3, 4, records.length]} />
        <Kpi label="Balance due" value={money(due)} icon="card" tone="c" delta={due > 0 ? 'Pay in one tap' : 'All settled'} down={due > 0} spark={[180, 120, 80, 80, 0, due]} />
        <Kpi label="Care-team messages" value={unread} icon="msg" delta={unread ? 'Unread for you' : 'All read'} spark={[3, 2, 4, 2, 1, unread]} />
      </div>

      <div className="dash-grid">
        <div className="col g20">
          <section className="pan">
            <div className="pan-head"><div><h3>Upcoming appointments</h3><div className="sub">{upcoming.length} scheduled</div></div>
              <Link className="mini-btn ghost" to="/portal/appointments">View all<Icon name="chr" size={13} /></Link></div>
            {upcoming.length ? upcoming.slice(0, 3).map(a =>
              <ApptRow key={a.id} apt={a} svcTitle={svcTitle} onReschedule={setResched} onCancel={setCancel} />)
              : <Empty icon="calendar" title="Nothing scheduled" body="Book your next visit in under two minutes." />}
          </section>
          <section className="pan">
            <div className="pan-head"><div><h3>Recent records</h3><div className="sub">Results &amp; visit notes, reviewed with you</div></div>
              <Link className="mini-btn ghost" to="/portal/records">All records<Icon name="chr" size={13} /></Link></div>
            {records.slice(0, 3).map(r => (
              <div key={r.id} className="appt-row">
                <IBox icon={r.type === 'Lab result' ? 'pulse' : r.type === 'Diagnostics' ? 'heart' : 'file'} tone="l" small />
                <div className="f1" style={{ minWidth: 180 }}><div className="b">{r.title}</div>
                  <div className="small muted">{r.type} · {r.doctor} · {fmtDate(r.date)}</div></div>
                <Link className="mini-btn" to="/portal/records">View</Link>
              </div>))}
          </section>
        </div>
        <div className="col g20">
          <section className="pan">
            <div className="pan-head"><div><h3>Your health summary</h3><div className="sub">Care plan progress</div></div><Chip tone="t" icon="shield">On track</Chip></div>
            {health.map(h => (
              <div key={h.label} style={{ marginBottom: 18 }}>
                <div className="row jb ac"><span className="b" style={{ fontSize: 14.5 }}>{h.label}</span><span className="b" style={{ color: '#0B7F7C' }}>{h.pct}%</span></div>
                <div className="small muted" style={{ margin: '2px 0 8px' }}>{h.note}</div>
                <div className="bar" role="progressbar" aria-valuenow={h.pct} aria-valuemin={0} aria-valuemax={100} aria-label={h.label}>
                  <i style={{ width: h.pct + '%', background: h.color }} /></div>
              </div>))}
            <p className="small muted">Small things, kept small — your preventive check-up keeps this plan current.</p>
          </section>
          <section className="pan">
            <h3 style={{ marginBottom: 14 }}>Quick actions</h3>
            <div className="col g10">
              <Btn to="/book" icon="calendar" arrow>Book an appointment</Btn>
              <Btn to="/portal/messages" variant="o" icon="msg">Message care team{unread ? ` (${unread} unread)` : ''}</Btn>
              {due > 0 && <Btn to="/portal/billing" variant="v" icon="card">Pay balance · {money(due)}</Btn>}
              <Btn to="/visit/demo" variant="o" icon="video">Try the video room</Btn>
            </div>
          </section>
        </div>
      </div>
      {modals}
    </DashLayout>
  )
}

/* ---------------- Appointments ---------------- */
export function PortalAppointments() {
  const { appointments, svcTitle } = useMine()
  const { setResched, setCancel, modals } = useApptActions()
  const [tab, setTab] = useState('Upcoming')
  const [q, setQ] = useState('')
  const groups = { Upcoming: appointments.filter(isUpcoming), Past: appointments.filter(isPast).slice().reverse(), Cancelled: appointments.filter(a => a.status === 'Cancelled').slice().reverse() }
  const list = groups[tab].filter(a => {
    const hay = `${doctorById(a.doctorId).name} ${svcTitle(a.serviceId)} ${a.reason} ${a.ref} ${a.type}`.toLowerCase()
    return hay.includes(q.trim().toLowerCase())
  })
  return (
    <DashLayout kind="patient" items={PATIENT_ITEMS} title="My appointments" sub="Upcoming, completed and cancelled visits — reschedule in two taps">
      <div className="row jb ac g12 wrap" style={{ marginBottom: 18 }}>
        <div className="tabs" role="tablist" aria-label="Appointment filter">
          {Object.keys(groups).map(t => <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t} · {groups[t].length}</button>)}
        </div>
        <div className="row g10 wrap ac">
          <label className="sbox" style={{ minWidth: 210 }}><Icon name="search" size={17} />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search doctor, service, ref…" aria-label="Search appointments" /></label>
          <Btn to="/book" size="sm" icon="plus">Book new</Btn>
        </div>
      </div>
      <section className="pan">
        {list.length ? list.map(a => <ApptRow key={a.id} apt={a} svcTitle={svcTitle} onReschedule={setResched} onCancel={setCancel} />)
          : <Empty icon="calendar" title={q ? 'No matches' : `No ${tab.toLowerCase()} appointments`}
              body={q ? 'Try a doctor name, service or booking reference.' : tab === 'Upcoming' ? 'Book a visit and it will appear here instantly.' : 'Your visit history will build up here over time.'} />}
        {tab === 'Upcoming' && list.length > 0 && <p className="small muted" style={{ marginTop: 14 }}>
          <Icon name="shield" size={14} /> Free rescheduling and cancellation up to 24 hours before your visit. Video visits open in the Lumera room — no downloads.</p>}
      </section>
      {modals}
    </DashLayout>
  )
}

/* ---------------- Records ---------------- */
export function PortalRecords() {
  const { s, records } = useMine()
  const [q, setQ] = useState(''); const [type, setType] = useState('All'); const [view, setView] = useState(null)
  const types = ['All', ...Array.from(new Set(records.map(r => r.type)))]
  const list = records.filter(r => (type === 'All' || r.type === type) &&
    `${r.title} ${r.type} ${r.doctor} ${r.summary}`.toLowerCase().includes(q.trim().toLowerCase()))
  const download = r => {
    downloadTxt(`lumera-${r.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`,
      `LUMERA HEALTH — MEDICAL RECORD\n${'='.repeat(38)}\nPatient: ${PATIENT} (LH-20418)\nRecord: ${r.title}\nType: ${r.type}\nDate: ${fmtDate(r.date)}\nClinician: ${r.doctor}\n\nSummary\n-------\n${r.summary}\n\nResult / notes\n--------------\n${r.result}\n\n${CLINIC.name} · ${CLINIC.address} · ${CLINIC.phone}\nDemo record — fictional placeholder data.`)
    s.toast('Record downloaded')
  }
  return (
    <DashLayout kind="patient" items={PATIENT_ITEMS} title="Medical records" sub="Labs, visit notes and letters — yours to view and download any time">
      <div className="row jb ac g12 wrap" style={{ marginBottom: 18 }}>
        <div className="row g8 wrap" role="group" aria-label="Filter by record type">
          {types.map(t => <button key={t} aria-pressed={type === t} onClick={() => setType(t)}
            className="chip" style={type === t ? { background: 'var(--ink)', color: '#fff', borderColor: 'var(--ink)' } : { cursor: 'pointer' }}>{t}</button>)}
        </div>
        <label className="sbox" style={{ minWidth: 220 }}><Icon name="search" size={17} />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search records…" aria-label="Search records" /></label>
      </div>
      <section className="pan">
        {list.length ? list.map(r => (
          <div key={r.id} className="appt-row">
            <IBox icon={r.type === 'Lab result' ? 'pulse' : r.type === 'Diagnostics' ? 'heart' : r.type === 'Immunisation' ? 'shield' : 'file'} tone="l" />
            <div className="f1" style={{ minWidth: 200 }}>
              <div className="row ac g10 wrap"><span className="b">{r.title}</span><Chip tone="t">{r.type}</Chip></div>
              <div className="small muted">{r.summary}</div>
              <div className="small muted">{r.doctor} · {fmtDate(r.date)}</div>
            </div>
            <div className="row-actions">
              <button className="mini-btn" onClick={() => setView(r)}>View</button>
              <button className="mini-btn ghost" onClick={() => download(r)} aria-label={`Download ${r.title}`}><Icon name="dl" size={14} />Download</button>
            </div>
          </div>))
          : <Empty icon="file" title="No records found" body="Try another search, or clear the type filter." />}
      </section>
      <p className="small muted" style={{ marginTop: 14 }}><Icon name="lock" size={14} /> Records are encrypted and visible only to you and your care team. Questions about a result? <Link to="/portal/messages" className="b" style={{ color: '#0B7F7C' }}>Message us</Link> — we explain, never just send.</p>
      <Modal open={!!view} onClose={() => setView(null)} title={view ? view.title : ''}>
        {view && <>
          <div className="row g8 wrap" style={{ marginBottom: 14 }}><Chip tone="t">{view.type}</Chip><Chip icon="calendar">{fmtDate(view.date)}</Chip><Chip icon="steth">{view.doctor}</Chip></div>
          <div className="lab">Summary</div><p style={{ marginBottom: 16, lineHeight: 1.65 }}>{view.summary}</p>
          <div className="lab">Result / clinician notes</div>
          <p style={{ lineHeight: 1.65, background: '#F2F7F8', borderRadius: 16, padding: 16 }}>{view.result}</p>
          <div className="row g12 wrap" style={{ marginTop: 20 }}>
            <Btn icon="dl" onClick={() => download(view)}>Download record (.txt)</Btn>
            <Btn variant="o" to="/portal/messages" icon="msg">Ask about this result</Btn>
          </div>
        </>}
      </Modal>
    </DashLayout>
  )
}

/* ---------------- Consultations ---------------- */
export function PortalConsultations() {
  const { appointments, svcTitle, upcoming } = useMine()
  const videoUp = upcoming.filter(a => a.type === 'Video')
  const past = appointments.filter(isPast).slice().reverse()
  const steps = [
    ['calendar', 'Book & get your link', 'Your video room link lives here in the portal — nothing to install.'],
    ['camera', 'Check camera & mic', 'A calm pre-join check confirms you can be seen and heard.'],
    ['video', 'Meet your doctor', 'Encrypted, unhurried, with chat and captions if you want them.'],
    ['file', 'Summary afterwards', 'Notes and next steps land in Medical Records the same day.'],
  ]
  return (
    <DashLayout kind="patient" items={PATIENT_ITEMS} title="Consultations" sub="Video visits with your Lumera doctors — encrypted and unhurried">
      <section className="pan" style={{ marginBottom: 20 }}>
        <div className="pan-head"><div><h3>Upcoming video visits</h3><div className="sub">Join opens the Lumera video room</div></div>
          <Btn to="/book" size="sm" variant="o" icon="plus">Book video visit</Btn></div>
        {videoUp.length ? videoUp.map(a => { const doc = doctorById(a.doctorId); return (
          <div key={a.id} className="appt-row">
            <div className="appt-when"><div className="d">{fmtDateShort(a.date)}</div><div className="t">{a.time}</div></div>
            <Avatar preset={doc.avatar} clinician size={52} />
            <div className="f1" style={{ minWidth: 200 }}>
              <div className="row ac g10 wrap"><span className="b">{doc.name}</span><StatusBadge status={a.status} /><Chip tone="v" icon="video">Video</Chip></div>
              <div className="small muted">{svcTitle(a.serviceId)} · {a.reason} · {fmtDate(a.date)}</div>
            </div>
            <Btn to={`/visit/${a.id}`} size="sm" icon="video">Join visit</Btn>
          </div>) })
          : <Empty icon="video" title="No video visits booked" body="Follow-ups and results reviews work beautifully by video. Try the room first if you like." />}
        <div className="row g10 wrap" style={{ marginTop: 16 }}>
          <Btn to="/visit/demo" variant="o" size="sm" icon="spark">Try a demo video room</Btn>
          <span className="small muted row ac g6"><Icon name="lock" size={14} />End-to-end encrypted · captions available in-call</span>
        </div>
      </section>
      <div className="dash-grid">
        <section className="pan">
          <div className="pan-head"><div><h3>Past consultations</h3><div className="sub">Summaries from your recent visits</div></div></div>
          {past.length ? past.map(a => { const doc = doctorById(a.doctorId); return (
            <div key={a.id} className="appt-row">
              <Avatar preset={doc.avatar} clinician size={46} />
              <div className="f1" style={{ minWidth: 190 }}>
                <div className="b">{doc.name} <span className="muted sb small">· {a.type}</span></div>
                <div className="small muted">{svcTitle(a.serviceId)} — {a.reason}. Plan agreed and saved to your records; follow-up as scheduled.</div>
                <div className="small muted">{fmtDate(a.date)} · {a.time}</div>
              </div>
              <Link className="mini-btn ghost" to="/portal/records">Summary</Link>
            </div>) })
            : <Empty icon="file" title="No past consultations yet" body="After your first visit, its summary will appear here." />}
        </section>
        <section className="pan" style={{ background: 'linear-gradient(160deg,#07232F,#0A3042)', color: '#fff', border: 'none' }}>
          <h3 style={{ marginBottom: 4 }}>How telehealth <span className="ser" style={{ color: '#7FE3D3' }}>works</span></h3>
          <p className="small" style={{ color: '#B5D2DC', marginBottom: 18 }}>Before, during and after the call — always know what happens next.</p>
          <div className="col g16">
            {steps.map(([icon, t, d], i) => (
              <div key={t} className="row g14" style={{ gap: 14 }}>
                <span className="ibox s" style={{ background: 'rgba(52,211,192,.18)', color: '#7FE3D3', boxShadow: 'none' }}><Icon name={icon} size={18} /></span>
                <div><div className="b" style={{ fontSize: 14.5 }}>{i + 1}. {t}</div>
                  <div className="small" style={{ color: '#B5D2DC' }}>{d}</div></div>
              </div>))}
          </div>
          <p className="small" style={{ color: '#8FB4C2', marginTop: 18 }}>Telehealth is not for emergencies. In an emergency call your local emergency number or our urgent line {CLINIC.urgent}.</p>
        </section>
      </div>
    </DashLayout>
  )
}

/* ---------------- Billing ---------------- */
const fmtCard = v => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
const fmtExpiry = v => { const d = v.replace(/\D/g, '').slice(0, 4); return d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d }

export function PortalBilling() {
  const { s, invoices } = useMine()
  const [pay, setPay] = useState(null)
  const [done, setDone] = useState(false)
  const [busy, setBusy] = useState(false)
  const [form, setForm] = useState({ name: PATIENT, number: '4242 4242 4242 4242', expiry: '12/28', cvc: '424' })
  const [errs, setErrs] = useState({})
  const dueList = invoices.filter(i => i.status !== 'Paid')
  const due = dueList.reduce((a, i) => a + i.amount, 0)
  const paidTotal = invoices.filter(i => i.status === 'Paid').reduce((a, i) => a + i.amount, 0)

  const receipt = inv => {
    downloadTxt(`lumera-receipt-${inv.id}.txt`,
      `LUMERA HEALTH — PAYMENT RECEIPT\n${'='.repeat(38)}\nInvoice: ${inv.id}\nPatient: ${PATIENT} (LH-20418)\nDescription: ${inv.desc}\nDate: ${fmtDate(inv.date)}\nAmount: ${money(inv.amount)}\nStatus: Paid\nMethod: ${inv.method === '—' ? 'Card •••• 4242' : inv.method}\n\nThank you — ${CLINIC.name}, ${CLINIC.address}\nDemo receipt — fictional placeholder data.`)
    s.toast('Receipt downloaded')
  }
  const submitPay = e => {
    e.preventDefault()
    const er = {}
    if (form.name.trim().length < 2) er.name = 'Enter the name on the card.'
    if (form.number.replace(/\D/g, '').length !== 16) er.number = 'Enter a 16-digit card number.'
    const m = /^(\d{2})\/(\d{2})$/.exec(form.expiry)
    if (!m || +m[1] < 1 || +m[1] > 12 || new Date(2000 + +m[2], +m[1]) < new Date()) er.expiry = 'Enter a valid future expiry (MM/YY).'
    if (!/^\d{3,4}$/.test(form.cvc)) er.cvc = 'Enter the 3–4 digit security code.'
    setErrs(er); if (Object.keys(er).length) return
    setBusy(true)
    setTimeout(() => { s.payInvoice(pay.id); setBusy(false); setDone(true); s.toast(`Payment successful — ${pay.id} · ${money(pay.amount)}`) }, 900)
  }
  const openPay = inv => { setPay(inv); setDone(false); setErrs({}) }

  return (
    <DashLayout kind="patient" items={PATIENT_ITEMS} title="Billing" sub="Invoices, receipts and payment methods — clear pricing, no surprises">
      <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))' }}>
        <Kpi label="Balance due" value={money(due)} icon="card" tone="c" delta={dueList.length ? `${dueList.length} invoice${dueList.length > 1 ? 's' : ''} outstanding` : 'All settled'} down={due > 0} />
        <Kpi label="Paid to date" value={money(paidTotal)} icon="check" delta="Receipts below" />
        <Kpi label="Saved payment method" value="•••• 4242" icon="shield" tone="v" delta="Visa · pay in one tap" />
        <Kpi label="Plan" value="Clinic Pro" icon="award" delta="Member since 2023" />
      </div>
      {dueList.length > 0 && (
        <section className="pan" style={{ background: 'linear-gradient(120deg,#06202C,#0B4F5C 60%,#2B2A78)', color: '#fff', border: 'none', marginBottom: 20 }}>
          <div className="row jb ac g16 wrap">
            <div><div className="small b" style={{ letterSpacing: '.14em', textTransform: 'uppercase', color: '#9FE8DC' }}>Balance due</div>
              <div className="disp" style={{ fontSize: 36, margin: '4px 0' }}>{money(due)}</div>
              <div className="small" style={{ color: '#CDE9E6' }}>{dueList[0].id} · {dueList[0].desc} · {fmtDate(dueList[0].date)}</div></div>
            <Btn variant="g" size="lg" icon="card" onClick={() => openPay(dueList[0])}>Pay now</Btn>
          </div>
        </section>)}
      <section className="pan">
        <div className="pan-head"><div><h3>Invoices &amp; payment history</h3><div className="sub">Download a receipt for any paid invoice</div></div>
          <Chip icon="lock">Secure checkout</Chip></div>
        <div className="tbl-wrap"><table className="tbl">
          <thead><tr><th>Invoice</th><th>Description</th><th>Date</th><th>Amount</th><th>Status</th><th>Method</th><th>Action</th></tr></thead>
          <tbody>{invoices.map(inv => (
            <tr key={inv.id}>
              <td className="n">{inv.id}</td><td>{inv.desc}</td><td>{fmtDateShort(inv.date)}</td>
              <td className="n">{money(inv.amount)}</td><td><StatusBadge status={inv.status} /></td><td>{inv.method}</td>
              <td>{inv.status === 'Paid'
                ? <button className="mini-btn ghost" onClick={() => receipt(inv)}><Icon name="dl" size={14} />Receipt</button>
                : <button className="mini-btn" onClick={() => openPay(inv)}>Pay now</button>}</td>
            </tr>))}</tbody>
        </table></div>
        {!invoices.length && <Empty icon="card" title="No invoices yet" body="Invoices appear here after each visit." />}
      </section>

      <Modal open={!!pay} onClose={() => !busy && setPay(null)} title={done ? 'Payment complete' : `Pay ${pay ? pay.id : ''}`}>
        {pay && (done ? (
          <div className="tc" style={{ padding: '8px 0 4px' }}>
            <div className="success-ring"><Icon name="check" size={42} /></div>
            <h3 className="disp" style={{ fontSize: 23 }}>Thank you, {PATIENT.split(' ')[0]}</h3>
            <p className="muted" style={{ margin: '8px 0 20px' }}>{money(pay.amount)} paid for “{pay.desc}”.<br />A receipt is ready below and in your billing history.</p>
            <div className="row g12 wrap jc">
              <Btn icon="dl" onClick={() => receipt({ ...pay, status: 'Paid', method: 'Card •••• 4242' })}>Download receipt</Btn>
              <Btn variant="o" onClick={() => setPay(null)}>Done</Btn>
            </div>
          </div>
        ) : (
          <form onSubmit={submitPay} noValidate>
            <div className="row jb ac" style={{ background: '#F2F7F8', borderRadius: 16, padding: '14px 16px', marginBottom: 18 }}>
              <span className="small"><b>{pay.desc}</b><br /><span className="muted">{pay.id} · {fmtDate(pay.date)}</span></span>
              <span className="disp" style={{ fontSize: 24 }}>{money(pay.amount)}</span>
            </div>
            <div className="col g14" style={{ gap: 14 }}>
              <Field label="Name on card" error={errs.name}>
                <input className="inp" autoComplete="cc-name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></Field>
              <Field label="Card number" error={errs.number} hint="Demo card is prefilled — no real charge is made.">
                <input className="inp" inputMode="numeric" autoComplete="cc-number" value={form.number}
                  onChange={e => setForm({ ...form, number: fmtCard(e.target.value) })} placeholder="4242 4242 4242 4242" /></Field>
              <div className="row g12 wrap">
                <div className="f1" style={{ minWidth: 130 }}><Field label="Expiry (MM/YY)" error={errs.expiry}>
                  <input className="inp" inputMode="numeric" autoComplete="cc-exp" value={form.expiry}
                    onChange={e => setForm({ ...form, expiry: fmtExpiry(e.target.value) })} placeholder="12/28" /></Field></div>
                <div className="f1" style={{ minWidth: 130 }}><Field label="Security code" error={errs.cvc}>
                  <input className="inp" inputMode="numeric" autoComplete="cc-csc" value={form.cvc} maxLength={4}
                    onChange={e => setForm({ ...form, cvc: e.target.value.replace(/\D/g, '') })} placeholder="424" /></Field></div>
              </div>
            </div>
            <Btn type="submit" size="lg" disabled={busy} icon="lock" className="f1" style={{ width: '100%', marginTop: 20 }}>
              {busy ? 'Processing securely…' : `Pay ${money(pay.amount)}`}</Btn>
            <p className="disclaimer tc">Demo checkout — this is a fictional clinic experience and no payment is processed or stored.</p>
          </form>))}
      </Modal>
    </DashLayout>
  )
}

/* ---------------- Messages ---------------- */
const REPLIES = [
  'Thanks for messaging, Amelia — I’ve passed that to your care team and we’ll confirm here shortly. Is there anything else about your upcoming visit I can help with?',
  'Got it, thank you. If it’s about preparing for your appointment, just bring your current medication list — we’ll handle the rest.',
  'Thanks for letting us know. A clinician will review and reply in this thread. For anything urgent, please call our urgent line instead of messaging.',
]
export function PortalMessages() {
  const s = useStore()
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const replyIdx = useRef(0)
  const timers = useRef([])
  const threadRef = useRef(null)
  const msgs = s.messages.filter(m => m.thread === 'care')
  useEffect(() => { s.markThreadRead('care') }, []) // eslint-disable-line
  useEffect(() => { const el = threadRef.current; if (el) el.scrollTop = el.scrollHeight }, [msgs.length, typing])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const send = e => {
    e.preventDefault(); const t = text.trim(); if (!t) return
    s.sendMessage('care', t, 'patient', PATIENT); setText('')
    timers.current.push(setTimeout(() => setTyping(true), 500))
    timers.current.push(setTimeout(() => {
      setTyping(false)
      s.sendMessage('care', REPLIES[replyIdx.current++ % REPLIES.length], 'care', 'Lumera Care Team')
    }, 1400))
  }
  return (
    <DashLayout kind="patient" items={PATIENT_ITEMS} title="Messages" sub="Secure messaging with your care team — we usually reply within the hour">
      <section className="pan" style={{ maxWidth: 820 }}>
        <div className="row ac g12" style={{ paddingBottom: 16, borderBottom: '1px solid #EDF2F4', marginBottom: 16 }}>
          <span className="ibox"><Icon name="heart" size={22} /></span>
          <div className="f1"><div className="b">Lumera Care Team</div>
            <div className="small muted row ac g6"><span className="dot" />Online · typically replies within the hour</div></div>
          <Chip tone="t" icon="lock">Encrypted</Chip>
        </div>
        <div className="msg-thread" ref={threadRef} aria-live="polite" aria-label="Conversation with care team">
          {msgs.map(m => (
            <div key={m.id} className={'bubble ' + (m.from === 'patient' ? 'me' : 'them')}>
              {m.text}<div className="meta">{m.from === 'patient' ? 'You' : m.name} · {m.time}{m.from === 'patient' ? ' ✓✓' : ''}</div>
            </div>))}
          {typing && <div className="typing" aria-label="Care team is typing"><i /><i /><i /></div>}
        </div>
        <form className="composer" onSubmit={send}>
          <input className="inp" value={text} onChange={e => setText(e.target.value)}
            placeholder="Message your care team…" aria-label="Message your care team" />
          <Btn type="submit" icon="send" disabled={!text.trim()}>Send</Btn>
        </form>
        <p className="disclaimer">Messaging is for care coordination and questions about your visits — the care team can’t diagnose by message.
          In an emergency call your local emergency number, or our 24/7 urgent line <a className="b" href={`tel:${CLINIC.urgent}`}>{CLINIC.urgent}</a>.</p>
      </section>
    </DashLayout>
  )
}

/* ---------------- Settings ---------------- */
export function PortalSettings() {
  const s = useStore(); const nav = useNavigate()
  const p = s.settings.patient
  const [form, setForm] = useState({ name: p.name, email: p.email, phone: p.phone })
  const [errs, setErrs] = useState({})
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' })
  const [pwErr, setPwErr] = useState('')
  const [reset, setReset] = useState(false)

  const saveProfile = e => {
    e.preventDefault(); const er = {}
    if (form.name.trim().length < 2) er.name = 'Please enter your full name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) er.email = 'Enter a valid email address.'
    if (form.phone.replace(/\D/g, '').length < 7) er.phone = 'Enter a valid phone number.'
    setErrs(er); if (Object.keys(er).length) return
    s.updateSettings('patient', { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() })
    if (s.user && s.user.role === 'patient') s.setUser({ ...s.user, name: form.name.trim(), email: form.email.trim() })
    s.toast('Profile saved')
  }
  const togglePref = (key, label) => v => { s.updateSettings('patient', { [key]: v }); s.toast(`${label} ${v ? 'on' : 'off'}`) }
  const savePw = e => {
    e.preventDefault()
    if (pw.current.length < 4) return setPwErr('Enter your current password (demo: any 4+ characters).')
    if (pw.next.length < 8) return setPwErr('New password must be at least 8 characters.')
    if (pw.next !== pw.confirm) return setPwErr('New passwords don’t match.')
    setPwErr(''); setPw({ current: '', next: '', confirm: '' }); s.toast('Password updated (demo)')
  }
  const prefs = [
    ['reminders', 'Appointment reminders', 'Email & in-portal reminders 24h before each visit'],
    ['sms', 'SMS updates', 'Booking confirmations and result alerts by text'],
    ['emailNotif', 'Email notifications', 'Records, invoices and care-team replies by email'],
    ['marketing', 'Health tips & news', 'Occasional wellness guidance from Lumera clinicians'],
  ]
  return (
    <DashLayout kind="patient" items={PATIENT_ITEMS} title="Settings" sub="Profile, notifications and security">
      <div className="dash-grid eq">
        <div className="col g20">
          <section className="pan">
            <div className="row ac g14" style={{ gap: 14, marginBottom: 18 }}>
              <Avatar preset="amelia" size={62} />
              <div><h3>{p.name}</h3><div className="sub">Patient ID LH-20418 · Clinic Pro · since 2023</div></div>
            </div>
            <form onSubmit={saveProfile} noValidate className="col" style={{ gap: 14 }}>
              <Field label="Full name" error={errs.name}><input className="inp" autoComplete="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></Field>
              <Field label="Email address" error={errs.email}><input className="inp" type="email" autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></Field>
              <Field label="Phone" error={errs.phone}><input className="inp" type="tel" autoComplete="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></Field>
              <div><Btn type="submit" icon="check">Save profile</Btn></div>
            </form>
          </section>
          <section className="pan">
            <h3 style={{ marginBottom: 4 }}>Password &amp; security</h3>
            <p className="sub" style={{ marginBottom: 16 }}>Two-factor sign-in is enabled for this account.</p>
            <form onSubmit={savePw} noValidate className="col" style={{ gap: 14 }}>
              <Field label="Current password"><input className="inp" type="password" autoComplete="current-password" value={pw.current} onChange={e => setPw({ ...pw, current: e.target.value })} /></Field>
              <Field label="New password" hint="At least 8 characters."><input className="inp" type="password" autoComplete="new-password" value={pw.next} onChange={e => setPw({ ...pw, next: e.target.value })} /></Field>
              <Field label="Confirm new password" error={pwErr}><input className="inp" type="password" autoComplete="new-password" value={pw.confirm} onChange={e => setPw({ ...pw, confirm: e.target.value })} /></Field>
              <div><Btn type="submit" variant="d" icon="lock">Update password</Btn></div>
            </form>
          </section>
        </div>
        <div className="col g20">
          <section className="pan">
            <h3 style={{ marginBottom: 6 }}>Notification preferences</h3>
            <p className="sub" style={{ marginBottom: 8 }}>Saved instantly to your account.</p>
            {prefs.map(([key, label, desc]) => (
              <div key={key} className="row jb ac g16" style={{ padding: '15px 0', borderBottom: '1px solid #EDF2F4' }}>
                <div><div className="b" style={{ fontSize: 14.5 }}>{label}</div><div className="small muted">{desc}</div></div>
                <Toggle on={!!p[key]} onChange={togglePref(key, label)} label={label} />
              </div>))}
          </section>
          <section className="pan" style={{ borderColor: '#F5CFC4', background: '#FFF9F7' }}>
            <h3 style={{ color: '#C63B3B', marginBottom: 6 }}>Danger zone</h3>
            <p className="small muted" style={{ marginBottom: 16, lineHeight: 1.6 }}>
              Reset the demo to its original data — appointments, invoices, records, messages and settings all return to day one. You’ll stay signed in as Amelia.</p>
            <Btn variant="coral" icon="refresh" onClick={() => setReset(true)}>Reset demo data</Btn>
          </section>
          <section className="pan">
            <h3 style={{ marginBottom: 8 }}>Need a hand?</h3>
            <p className="small muted" style={{ lineHeight: 1.65, marginBottom: 14 }}>
              {CLINIC.hours}<br />{CLINIC.address}, {CLINIC.city}</p>
            <div className="row g10 wrap">
              <Btn to="/portal/messages" variant="o" size="sm" icon="msg">Message care team</Btn>
              <a className="btn o sm" href={`tel:${CLINIC.phone}`}><Icon name="phone" size={15} />{CLINIC.phone}</a>
            </div>
          </section>
        </div>
      </div>
      <Confirm open={reset} onClose={() => setReset(false)} danger confirmLabel="Yes, reset everything"
        title="Reset demo data?"
        body="All demo changes — bookings, payments, messages and settings — will be replaced with the original sample data."
        onConfirm={() => {
          s.resetDemo()
          s.setUser({ role: 'patient', name: PATIENT, email: 'amelia.hart@example.com' })
          setForm({ name: PATIENT, email: 'amelia.hart@example.com', phone: '+1 (555) 014-2201' })
          setReset(false); s.toast('Demo data reset — fresh start'); nav('/portal/settings')
        }} />
    </DashLayout>
  )
}
