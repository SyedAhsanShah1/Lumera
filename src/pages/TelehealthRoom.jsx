import React, { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore, doctorById, CLINIC, fmtDate } from '../store/store.jsx'
import { Icon, Logo, Avatar, Orb, Btn, Chip, Toggle } from '../components/ui.jsx'

const mmss = sec => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`
const DOCTOR_REPLIES = [
  'Thank you, Amelia — that’s helpful. Let’s keep going through your results together.',
  'I can see that on your record. We’ll agree the next steps before we finish today.',
  'Good question. I’ll add a note to your summary so you have it in writing afterwards.',
  'That sounds like progress. Keep the routine going and we’ll review again at your follow-up.',
]
const CAPTIONS = [
  '“Good morning Amelia — lovely to see you. Let’s walk through your screening results together.”',
  '“Everything on the panel is within a healthy range, which is exactly what we hoped to see.”',
  '“The one thing we’ll keep an eye on is vitamin D — the supplement plan is already in your notes.”',
  '“Any questions before we agree your next steps?”',
]

export function TelehealthRoom() {
  const { aptId } = useParams()
  const s = useStore()
  const real = s.appointments.find(a => a.id === aptId)
  const apt = real || {
    id: 'demo', ref: 'LM-DEMO', patient: 'Amelia Hart', doctorId: 'daniel', serviceId: 'diagnostics',
    date: new Date().toISOString().slice(0, 10), time: '2:00 PM', type: 'Video', status: 'Confirmed',
    reason: 'Heart-health screening results', room: 'Video room',
  }
  const doc = doctorById(apt.doctorId)
  const service = (s.services.find(x => x.id === apt.serviceId) || {}).title || 'Video consultation'
  const isDemo = !real

  const [phase, setPhase] = useState('pre') // pre | call | ended
  const [mic, setMic] = useState(true)
  const [cam, setCam] = useState(true)
  const [chatOpen, setChatOpen] = useState(true)
  const [captions, setCaptions] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [speaking, setSpeaking] = useState(false)
  const [text, setText] = useState('')
  const [typing, setTyping] = useState(false)
  const [msgs, setMsgs] = useState([
    { id: 1, from: 'doctor', text: `Good morning Amelia — I’m ${doc.name}. I can see your latest results here; we’ll go through them together.` },
  ])
  const replyIdx = useRef(0)
  const timers = useRef([])
  const chatRef = useRef(null)
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    if (phase !== 'call') return
    const t = setInterval(() => setSeconds(v => v + 1), 1000)
    const sp = setInterval(() => setSpeaking(v => !v), 4200)
    return () => { clearInterval(t); clearInterval(sp) }
  }, [phase])
  useEffect(() => { const el = chatRef.current; if (el) el.scrollTop = el.scrollHeight }, [msgs.length, typing, chatOpen])

  const join = () => {
    setPhase('call'); setSeconds(0); setSpeaking(true)
    later(() => s.toast(`${doc.name} joined the visit`), 700)
    later(() => setMsgs(m => [...m, { id: Date.now(), from: 'doctor', text: 'You’re connected clearly at my end. Can you hear me alright?' }]), 2600)
  }
  const end = () => {
    setPhase('ended'); setSpeaking(false)
    if (real && real.status !== 'Completed' && real.status !== 'Cancelled') s.updateAppointment(real.id, { status: 'Completed' })
    s.toast('Visit ended — summary saved to your records')
  }
  const send = e => {
    e.preventDefault(); const t = text.trim(); if (!t) return
    setMsgs(m => [...m, { id: Date.now(), from: 'me', text: t }]); setText('')
    later(() => setTyping(true), 450)
    later(() => {
      setTyping(false); setSpeaking(true)
      setMsgs(m => [...m, { id: Date.now() + 1, from: 'doctor', text: DOCTOR_REPLIES[replyIdx.current++ % DOCTOR_REPLIES.length] }])
    }, 1700)
  }
  const caption = CAPTIONS[Math.floor(seconds / 9) % CAPTIONS.length]

  const header = (
    <header className="row jb ac g14 wrap" style={{ marginBottom: 22 }}>
      <Link to="/portal" aria-label="Back to patient portal"><Logo sub="Telehealth" light /></Link>
      <div className="row ac g10 wrap">
        {isDemo && <span className="chip v"><Icon name="spark" size={14} />Demo room</span>}
        <span className="chip t"><Icon name="lock" size={14} />End-to-end encrypted</span>
        <Link to="/portal/consultations" className="chip" style={{ background: 'rgba(255,255,255,.1)', color: '#fff', borderColor: 'rgba(255,255,255,.25)' }}>
          <Icon name="chl" size={14} />Consultations</Link>
      </div>
    </header>
  )
  const disclaimer = (
    <p className="small tc" style={{ color: '#8FB4C2', marginTop: 20, lineHeight: 1.55 }}>
      Simulated visit — no camera or microphone is accessed in this demo. Telehealth is not for emergencies:
      in an emergency call your local emergency number or our urgent line {CLINIC.urgent}.
    </p>
  )

  if (phase === 'pre') return (
    <div className="call-shell"><div style={{ maxWidth: 1080, margin: '0 auto', padding: '28px 22px 44px', position: 'relative' }}>
      <Orb size={130} style={{ position: 'absolute', right: -30, top: 120, opacity: .7 }} />
      {header}
      <div className="row wrap" style={{ gap: 22, alignItems: 'stretch', position: 'relative' }}>
        <section className="glassd" style={{ flex: '1 1 420px', padding: 30 }} aria-label="Appointment details">
          <span className="chip t"><span className="dot" />You’re next, Amelia</span>
          <div className="row ac g16 wrap" style={{ margin: '20px 0' }}>
            <Avatar preset={doc.avatar} clinician size={84} />
            <div style={{ minWidth: 200 }}>
              <h1 className="disp" style={{ fontSize: 28 }}>{doc.name}</h1>
              <p style={{ color: '#B5D2DC', marginTop: 3 }}>{doc.specialty} · {doc.cred} · {doc.exp} yrs experience</p>
              <p className="small" style={{ color: '#9FE8DC', marginTop: 4 }}>★ {doc.rating} · speaks {doc.langs.join(', ')}</p>
            </div>
          </div>
          <div className="col" style={{ gap: 0 }}>
            {[['Visit', `${service} — ${apt.reason}`], ['When', `${fmtDate(apt.date)} · ${apt.time}`],
              ['Where', 'Lumera video room (this page)'], ['Reference', apt.ref]].map(([k, v]) => (
              <div key={k} className="row jb g16" style={{ padding: '12px 0', borderTop: '1px solid rgba(255,255,255,.13)', fontSize: 14.5 }}>
                <span style={{ color: '#9FC3D1' }}>{k}</span><b style={{ textAlign: 'right' }}>{v}</b>
              </div>))}
          </div>
          <p className="small" style={{ color: '#B5D2DC', marginTop: 16, lineHeight: 1.6 }}>
            {doc.name.split(' ').slice(-1)[0]} will admit you shortly. Have your current medication list handy if it has changed.
          </p>
        </section>

        <section style={{ flex: '1 1 340px', background: '#fff', color: 'var(--text)', borderRadius: 26, padding: 28 }} aria-label="Camera and microphone check">
          <h2 className="disp" style={{ fontSize: 21 }}>Check your setup</h2>
          <p className="small muted" style={{ margin: '5px 0 18px' }}>A quick device check, then you’re in. Nothing is recorded in this demo.</p>
          <div style={{ position: 'relative', borderRadius: 20, overflow: 'hidden', background: 'linear-gradient(150deg,#123B52,#0A3042)', minHeight: 190, display: 'grid', placeItems: 'center' }}>
            {cam
              ? <Avatar preset="amelia" size={190} style={{ width: '100%', height: 190, borderRadius: 0 }} />
              : <div className="tc" style={{ color: '#fff', padding: 24 }}>
                  <div className="disp" style={{ fontSize: 40 }}>AH</div>
                  <div className="small" style={{ color: '#B5D2DC' }}>Camera is off — you’ll join audio-only</div>
                </div>}
            <span className="chip" style={{ position: 'absolute', left: 12, bottom: 12, background: 'rgba(6,32,44,.72)', color: '#fff', borderColor: 'transparent' }}>
              You · {mic ? 'mic on' : 'muted'}</span>
          </div>
          <div className="col" style={{ gap: 4, marginTop: 14 }}>
            {[['video', 'Camera', cam ? 'Camera OK' : 'Off', cam, setCam],
              ['mic', 'Microphone', mic ? 'Mic OK' : 'Muted', mic, setMic]].map(([icon, label, status, on, set]) => (
              <div key={label} className="row jb ac g14" style={{ padding: '11px 0', borderBottom: '1px solid #EDF2F4' }}>
                <span className="row ac g10"><span className="ibox l s"><Icon name={icon} size={18} /></span>
                  <span><b style={{ fontSize: 14.5 }}>{label}</b><br /><span className="small muted">{status}</span></span></span>
                <Toggle on={on} onChange={set} label={`${label} ${on ? 'on' : 'off'}`} />
              </div>))}
            <div className="row jb ac g14" style={{ padding: '11px 0' }}>
              <span className="row ac g10"><span className="ibox l s"><Icon name="pulse" size={18} /></span>
                <span><b style={{ fontSize: 14.5 }}>Connection</b><br /><span className="small muted">Excellent · est. wait under a minute</span></span></span>
              <Chip tone="t" icon="check">Ready</Chip>
            </div>
          </div>
          <Btn size="lg" icon="video" onClick={join} style={{ width: '100%', marginTop: 10 }}>Join visit</Btn>
          <p className="disclaimer tc">By joining you agree to a simulated consultation. Your summary will be saved to Medical Records.</p>
        </section>
      </div>
      {disclaimer}
    </div></div>
  )

  if (phase === 'ended') return (
    <div className="call-shell"><div style={{ maxWidth: 860, margin: '0 auto', padding: '28px 22px 44px' }}>
      {header}
      <section style={{ background: '#fff', color: 'var(--text)', borderRadius: 28, padding: '36px 32px' }} aria-label="Visit summary">
        <div className="tc">
          <div className="success-ring"><Icon name="check" size={42} /></div>
          <h1 className="disp" style={{ fontSize: 30 }}>Visit complete</h1>
          <p className="muted" style={{ marginTop: 8 }}>
            {service} with {doc.name} · {fmtDate(apt.date)} · duration <b>{mmss(seconds)}</b>
          </p>
        </div>
        <div className="row wrap" style={{ gap: 18, marginTop: 28 }}>
          <div style={{ flex: '1 1 300px', background: '#F2F7F8', borderRadius: 20, padding: 22 }}>
            <h3 className="disp" style={{ fontSize: 17, marginBottom: 10 }}>Visit summary</h3>
            <ul className="col small" style={{ gap: 9, lineHeight: 1.6, paddingLeft: 18 }}>
              <li>Reviewed your {apt.reason.toLowerCase()} together, in plain language.</li>
              <li>Results are reassuring — no new concerns raised today.</li>
              <li>Vitamin D supplement plan continues as noted in your records.</li>
            </ul>
          </div>
          <div style={{ flex: '1 1 300px', background: '#F0FBF8', borderRadius: 20, padding: 22 }}>
            <h3 className="disp" style={{ fontSize: 17, marginBottom: 10 }}>Next steps</h3>
            <ul className="col small" style={{ gap: 9, lineHeight: 1.6, paddingLeft: 18 }}>
              <li>Full summary saved to <Link to="/portal/records" className="b" style={{ color: '#0B7F7C' }}>Medical Records</Link>.</li>
              <li>Keep your preventive check-up — it keeps your care plan current.</li>
              <li>Message the care team any time a question comes up.</li>
            </ul>
          </div>
        </div>
        <div className="row g12 wrap jc" style={{ marginTop: 28 }}>
          <Btn to="/book" icon="calendar" arrow>Book follow-up</Btn>
          <Btn to="/portal" variant="o" icon="grid">Back to portal</Btn>
          <Btn to="/portal/messages" variant="o" icon="msg">Message care team</Btn>
        </div>
      </section>
      {disclaimer}
    </div></div>
  )

  return (
    <div className="call-shell"><div style={{ maxWidth: 1280, margin: '0 auto', padding: '24px 20px 40px' }}>
      {header}
      <div className="row wrap" style={{ gap: 20, alignItems: 'stretch' }}>
        <div style={{ flex: '1 1 560px', minWidth: 0 }}>
          <div className="call-stage" aria-label={`Video visit with ${doc.name}`}>
            <Avatar preset={doc.avatar} clinician size={430} className="arch-av" />
            <span className="chip" style={{ position: 'absolute', top: 16, left: 16, background: 'rgba(6,32,44,.72)', color: '#fff', borderColor: 'transparent' }}>
              <span className="dot" style={speaking ? { boxShadow: '0 0 0 7px rgba(25,179,122,.35)' } : undefined} />
              {doc.name} · {speaking ? 'speaking…' : 'listening'}
            </span>
            <span className="chip" style={{ position: 'absolute', top: 16, right: 16, background: 'rgba(6,32,44,.72)', color: '#fff', borderColor: 'transparent' }}>
              <Icon name="lock" size={13} />Connected · encrypted · {mmss(seconds)}
            </span>
            {captions && (
              <p role="status" style={{ position: 'absolute', left: 16, bottom: 16, maxWidth: 'min(520px,72%)', background: 'rgba(6,32,44,.82)', color: '#fff', borderRadius: 14, padding: '11px 15px', fontSize: 14.5, lineHeight: 1.5 }}>
                <b style={{ color: '#7FE3D3' }}>CC</b> {caption}
              </p>)}
            <div className="call-pip" aria-label="Your self view">
              {cam
                ? <Avatar preset="amelia" size={168} />
                : <div className="tc" style={{ padding: '30px 10px', color: '#fff' }}>
                    <div className="disp" style={{ fontSize: 30 }}>AH</div>
                    <div className="small" style={{ color: '#B5D2DC' }}>Camera off</div>
                  </div>}
              <span className="chip" style={{ position: 'absolute', left: 8, bottom: 8, minHeight: 26, fontSize: 11.5, background: 'rgba(6,32,44,.75)', color: '#fff', borderColor: 'transparent' }}>
                You{mic ? '' : ' · muted'}</span>
            </div>
          </div>

          <div className="call-bar" role="group" aria-label="Call controls">
            <button type="button" className={'call-btn' + (mic ? '' : ' off')} aria-pressed={!mic}
              aria-label={mic ? 'Mute microphone' : 'Unmute microphone'} title={mic ? 'Mute' : 'Unmute'}
              onClick={() => { setMic(v => !v); s.toast(mic ? 'Microphone muted' : 'Microphone on') }}>
              <Icon name="mic" size={23} /></button>
            <button type="button" className={'call-btn' + (cam ? '' : ' off')} aria-pressed={!cam}
              aria-label={cam ? 'Turn camera off' : 'Turn camera on'} title={cam ? 'Camera off' : 'Camera on'}
              onClick={() => { setCam(v => !v); s.toast(cam ? 'Camera off' : 'Camera on') }}>
              <Icon name="video" size={23} /></button>
            <button type="button" className={'call-btn' + (chatOpen ? ' off' : '')} aria-pressed={chatOpen}
              aria-label={chatOpen ? 'Hide chat' : 'Show chat'} title="Chat" onClick={() => setChatOpen(v => !v)}>
              <Icon name="msg" size={23} /></button>
            <button type="button" className={'call-btn' + (captions ? ' off' : '')} aria-pressed={captions}
              aria-label={captions ? 'Turn captions off' : 'Turn captions on'} title="Captions"
              onClick={() => setCaptions(v => !v)} style={{ fontWeight: 800, fontSize: 15 }}>CC</button>
            <button type="button" className="call-btn end" onClick={end}>
              <Icon name="phoneoff" size={20} />End visit</button>
          </div>
          <p className="small tc" style={{ color: '#8FB4C2', marginTop: 12 }}>
            {mic ? 'Mic on' : 'Muted'} · {cam ? 'Camera on' : 'Camera off'} · Captions {captions ? 'on' : 'off'} · {service} · Ref {apt.ref}
          </p>
        </div>

        {chatOpen && (
          <aside aria-label="Visit chat" style={{ flex: '0 1 360px', minWidth: 290, background: '#fff', color: 'var(--text)', borderRadius: 26, padding: 20, display: 'flex', flexDirection: 'column' }}>
            <div className="row ac g12" style={{ paddingBottom: 14, borderBottom: '1px solid #EDF2F4' }}>
              <Avatar preset={doc.avatar} clinician size={42} />
              <div className="f1"><div className="b">{doc.name}</div>
                <div className="small muted row ac g6"><span className="dot" />In visit · secure chat</div></div>
              <button className="icon-btn" aria-label="Close chat" onClick={() => setChatOpen(false)}><Icon name="x" size={17} /></button>
            </div>
            <div className="msg-thread" ref={chatRef} aria-live="polite" style={{ flex: 1, maxHeight: 430, marginTop: 14 }}>
              {msgs.map(m => <div key={m.id} className={'bubble ' + (m.from === 'me' ? 'me' : 'them')}>{m.text}</div>)}
              {typing && <div className="typing" aria-label={`${doc.name} is typing`}><i /><i /><i /></div>}
            </div>
            <form className="composer" onSubmit={send}>
              <input className="inp" value={text} onChange={e => setText(e.target.value)}
                placeholder="Type a secure message…" aria-label="Type a secure message" />
              <Btn type="submit" icon="send" disabled={!text.trim()} aria-label="Send message">Send</Btn>
            </form>
            <p className="disclaimer">Chat is saved with your visit summary. Documents shared here appear in Medical Records.</p>
          </aside>)}
      </div>
      {disclaimer}
    </div></div>
  )
}
