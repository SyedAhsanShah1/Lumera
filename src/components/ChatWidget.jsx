import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore, DOCTORS, CLINIC } from '../store/store.jsx'
import { Icon, Avatar } from './ui.jsx'

const DISCLAIMER = 'AI assistant — not medical advice. It never diagnoses or prescribes. In an emergency call your local emergency number or our urgent line +1 (555) 013-9111.'
let seq = 0
const msg = (from, text, extra = {}) => ({ id: `c${++seq}`, from, text, ...extra })

const AI_CHIPS = ['Book an appointment', 'Services & prices', 'Opening hours', 'Talk to a human']
const LIVE_CHIPS = ['Move my appointment', 'Invoice question', 'Parking & directions']

function aiReply(raw, services) {
  const t = ` ${raw.toLowerCase()} `
  const active = services.filter(s => s.active)
  const has = (...words) => words.some(w => t.includes(w))

  if (has('chest pain', 'bleeding', 'emergency', 'can\'t breathe', 'cant breathe', 'heart attack', 'stroke', 'unconscious', 'severe pain', 'suicid'))
    return {
      text: `This sounds urgent — please don't wait for a chat reply. Call your local emergency number now, or our urgent line ${CLINIC.urgent} and we'll help you get seen immediately.\n\nIf someone is with you, ask them to stay until help arrives.`,
      chips: ['Book an appointment', 'Opening hours'],
    }

  if (has('diagnos', 'prescri', 'what medicine', 'which medicine', 'what medication', 'antibiotic', 'dosage', 'dose of', 'do i have', 'is it cancer', 'symptom', 'pain in', 'hurts', 'rash', 'fever', 'cough'))
    return {
      text: 'I can\'t diagnose or prescribe — that needs a clinician who can examine you properly. What I can do is get you booked with the right person, usually the same week.\n\nA Primary Consultation is the usual first step, and the doctor will take it from there.',
      link: { to: '/book', label: 'Book a Primary Consultation' },
      chips: ['Services & prices', 'Talk to a human'],
    }

  if (has('human', 'real person', 'reception', 'front desk', 'agent', 'someone real'))
    return { text: 'Of course — switching you to our front desk. They\'ll see this conversation so you won\'t repeat yourself.', switchToLive: true }

  if (has('book', 'appointment', 'schedule', 'reserve', 'slot', 'availability', 'available', 'see a doctor', 'visit'))
    return {
      text: `Happy to help you book. You can pick a service, doctor and time online in about a minute — next available is ${DOCTORS[0].next.toLowerCase()} with ${DOCTORS[0].name}.\n\nPrefer to talk it through? Call us on ${CLINIC.phone}.`,
      link: { to: '/book', label: 'Book an appointment' },
      chips: ['Services & prices', 'Our doctors', 'Telehealth options'],
    }

  if (has('price', 'cost', 'how much', 'fee', 'pay', 'payment', 'insurance', 'cover', 'billing', 'invoice'))
    return {
      text: `Here's our current pricing:\n${active.map(s => `• ${s.title} — $${s.price} (${s.duration} min)`).join('\n')}\n\nWe accept cards, Apple Pay and most major insurance plans — bring your card and we'll check your cover at reception. You can view and pay invoices any time in your patient portal.`,
      link: { to: '/portal/billing', label: 'Open billing in my portal' },
      chips: ['Book an appointment', 'Insurance info'],
    }

  if (has('service', 'treatment', 'offer', 'specialt', 'what do you do'))
    return {
      text: `We currently offer:\n${active.map(s => `• ${s.title} — $${s.price} · ${s.duration} min`).join('\n')}\n\nWant detail on any of these, or shall I help you book?`,
      link: { to: '/services', label: 'Explore all services' },
      chips: ['Book an appointment', 'Our doctors'],
    }

  const doc = DOCTORS.find(d => t.includes(d.name.split(' ')[1].toLowerCase()) || t.includes(d.specialty.toLowerCase().split(' ')[0]))
  if (doc && has('dr', 'doctor', 'specialist', doc.specialty.toLowerCase().split(' ')[0]))
    return {
      text: `${doc.name} (${doc.cred}) is our ${doc.role.toLowerCase()} for ${doc.specialty.toLowerCase()} — ${doc.exp} years' experience, rated ${doc.rating.toFixed(1)}/5 by ${doc.reviews} patients. Consult fee $${doc.fee}. Next available: ${doc.next}.`,
      link: { to: '/book', label: `Book with ${doc.name}` },
      chips: ['Our doctors', 'Book an appointment'],
    }

  if (has('doctor', 'physician', 'clinician', 'who works', 'team'))
    return {
      text: `Our clinical team:\n${DOCTORS.map(d => `• ${d.name} — ${d.specialty} (${d.rating.toFixed(1)}★, next: ${d.next.toLowerCase()})`).join('\n')}`,
      link: { to: '/doctors', label: 'Meet the doctors' },
      chips: ['Book an appointment', 'Services & prices'],
    }

  if (has('hour', 'open', 'close', 'when', 'saturday', 'sunday', 'weekend'))
    return {
      text: `We're open ${CLINIC.hours}. The urgent line ${CLINIC.urgent} is answered around the clock for existing patients.\n\nWant me to find you a slot inside those hours?`,
      link: { to: '/book', label: 'Find a slot' },
      chips: ['Book an appointment', 'Where are you?'],
    }

  if (has('where', 'location', 'address', 'directions', 'parking', 'find you', 'map'))
    return {
      text: `You'll find us at ${CLINIC.address}, ${CLINIC.city}. There's on-site parking and we're a two-minute walk from Meridian station.\n\nOpening hours: ${CLINIC.hours}.`,
      link: { to: '/contact', label: 'Contact & directions' },
      chips: ['Opening hours', 'Book an appointment'],
    }

  if (has('telehealth', 'video', 'online consult', 'remote', 'virtual', 'from home'))
    return {
      text: 'Yes — most follow-ups and many first consultations can be done by secure video. You\'ll get a join link in your portal and a reminder before the call; no downloads needed.\n\nIf the doctor thinks you need to be seen in person, they\'ll arrange it on the call.',
      link: { to: '/telehealth', label: 'How telehealth works' },
      chips: ['Book an appointment', 'Services & prices'],
    }

  if (has('portal', 'record', 'result', 'lab', 'login', 'sign in', 'account', 'password'))
    return {
      text: 'Your patient portal holds appointments, medical records, lab results, invoices and secure messages with your care team.\n\nSign in with the email you booked with — results appear there as soon as a clinician has reviewed them.',
      link: { to: '/portal', label: 'Open my portal' },
      chips: ['Book an appointment', 'Talk to a human'],
    }

  if (has('phone', 'call', 'number', 'contact', 'email'))
    return {
      text: `You can reach us on ${CLINIC.phone} during opening hours (${CLINIC.hours}), by email at ${CLINIC.email}, or on the urgent line ${CLINIC.urgent} any time.`,
      chips: ['Book an appointment', 'Opening hours'],
    }

  if (has('thank', 'great', 'perfect', 'awesome', 'cheers'))
    return { text: 'Any time — glad I could help. Anything else about booking, services or your visit?', chips: AI_CHIPS }

  if (has('hello', 'hi ', 'hey', 'good morning', 'good afternoon', 'good evening', 'salam'))
    return {
      text: 'Hello, and welcome to Lumera Health. I can help with services, prices, opening hours and booking — what would you like to do?',
      chips: AI_CHIPS,
    }

  return {
    text: 'I can help with booking, services and prices, our doctors, opening hours, telehealth and your patient portal. For anything medical, I\'ll point you to a clinician rather than guess.\n\nWhat would you like to do?',
    chips: [...AI_CHIPS, 'Our doctors'],
  }
}

function liveReply(raw) {
  const t = raw.toLowerCase()
  if (/(move|reschedule|change|cancel)/.test(t))
    return 'Of course — I can offer tomorrow at 9:00 AM or 11:30 AM with Dr. Rahman. Which suits you better? I\'ll update your portal as soon as you confirm.'
  if (/(invoice|bill|pay|receipt)/.test(t))
    return 'I\'ve sent a copy to your patient portal under Billing — you can pay there by card or Apple Pay, and I\'ll email the receipt too.'
  if (/(park|direction|where|address)/.test(t))
    return `We're at ${CLINIC.address} with on-site parking right outside Suite 400. Arrive 10 minutes early and we'll check you in at the front desk.`
  if (/(book|appointment|slot)/.test(t))
    return 'I can book that for you right here, or send you the booking link if you\'d rather pick a time yourself. What day works best?'
  if (/(result|lab|record)/.test(t))
    return 'Your latest results are in Medical Records in your portal. Your doctor will walk through them at your next visit — anything specific worrying you in the meantime?'
  if (/(thank|great|perfect)/.test(t))
    return 'You\'re very welcome. Anything else I can do for you today?'
  return 'Thanks for that — I\'ve noted it on your file and the care team will follow up shortly. Is there anything else I can help with right now?'
}

export default function ChatWidget() {
  const { services, settings } = useStore()
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState('ai')
  const [typing, setTyping] = useState(false)
  const [draft, setDraft] = useState('')
  const [aiMsgs, setAiMsgs] = useState(() => [msg('bot',
    'Hi, I’m Lumi, Lumera’s virtual assistant. I can help with services, timings and booking — how can I help?',
    { chips: AI_CHIPS })])
  const [liveMsgs, setLiveMsgs] = useState([])
  const bodyRef = useRef(null)
  const inputRef = useRef(null)
  const timers = useRef([])

  const msgs = mode === 'ai' ? aiMsgs : liveMsgs
  const setMsgs = mode === 'ai' ? setAiMsgs : setLiveMsgs

  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  useEffect(() => {
    const el = bodyRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [msgs, typing, open, mode])
  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const onKey = e => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (settings?.clinic && settings.clinic.chat === false) return null

  const joinLive = () => {
    setMode('live')
    setLiveMsgs(prev => prev.length ? prev : [
      msg('system', 'Emma · Front Desk joined the chat'),
      msg('bot', 'Hi there, Emma from the Lumera front desk. I can see your conversation with Lumi — how can I help?'),
    ])
  }

  const send = raw => {
    const text = (raw ?? draft).trim()
    if (!text || typing) return
    if (text === 'Talk to a human' && mode === 'ai') {
      setAiMsgs(prev => [...prev, msg('me', text)])
      setDraft(''); setTyping(true)
      timers.current.push(setTimeout(() => {
        setTyping(false)
        setAiMsgs(prev => [...prev, msg('bot', 'Of course — connecting you with our front desk now. They’ll see this conversation so you won’t repeat yourself.')])
        timers.current.push(setTimeout(joinLive, 650))
      }, 700))
      return
    }
    setMsgs(prev => [...prev, msg('me', text)])
    setDraft(''); setTyping(true)
    timers.current.push(setTimeout(() => {
      setTyping(false)
      if (mode === 'ai') {
        const r = aiReply(text, services)
        setAiMsgs(prev => [...prev, msg('bot', r.text, { link: r.link, chips: r.chips })])
        if (r.switchToLive) timers.current.push(setTimeout(joinLive, 900))
      } else {
        setLiveMsgs(prev => [...prev, msg('bot', liveReply(text))])
      }
    }, 750 + Math.random() * 450))
  }

  const lastBotChips = [...msgs].reverse().find(m => m.from === 'bot' && m.chips)?.chips
  const chips = typing ? [] : (lastBotChips || (mode === 'ai' ? AI_CHIPS : LIVE_CHIPS))

  if (!open) {
    return (
      <button type="button" className="chat-fab" onClick={() => setOpen(true)}
        aria-label="Ask Lumera — open chat assistant" aria-haspopup="dialog">
        <Icon name="bot" size={21} />Ask Lumera<span className="ping" aria-hidden="true" />
      </button>
    )
  }

  return (
    <section className="chat-panel" role="dialog" aria-modal="false" aria-label="Lumera Concierge chat">
      <div className="chat-head">
        <span style={{ background: 'rgba(255,255,255,.16)', borderRadius: 14, width: 44, height: 44, display: 'grid', placeItems: 'center', flex: 'none' }}>
          <Icon name="bot" size={24} />
        </span>
        <div className="f1" style={{ minWidth: 0 }}>
          <div className="b" style={{ fontSize: 16 }}>Lumera Concierge</div>
          <div className="small row ac g6" style={{ color: '#BFE3DE' }}>
            <span className="dot" />{mode === 'ai' ? 'Online · replies instantly' : 'Emma · Front Desk · typically replies in 2 min'}
          </div>
        </div>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close chat"
          style={{ color: '#fff', display: 'grid', placeItems: 'center', width: 38, height: 38, borderRadius: 12, background: 'rgba(255,255,255,.14)' }}>
          <Icon name="x" size={18} />
        </button>
      </div>

      <div className="row" role="tablist" aria-label="Chat mode"
        style={{ gap: 4, padding: '10px 14px 0', background: 'linear-gradient(170deg,#F8F5EF,#EEF6F5)' }}>
        {[['ai', 'AI Assistant', 'bot'], ['live', 'Live chat', 'msg']].map(([id, label, icon]) => (
          <button key={id} type="button" role="tab" aria-selected={mode === id}
            onClick={() => (id === 'live' ? joinLive() : setMode('ai'))}
            className="row ac jc g6 f1"
            style={{ minHeight: 40, borderRadius: 12, fontWeight: 700, fontSize: 13.5, cursor: 'pointer',
              background: mode === id ? '#fff' : 'rgba(255,255,255,.45)',
              color: mode === id ? '#0B7F7C' : '#5E7384',
              boxShadow: mode === id ? '0 4px 14px rgba(12,51,71,.12)' : 'none' }}>
            <Icon name={icon} size={16} />{label}
          </button>
        ))}
      </div>

      <div className="chat-body" ref={bodyRef} aria-live="polite">
        {msgs.map(m => m.from === 'system' ? (
          <div key={m.id} className="tc small sb muted" style={{ padding: '4px 0' }}>
            <span style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: 999, padding: '5px 13px' }}>{m.text}</span>
          </div>
        ) : (
          <div key={m.id} className="row" style={{ gap: 9, alignItems: 'flex-end', flexDirection: m.from === 'me' ? 'row-reverse' : 'row' }}>
            {m.from === 'bot' && (mode === 'live'
              ? <Avatar preset="lena" size={30} />
              : <span className="ibox l" style={{ width: 30, height: 30, borderRadius: 10 }}><Icon name="bot" size={17} /></span>)}
            <div className={'bubble ' + (m.from === 'me' ? 'me' : 'them')} style={{ whiteSpace: 'pre-line' }}>
              {m.text}
              {m.link && (
                <div style={{ marginTop: 11 }}>
                  <Link to={m.link.to} onClick={() => setOpen(false)} className="btn p xs">
                    {m.link.label}<Icon name="arr" size={13} />
                  </Link>
                </div>
              )}
              <div className="meta">{m.from === 'me' ? 'You' : mode === 'live' ? 'Emma · Front Desk' : 'Lumi · AI Concierge'}</div>
            </div>
          </div>
        ))}
        {typing && <div className="typing" aria-label="Assistant is typing"><i /><i /><i /></div>}
      </div>

      {chips.length > 0 && (
        <div className="quick-row" aria-label="Suggested replies">
          {chips.map(c => <button key={c} type="button" className="quick" onClick={() => send(c)}>{c}</button>)}
        </div>
      )}

      <div className="chat-foot">
        <form className="composer" style={{ marginTop: 0 }} onSubmit={e => { e.preventDefault(); send() }}>
          <input ref={inputRef} className="inp" value={draft} onChange={e => setDraft(e.target.value)}
            placeholder={mode === 'ai' ? 'Ask me anything…' : 'Write a message…'}
            aria-label={mode === 'ai' ? 'Ask the AI assistant' : 'Message the front desk'} />
          <button type="submit" className="btn p" disabled={!draft.trim() || typing}
            aria-label="Send message" style={{ minHeight: 48, padding: '0 18px' }}>
            <Icon name="send" size={17} />
          </button>
        </form>
        <p className="disclaimer">{DISCLAIMER}</p>
      </div>
    </section>
  )
}
