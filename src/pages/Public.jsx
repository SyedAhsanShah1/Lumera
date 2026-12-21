import React, { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useStore, DOCTORS, CLINIC } from '../store/store.jsx'
import { Icon, Avatar, ArchPortrait, Orb, Plus3D, Capsule, Ring3D, Btn, Chip, IBox, Stars, Field, Empty, MapPanel } from '../components/ui.jsx'
import { Reveal } from '../components/chrome.jsx'

/* ---------------- shared bits ---------------- */
const TONES = ['', 'v', 'c', 'l']
function SecHead({ eyebrow, title, lead, center }) {
  return (
    <Reveal className={'sec-head' + (center ? ' center' : '')}>
      <span className="eyebrow">{eyebrow}</span>
      <h2 className="h2">{title}</h2>
      {lead && <p className="lead" style={{ fontSize: 16.5 }}>{lead}</p>}
    </Reveal>
  )
}
function Faq({ items, defaultOpen = 0 }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="col g12">
      {items.map((it, i) => {
        const isOpen = open === i
        return (
          <div key={it.q} className="card" style={{ borderRadius: 20, overflow: 'hidden' }}>
            <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : i)}
              style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, padding: '19px 22px', textAlign: 'left', fontWeight: 600, fontSize: 15.5, minHeight: 58 }}>
              {it.q}
              <span style={{ flex: 'none', width: 32, height: 32, borderRadius: '50%', display: 'grid', placeItems: 'center', background: isOpen ? 'var(--grad)' : 'var(--mint)', color: isOpen ? '#fff' : '#0B7F7C', transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform .25s ease, background .25s ease' }}>
                <Icon name="chd" size={16} />
              </span>
            </button>
            {isOpen && <p className="muted" style={{ padding: '0 22px 20px', fontSize: 14.5, lineHeight: 1.65, maxWidth: 760 }}>{it.a}</p>}
          </div>
        )
      })}
    </div>
  )
}
const FAQS = [
  { q: 'How quickly can I get an appointment?', a: 'Most patients are seen within 3–5 days, and same-day slots open every morning. Live availability is shown during booking — pick a doctor and time, and your confirmation arrives by email and SMS within minutes.' },
  { q: 'Do you offer online consultations?', a: 'Yes. Telehealth visits run in a secure, end-to-end encrypted video room — no app download needed. You receive a join link before your appointment, and your summary, prescriptions and follow-up plan land in your patient portal right after.' },
  { q: 'Which insurance plans do you accept?', a: 'We work with Northstar Health, Cedar Mutual, Beacon Care, Alpine Shield, Summit PPO and Harbor Health, and we accept cards, Apple / Google Pay, HSA / FSA and instalments. Every price is shown before you book — no surprises after your visit.' },
  { q: 'How do I reschedule or cancel?', a: 'Use the Manage booking page with your booking reference and email, or open your patient portal. Rescheduling and cancellation are free up to 24 hours before your appointment.' },
  { q: 'Is my medical information secure?', a: 'Yes. Records are encrypted in transit and at rest, access is role-based, and we are HIPAA-ready and ISO 9001 certified. You control who sees your records from your portal at any time.' },
]
function ServiceCard({ s, i = 0 }) {
  return (
    <article className="card svc-card">
      <div className="row jb ac">
        <IBox icon={s.icon} tone={TONES[i % 4]} />
        <Chip tone="t">{s.category}</Chip>
      </div>
      <h3>{s.title}</h3>
      <p>{s.desc}</p>
      <div className="svc-meta">
        <Chip icon="clock">{s.duration} min</Chip>
        <Chip icon="dollar">From ${s.price}</Chip>
      </div>
      <div className="row g10 wrap" style={{ marginTop: 4 }}>
        <Btn to={`/book?service=${s.id}`} variant="p" size="sm" arrow>Book</Btn>
        <Btn to={`/services/${s.id}`} variant="o" size="sm">Details</Btn>
      </div>
    </article>
  )
}
function DoctorCard({ d }) {
  return (
    <article className="card doc-card">
      <div className="row jb ac">
        <Avatar preset={d.avatar} clinician size={72} />
        <span className="chip a"><Icon name="star" size={14} />{d.rating.toFixed(1)} · {d.reviews} reviews</span>
      </div>
      <div>
        <h3>{d.name}</h3>
        <p className="muted small" style={{ marginTop: 3 }}>{d.role} · {d.specialty}</p>
        <p className="small sb" style={{ marginTop: 2 }}>{d.cred} · {d.exp} yrs experience</p>
      </div>
      <div className="row g8 wrap">
        {d.focus.slice(0, 2).map(f => <Chip key={f} tone="t">{f}</Chip>)}
      </div>
      <p className="small" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span className="dot" aria-hidden="true" />Next available · <b>{d.next}</b>
      </p>
      <div className="row g10 wrap" style={{ marginTop: 'auto' }}>
        <Btn to={`/book?doctor=${d.id}`} variant="p" size="sm" arrow>Book</Btn>
        <Btn to={`/doctors/${d.id}`} variant="o" size="sm">Profile</Btn>
      </div>
    </article>
  )
}
function CtaBand() {
  return (
    <section className="section" style={{ paddingTop: 10 }}>
      <div className="wrap-page">
        <Reveal>
          <div className="cta-band">
            <Orb size={150} violet style={{ position: 'absolute', right: 40, top: -50, opacity: .9 }} />
            <Capsule size={120} style={{ position: 'absolute', right: 190, bottom: 26, opacity: .85 }} />
            <span className="eyebrow" style={{ color: '#7FE3D3' }}>Same-week appointments</span>
            <h2 className="disp" style={{ margin: '14px 0 14px' }}>Your next appointment is <span className="ser gt2">two minutes</span> away.</h2>
            <p style={{ color: '#C9E6E2', maxWidth: 560, lineHeight: 1.65 }}>
              Book in person or by video, see the price before you commit, and manage everything from your patient portal.
            </p>
            <div className="row g12 wrap" style={{ marginTop: 28, position: 'relative', zIndex: 1 }}>
              <Btn to="/book" variant="g" size="lg" arrow>Book an Appointment</Btn>
              <Btn to="/telehealth" variant="o" size="lg" icon="video">Start a video consult</Btn>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
function PageHero({ eyebrow, title, lead, children }) {
  return (
    <section className="page-hero">
      <div className="wrap-page rel">
        <Ring3D size={84} style={{ position: 'absolute', right: 30, top: 6, opacity: .8 }} />
        <Reveal>
          <span className="eyebrow">{eyebrow}</span>
          <h1 className="disp">{title}</h1>
          {lead && <p className="lead" style={{ maxWidth: 640 }}>{lead}</p>}
          {children}
        </Reveal>
      </div>
    </section>
  )
}

/* ---------------- Home ---------------- */
export function Home() {
  const store = useStore()
  const services = store.services.filter(s => s.active)
  const [theme, setTheme] = useState('Dental')
  const specialties = [
    { name: 'Dental', icon: 'tooth', sub: 'Cleanings · Implants · Aligners' },
    { name: 'Dermatology', icon: 'spark', sub: 'Skin checks · Laser · Aesthetics' },
    { name: 'Pediatrics', icon: 'baby', sub: 'Check-ups · Vaccinations · Growth' },
    { name: 'Physiotherapy', icon: 'bone', sub: 'Assessment · Rehab · Sports' },
    { name: 'Veterinary', icon: 'paw', sub: 'Wellness · Surgery · Dental' },
    { name: 'Cardiology', icon: 'heart', sub: 'ECG · Echo · Prevention' },
  ]
  const testimonials = [
    { name: 'Amelia Hart', preset: 'amelia', meta: 'Patient since 2023 · Verified review', quote: 'From booking to follow-up, it felt like the clinic was genuinely on my side. I never once had to chase an answer.' },
    { name: 'Raj Patel', preset: 'raj', meta: 'Cardiology patient · Verified review', quote: 'Online consult was seamless — prescription arrived in minutes, and Dr. Okafor explained every result in plain language.' },
    { name: 'Grace Mensah', preset: 'grace', meta: 'Patient since 2021 · Verified review', quote: 'The portal makes everything so clear. Invoices, records, screening results — all in one place, reviewed with me the same day.' },
  ]
  return (
    <>
      {/* hero */}
      <section className="hero">
        <div className="wrap-page">
          <div className="hero-grid">
            <Reveal>
              <span className="chip t" style={{ minHeight: 36, padding: '6px 16px' }}>
                <span className="dot" aria-hidden="true" />Accepting new patients · Same-week appointments
              </span>
              <h1 className="disp">Healthcare that <span className="ser gt">effortlessly</span> feels personal.</h1>
              <p className="lead">Expert physicians, modern technology and genuine time for every patient — from first booking to long-term care, all in one beautifully simple experience.</p>
              <div className="hero-cta">
                <Btn to="/book" variant="p" size="lg" arrow>Book an Appointment</Btn>
                <Btn to="/services" variant="g" size="lg">Explore Our Services</Btn>
              </div>
              <div className="hero-proof">
                <div className="avs" aria-hidden="true">
                  {['amelia', 'raj', 'grace', 'mei'].map(p => <Avatar key={p} preset={p} size={44} />)}
                  <span className="av-more">+12k</span>
                </div>
                <div>
                  <div className="row ac g8"><b style={{ fontSize: 17 }}>4.9</b><Stars n={5} /></div>
                  <p className="small muted">from 2,310 verified patient reviews</p>
                </div>
              </div>
            </Reveal>
            <Reveal delay={120}>
              <div className="hero-visual">
                <Orb size={104} style={{ position: 'absolute', left: 6, top: 6, zIndex: 2 }} />
                <Plus3D size={66} style={{ position: 'absolute', right: 10, top: 26, zIndex: 2 }} />
                <Capsule size={104} style={{ position: 'absolute', right: 26, bottom: 8, zIndex: 2 }} />
                <ArchPortrait preset="sofia" />
                <div className="glass hero-glass hg-next">
                  <IBox icon="calendar" small />
                  <div>
                    <div className="cap">Next available</div>
                    <div className="val">Today · 3:30 PM</div>
                  </div>
                  <Btn to="/book?doctor=sofia" variant="d" size="xs">Book</Btn>
                </div>
                <div className="glass hero-glass hg-rate">
                  <div className="row ac g6"><span className="val" style={{ fontSize: 24 }}>4.9</span><span className="muted sb">/5</span><Stars n={5} size={13} /></div>
                  <div className="cap">Patient satisfaction</div>
                </div>
                <div className="glass hero-glass hg-video">
                  <Avatar preset="daniel" clinician size={46} />
                  <div>
                    <div className="val" style={{ fontSize: 14.5 }}>Video consultation</div>
                    <div className="cap">Dr. Okafor · starts in 2 min</div>
                  </div>
                  <Btn to="/telehealth" variant="v" size="xs" icon="video" aria-label="About telehealth video consultations">Join</Btn>
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={80}>
            <div className="stats-band">
              <Ring3D size={170} style={{ position: 'absolute', right: -50, top: -70, opacity: .5 }} />
              {[['15+ yrs', 'Clinical excellence'], ['38,000', 'Patients cared for'], ['24', 'Board-certified specialists'], ['98%', 'Would recommend us']].map(([num, lbl]) => (
                <div key={lbl} className="stat"><div className="num">{num}</div><div className="lbl">{lbl}</div></div>
              ))}
            </div>
            <div className="trust-row">
              <Chip tone="t" icon="shield">HIPAA-ready</Chip>
              <Chip tone="v" icon="award">ISO 9001 certified</Chip>
              <Chip icon="lock">Encrypted records</Chip>
              <Chip icon="zap">Same-week appointments</Chip>
              <Chip icon="tag">Transparent pricing</Chip>
            </div>
          </Reveal>
        </div>
      </section>

      {/* services preview */}
      <section className="section">
        <div className="wrap-page">
          <div className="row jb ac wrap g16">
            <SecHead eyebrow="Our Services" title={<>Specialised care, <span className="ser gt">designed</span> around you</>}
              lead="Every pathway is built with the same promise: more time, clearer answers and a team that follows through." />
            <Btn to="/services" variant="o" arrow>View all services</Btn>
          </div>
          <div className="grid-3">
            {services.map((s, i) => <Reveal key={s.id} delay={(i % 3) * 70}><ServiceCard s={s} i={i} /></Reveal>)}
          </div>
        </div>
      </section>

      {/* how it works */}
      <section className="section" style={{ paddingTop: 6 }}>
        <div className="wrap-page">
          <SecHead center eyebrow="How it works" title={<>Booked in minutes, <span className="ser gt">cared</span> for properly</>} />
          <div className="grid-3">
            {[
              { icon: 'calendar', t: '1 · Book in two minutes', d: 'Choose a service, doctor and time — in person or by video. Live availability, upfront pricing, instant confirmation by email and SMS.' },
              { icon: 'steth', t: '2 · Meet your doctor', d: 'Unhurried 20–60 minute appointments with board-certified specialists who explain the “why” behind every test and treatment.' },
              { icon: 'refresh', t: '3 · Follow up, effortlessly', d: 'Results, prescriptions, invoices and messages live in your patient portal — with telehealth check-ins that keep your plan on track.' },
            ].map((s, i) => (
              <Reveal key={s.t} delay={i * 80}>
                <div className="card step-card" style={{ height: '100%' }}>
                  <div className="step-num">{i + 1}</div>
                  <IBox icon={s.icon} tone={TONES[i]} />
                  <h3 className="disp" style={{ fontSize: 20, margin: '16px 0 8px' }}>{s.t.slice(4)}</h3>
                  <p className="muted" style={{ fontSize: 14.5, lineHeight: 1.65 }}>{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* telehealth + portal split */}
      <section className="section" style={{ paddingTop: 6 }}>
        <div className="wrap-page">
          <div className="grid-2">
            <Reveal>
              <div className="cta-band" style={{ height: '100%', padding: 42 }}>
                <Orb size={110} style={{ position: 'absolute', right: 24, top: -34 }} />
                <span className="eyebrow" style={{ color: '#7FE3D3' }}>Telehealth</span>
                <h2 className="disp" style={{ margin: '12px 0 12px', fontSize: 'clamp(27px,3vw,36px)' }}>Care from <span className="ser gt2">anywhere</span>, without the waiting room.</h2>
                <p style={{ color: '#C9E6E2', lineHeight: 1.65, maxWidth: 440 }}>Secure HD video visits with your own doctor — join from one link, share documents in the call, and get your summary and prescription minutes later.</p>
                <div className="row g12 wrap" style={{ marginTop: 24, position: 'relative', zIndex: 1 }}>
                  <Btn to="/book" variant="g" icon="video">Book a video visit</Btn>
                  <Btn to="/telehealth" variant="o">How telehealth works</Btn>
                </div>
              </div>
            </Reveal>
            <Reveal delay={90}>
              <div className="card" style={{ height: '100%', padding: 42, borderRadius: 36 }}>
                <span className="eyebrow">Patient portal</span>
                <h2 className="disp" style={{ margin: '12px 0 12px', fontSize: 'clamp(27px,3vw,36px)' }}>Everything about your care, <span className="ser gt">one place</span>.</h2>
                <p className="muted" style={{ lineHeight: 1.65, maxWidth: 440 }}>Appointments, lab results with reference ranges, invoices, prescriptions and secure messaging — reschedule in two taps, any time.</p>
                <div className="row g8 wrap" style={{ margin: '20px 0 24px' }}>
                  <Chip tone="t" icon="calendar">Appointments</Chip>
                  <Chip tone="v" icon="file">Medical records</Chip>
                  <Chip tone="c" icon="card">Billing</Chip>
                  <Chip icon="msg">Messages</Chip>
                </div>
                <div className="row g12 wrap">
                  <Btn to="/signin" variant="d" arrow>Open my portal</Btn>
                  <Btn to="/manage" variant="o">Manage a booking</Btn>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* doctors preview */}
      <section className="section" style={{ paddingTop: 6 }}>
        <div className="wrap-page">
          <div className="row jb ac wrap g16">
            <SecHead eyebrow="Meet the team" title={<>Doctors who take the <span className="ser gt">time</span> to listen</>} />
            <Btn to="/doctors" variant="o" arrow>Meet all doctors</Btn>
          </div>
          <div className="grid-4">
            {DOCTORS.slice(0, 4).map((d, i) => <Reveal key={d.id} delay={i * 70}><DoctorCard d={d} /></Reveal>)}
          </div>
        </div>
      </section>

      {/* testimonials */}
      <section className="section" style={{ paddingTop: 6 }}>
        <div className="wrap-page">
          <SecHead center eyebrow="Patient stories" title={<>Loved by the people <span className="ser gt">we care</span> for</>} />
          <div className="grid-3">
            {testimonials.map((t, i) => (
              <Reveal key={t.name} delay={i * 80}>
                <figure className="card testi-card" style={{ height: '100%' }}>
                  <Stars n={5} />
                  <blockquote><p>“{t.quote}”</p></blockquote>
                  <figcaption className="row ac g12">
                    <Avatar preset={t.preset} size={48} />
                    <span><b style={{ display: 'block' }}>{t.name}</b><span className="small muted">{t.meta}</span></span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* specialty themes strip */}
      <section className="section" style={{ paddingTop: 6 }}>
        <div className="wrap-page">
          <Reveal>
            <div className="card" style={{ padding: 38, borderRadius: 32 }}>
              <div className="row jb ac wrap g16" style={{ marginBottom: 22 }}>
                <div>
                  <span className="eyebrow">One platform, every specialty</span>
                  <h2 className="disp" style={{ fontSize: 'clamp(26px,3vw,34px)', marginTop: 10 }}>Same calm experience, <span className="ser gt">rebranded</span> for your clinic.</h2>
                </div>
                <Chip tone="v" icon="spark">Previewing · {theme}</Chip>
              </div>
              <div className="grid-3">
                {specialties.map(sp => {
                  const on = theme === sp.name
                  return (
                    <button key={sp.name} type="button" aria-pressed={on}
                      onClick={() => { setTheme(sp.name); store.toast(`${sp.name} theme preview — same booking, portal and telehealth, re-skinned for ${sp.name.toLowerCase()}.`) }}
                      style={{ textAlign: 'left', padding: 20, borderRadius: 20, border: on ? '2px solid var(--teal)' : '1.5px solid var(--line)', background: on ? 'linear-gradient(160deg,#fff,#F0FBF8)' : '#fff', minHeight: 92, transition: 'border-color .15s ease, transform .15s ease' }}>
                      <span className="row ac g12">
                        <IBox icon={sp.icon} tone={on ? '' : 'l'} small />
                        <span><b style={{ display: 'block', fontSize: 15.5 }}>{sp.name}</b><span className="small muted">{sp.sub}</span></span>
                      </span>
                    </button>
                  )
                })}
              </div>
              <p className="small muted" style={{ marginTop: 18 }}>Tap a specialty to preview how the platform re-skins — booking, portal, telehealth and the clinic dashboard stay exactly as effortless.</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section className="section" style={{ paddingTop: 6 }}>
        <div className="wrap-page">
          <div className="grid-2" style={{ alignItems: 'start' }}>
            <div>
              <SecHead eyebrow="FAQ" title={<>Answers, <span className="ser gt">before</span> you ask</>}
                lead="Can’t find what you need? Our care team replies within the hour during opening times." />
              <div className="row g12 wrap">
                <Btn to="/contact" variant="d" icon="msg">Ask the care team</Btn>
                <a className="btn o" href={`tel:${CLINIC.phone}`}><Icon name="phone" size={17} />{CLINIC.phone}</a>
              </div>
            </div>
            <Reveal delay={80}><Faq items={FAQS} /></Reveal>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  )
}

/* ---------------- Services ---------------- */
export function Services() {
  const store = useStore()
  const active = store.services.filter(s => s.active)
  const cats = useMemo(() => ['All services', ...Array.from(new Set(active.map(s => s.category)))], [active])
  const [cat, setCat] = useState('All services')
  const [q, setQ] = useState('')
  const shown = active.filter(s =>
    (cat === 'All services' || s.category === cat) &&
    (s.title + ' ' + s.desc + ' ' + s.category).toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <>
      <PageHero eyebrow="Services & specialties"
        title={<>Everything you need, <span className="ser gt">one</span> trusted team</>}
        lead="Interchangeable service modules — rename, reorder and re-skin per specialty in minutes. Transparent pricing on every card, before you book." />
      <section className="section" style={{ paddingTop: 18 }}>
        <div className="wrap-page">
          <div className="filter-bar">
            <div className="tabs" role="tablist" aria-label="Filter services by category">
              {cats.map(c => (
                <button key={c} type="button" role="tab" aria-selected={cat === c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>
              ))}
            </div>
            <label className="sbox">
              <Icon name="search" size={17} />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search services…" aria-label="Search services" />
              {q && <button type="button" onClick={() => setQ('')} aria-label="Clear search" style={{ display: 'grid', placeItems: 'center', minWidth: 32, minHeight: 32 }}><Icon name="x" size={15} /></button>}
            </label>
          </div>
          {shown.length === 0 ? (
            <div className="card"><Empty icon="search" title="No services match that search" body="Try a different keyword, or browse all services — our care team can also point you to the right appointment." />
              <div className="tc" style={{ paddingBottom: 28 }}><Btn variant="o" onClick={() => { setQ(''); setCat('All services') }}>Show all services</Btn></div>
            </div>
          ) : (
            <div className="grid-3">
              {shown.map((s, i) => <Reveal key={s.id} delay={(i % 3) * 60}><ServiceCard s={s} i={i} /></Reveal>)}
            </div>
          )}
          <Reveal>
            <div className="trust-row" style={{ marginTop: 38 }}>
              <Chip tone="t" icon="shield">HIPAA-ready &amp; encrypted</Chip>
              <Chip tone="v" icon="award">Board-certified specialists</Chip>
              <Chip icon="zap">Same-week appointments</Chip>
              <Chip icon="tag">Transparent pricing</Chip>
              <Chip icon="video">Online consultations</Chip>
            </div>
          </Reveal>
        </div>
      </section>
      <CtaBand />
    </>
  )
}

const INCLUDED = {
  primary: ['Unhurried physician assessment (30 min)', 'Same-day basic labs where needed', 'Written care plan in your portal', 'Follow-up messaging with your care team'],
  diagnostics: ['On-site imaging & lab work', 'ECG, ultrasound and blood panels', 'Same-day results reviewed with a physician', 'Next steps agreed together, in plain language'],
  preventive: ['Age- and history-tailored screening', 'Vaccination review & boosters', 'Lifestyle and risk assessment', 'A prevention plan you can actually follow'],
  specialist: ['Direct access — no referral maze', 'Evidence-based treatment pathway', 'Board-certified specialist', 'Coordinated follow-up in your portal'],
  procedures: ['Calm, private treatment rooms', 'Minimally invasive techniques', 'Clear aftercare instructions', 'Follow-up visit built into the plan'],
  followup: ['Telehealth review with your doctor', 'Secure messaging between visits', 'Progress tracking in your portal', 'Plan adjustments as you improve'],
}
export function ServiceDetail() {
  const { id } = useParams()
  const store = useStore()
  const s = store.services.find(x => x.id === id && x.active)
  if (!s) return (
    <section className="section"><div className="wrap-page"><div className="card">
      <Empty icon="search" title="That service isn’t available" body="It may have been renamed or paused. Browse our current services to find the right appointment." />
      <div className="tc" style={{ paddingBottom: 28 }}><Btn to="/services" variant="p" arrow>Browse services</Btn></div>
    </div></div></section>
  )
  const included = INCLUDED[s.id] || ['Unhurried appointment with a specialist', 'Clear plan before you leave', 'Summary in your patient portal', 'Follow-up messaging included']
  const related = store.services.filter(x => x.active && x.id !== s.id).slice(0, 3)
  return (
    <>
      <section className="page-hero">
        <div className="wrap-page rel">
          <Orb size={92} violet style={{ position: 'absolute', right: 26, top: 0, opacity: .85 }} />
          <Reveal>
            <p className="small muted" style={{ marginBottom: 18 }}>
              <Link to="/services" className="b" style={{ color: '#0B7F7C' }}>Services</Link> <span aria-hidden="true">›</span> {s.title}
            </p>
            <div className="row ac g16 wrap">
              <IBox icon={s.icon} size={28} />
              <Chip tone="t">{s.category}</Chip>
              <Chip icon="clock">{s.duration} min · in person or online</Chip>
            </div>
            <h1 className="disp">{s.title.split(' ').slice(0, -1).join(' ')} <span className="ser gt">{s.title.split(' ').slice(-1)}</span></h1>
            <p className="lead" style={{ maxWidth: 680 }}>{s.detail}</p>
            <div className="row g12 wrap" style={{ marginTop: 26 }}>
              <Btn to={`/book?service=${s.id}`} variant="p" size="lg" arrow>Book this service</Btn>
              <a className="btn g" href={`tel:${CLINIC.phone}`} style={{ minHeight: 58, padding: '0 30px', fontSize: 16 }}><Icon name="phone" size={17} />Call us</a>
            </div>
          </Reveal>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 34 }}>
        <div className="wrap-page">
          <div className="grid-2" style={{ alignItems: 'start' }}>
            <Reveal>
              <div className="card" style={{ padding: 34, borderRadius: 28 }}>
                <h2 className="disp" style={{ fontSize: 26, marginBottom: 18 }}>What’s <span className="ser gt">included</span></h2>
                <ul className="col g12" style={{ listStyle: 'none' }}>
                  {included.map(item => (
                    <li key={item} className="row g12" style={{ alignItems: 'flex-start' }}>
                      <span style={{ flex: 'none', width: 26, height: 26, borderRadius: '50%', background: 'var(--mint)', color: '#0B7F7C', display: 'grid', placeItems: 'center', marginTop: 1 }}><Icon name="check" size={14} /></span>
                      <span style={{ fontSize: 15 }}>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="row g8 wrap" style={{ marginTop: 24 }}>
                  <Chip tone="t" icon="shield">Private by design</Chip>
                  <Chip tone="v" icon="refresh">Free rescheduling up to 24h before</Chip>
                </div>
              </div>
            </Reveal>
            <Reveal delay={90}>
              <div className="col g20">
                <div className="cta-band" style={{ padding: 34, borderRadius: 28 }}>
                  <p style={{ color: '#BFE3DE', fontSize: 13, fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase' }}>Starting from</p>
                  <p className="disp" style={{ fontSize: 52, margin: '6px 0 4px' }}>${s.price}</p>
                  <p style={{ color: '#C9E6E2' }}>{s.duration} min · in-person or online · price confirmed before you book</p>
                  <div style={{ marginTop: 22, position: 'relative', zIndex: 1 }}>
                    <Btn to={`/book?service=${s.id}`} variant="g" size="lg" arrow>Book Appointment</Btn>
                  </div>
                </div>
                <div className="card" style={{ padding: 28, borderRadius: 28 }}>
                  <h3 className="disp" style={{ fontSize: 20, marginBottom: 14 }}>Doctors for this service</h3>
                  <div className="col g12">
                    {DOCTORS.slice(0, 3).map(d => (
                      <div key={d.id} className="row jb ac g12 wrap">
                        <span className="row ac g12">
                          <Avatar preset={d.avatar} clinician size={46} />
                          <span><b style={{ display: 'block', fontSize: 14.5 }}>{d.name}</b><span className="small muted">{d.specialty} · next {d.next}</span></span>
                        </span>
                        <Btn to={`/book?service=${s.id}&doctor=${d.id}`} variant="o" size="xs">Book</Btn>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>

          <div style={{ marginTop: 64 }}>
            <SecHead eyebrow="Related services" title={<>Often booked <span className="ser gt">together</span></>} />
            <div className="grid-3">
              {related.map((r, i) => <Reveal key={r.id} delay={i * 70}><ServiceCard s={r} i={i + 1} /></Reveal>)}
            </div>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  )
}

/* ---------------- Doctors ---------------- */
export function Doctors() {
  const [q, setQ] = useState('')
  const [spec, setSpec] = useState('All specialties')
  const specs = ['All specialties', ...Array.from(new Set(DOCTORS.map(d => d.specialty)))]
  const shown = DOCTORS.filter(d =>
    (spec === 'All specialties' || d.specialty === spec) &&
    (d.name + ' ' + d.specialty + ' ' + d.focus.join(' ') + ' ' + d.langs.join(' ')).toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <>
      <PageHero eyebrow="Our doctors"
        title={<>Doctors who take the <span className="ser gt">time</span> to listen</>}
        lead="Board-certified, multilingual and rated 4.8+ by thousands of patients. Pick your doctor, or let us match you with the first available." />
      <section className="section" style={{ paddingTop: 18 }}>
        <div className="wrap-page">
          <div className="filter-bar">
            <div className="row g8 wrap" role="group" aria-label="Filter doctors by specialty">
              {specs.map(sp => (
                <button key={sp} type="button" aria-pressed={spec === sp} onClick={() => setSpec(sp)}
                  className={'chip' + (spec === sp ? ' t' : '')} style={{ minHeight: 40, padding: '8px 16px', cursor: 'pointer' }}>{sp}</button>
              ))}
            </div>
            <label className="sbox">
              <Icon name="search" size={17} />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search name, specialty or language…" aria-label="Search doctors" />
              {q && <button type="button" onClick={() => setQ('')} aria-label="Clear search" style={{ display: 'grid', placeItems: 'center', minWidth: 32, minHeight: 32 }}><Icon name="x" size={15} /></button>}
            </label>
          </div>
          {shown.length === 0 ? (
            <div className="card"><Empty icon="users" title="No doctors match that search" body="Try another specialty or language — or book with the first available doctor and we’ll match you." />
              <div className="row jc g12 wrap" style={{ paddingBottom: 28 }}>
                <Btn variant="o" onClick={() => { setQ(''); setSpec('All specialties') }}>Show all doctors</Btn>
                <Btn to="/book" variant="p" arrow>Book first available</Btn>
              </div>
            </div>
          ) : (
            <div className="grid-3">
              {shown.map((d, i) => <Reveal key={d.id} delay={(i % 3) * 60}><DoctorCard d={d} /></Reveal>)}
            </div>
          )}
        </div>
      </section>
      <CtaBand />
    </>
  )
}

const REVIEWS = {
  sofia: [['Amelia H.', 'Dr. Rahman explained every step and never rushed me. Exceptional care.'], ['Raj P.', 'Clear plan, quick follow-up, and the portal made everything easy.'], ['Grace M.', 'The first doctor who made screening feel calm instead of scary.']],
  daniel: [['Raj P.', 'Explained my ECG and echo in plain language. I finally understand my own heart health.'], ['Grace M.', 'Thorough, kind and precise — results reviewed with me the same day.'], ['Omar H.', 'A prevention plan I can actually stick to.']],
  priya: [['Mei T.', 'Looks after our whole family. Same-week appointments, same-day lab results.'], ['Lena F.', 'Warm, unhurried and brilliant with my kids’ check-ups.'], ['Amelia H.', 'Vaccinations and annual reviews sorted without any fuss.']],
  marcus: [['Amelia H.', 'Results the same day, reviewed together — never just sent to an inbox.'], ['Noah B.', 'Imaging was quick and the explanation was clearer than anywhere else.'], ['Grace M.', 'My health MOT felt like a proper MOT for me, not a tick-box.']],
  amina: [['Mei T.', 'My sleep and nutrition plan actually fits my life. Small things stayed small.'], ['Lena F.', 'Tracked with me over time, adjusted as I improved.'], ['Grace M.', 'Prevention that feels personal, not generic advice.']],
}
export function DoctorProfile() {
  const { id } = useParams()
  const d = DOCTORS.find(x => x.id === id)
  const [visit, setVisit] = useState('In person')
  if (!d) return (
    <section className="section"><div className="wrap-page"><div className="card">
      <Empty icon="users" title="That doctor profile isn’t available" body="Meet the rest of the Lumera team and book with whoever suits you best." />
      <div className="tc" style={{ paddingBottom: 28 }}><Btn to="/doctors" variant="p" arrow>Meet our doctors</Btn></div>
    </div></div></section>
  )
  const slots = [d.next, 'Tomorrow · 9:15 AM', 'Tomorrow · 11:40 AM', 'Tomorrow · 2:20 PM', 'In 2 days · 10:30 AM', 'In 2 days · 3:30 PM']
    .filter((v, i, a) => a.indexOf(v) === i).slice(0, 5)
  const reviews = REVIEWS[d.id] || REVIEWS.sofia
  return (
    <>
      <section className="page-hero">
        <div className="wrap-page">
          <p className="small muted" style={{ marginBottom: 22 }}>
            <Link to="/doctors" className="b" style={{ color: '#0B7F7C' }}>Doctors</Link> <span aria-hidden="true">›</span> {d.name}
          </p>
          <div className="hero-grid" style={{ alignItems: 'start' }}>
            <Reveal>
              <div className="row g8 wrap" style={{ marginBottom: 16 }}>
                <Chip tone="t">{d.role}</Chip>
                <Chip tone="v" icon="globe">{d.langs.join(' · ')}</Chip>
              </div>
              <h1 className="disp" style={{ fontSize: 'clamp(38px,4.6vw,58px)', margin: '0 0 10px' }}>
                {d.name.split(' ').slice(0, -1).join(' ')} <span className="ser gt">{d.name.split(' ').slice(-1)}</span>
              </h1>
              <p className="lead" style={{ fontSize: 17 }}>{d.cred} · {d.specialty}</p>
              <div className="grid-4" style={{ margin: '28px 0', gap: 12 }}>
                {[[`${d.exp} yrs`, 'Experience'], [d.rating.toFixed(1) + ' ★', `${d.reviews} reviews`], ['$' + d.fee, 'Consultation fee'], [String(d.focus.length), 'Focus areas']].map(([v, l]) => (
                  <div key={l} className="card" style={{ padding: '16px 14px', borderRadius: 18, textAlign: 'center' }}>
                    <div className="disp" style={{ fontSize: 21 }}>{v}</div>
                    <div className="small muted">{l}</div>
                  </div>
                ))}
              </div>
              <h2 className="disp" style={{ fontSize: 24, marginBottom: 10 }}>About</h2>
              <p className="muted" style={{ lineHeight: 1.7, maxWidth: 620 }}>{d.bio}</p>
              <div className="row g8 wrap" style={{ marginTop: 18 }}>
                {d.focus.map(f => <Chip key={f} tone="t">{f}</Chip>)}
                <Chip icon="video">Telehealth available</Chip>
              </div>
              <h2 className="disp" style={{ fontSize: 24, margin: '34px 0 14px' }}>Qualifications</h2>
              <ul className="col g10" style={{ listStyle: 'none' }}>
                {[`${d.cred} — ${d.specialty}`, 'Board certified · ' + d.specialty, `${d.exp} years of clinical experience`, 'Languages: ' + d.langs.join(', ')].map(q => (
                  <li key={q} className="row g12 ac">
                    <span style={{ flex: 'none', width: 26, height: 26, borderRadius: '50%', background: 'var(--lilac)', color: '#5B4BD8', display: 'grid', placeItems: 'center' }}><Icon name="award" size={14} /></span>
                    <span style={{ fontSize: 15 }}>{q}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={100}>
              <div className="col g20">
                <div className="rel">
                  <Plus3D size={56} style={{ position: 'absolute', right: 8, top: 8, zIndex: 2 }} />
                  <div style={{ width: 'min(380px,92%)', margin: '0 auto' }}><ArchPortrait preset={d.avatar} /></div>
                  <div className="glass hero-glass" style={{ left: 0, bottom: 34 }}>
                    <span className="dot" aria-hidden="true" />
                    <div><div className="cap">Next available</div><div className="val">{d.next}</div></div>
                  </div>
                </div>
                <div className="card summary-card" style={{ position: 'static' }}>
                  <h3>Book a consultation</h3>
                  <p className="small muted" style={{ marginBottom: 16 }}>Free rescheduling up to 24h before your visit.</p>
                  <div className="tabs" role="group" aria-label="Visit type" style={{ marginBottom: 16 }}>
                    {['In person', 'Video'].map(t => (
                      <button key={t} type="button" aria-pressed={visit === t} className={visit === t ? 'on' : ''} onClick={() => setVisit(t)}>
                        {t === 'Video' ? 'Online (video)' : 'In-person'}
                      </button>
                    ))}
                  </div>
                  <p className="lab">Next-available slots</p>
                  <div className="row g8 wrap" style={{ marginBottom: 18 }}>
                    {slots.map(sl => (
                      <Link key={sl} to={`/book?doctor=${d.id}`} className="chip t" style={{ minHeight: 40, padding: '8px 14px' }} aria-label={`Book with ${d.name}, next slot ${sl}`}>
                        <Icon name="clock" size={14} />{sl}
                      </Link>
                    ))}
                  </div>
                  <div className="kv"><span className="muted">Consultation fee</span><b>${d.fee}.00</b></div>
                  <div className="kv"><span className="muted">Visit type</span><b>{visit === 'Video' ? 'Online (video)' : 'In-person'}</b></div>
                  <Btn to={`/book?doctor=${d.id}`} variant="p" size="lg" arrow style={{ width: '100%', marginTop: 16 }}>Book Appointment</Btn>
                  <p className="small muted tc" style={{ marginTop: 12 }}>Consultation hours · Mon–Fri 8:00 AM – 8:00 PM · Sat 9:00 AM – 5:00 PM</p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
      <section className="section" style={{ paddingTop: 30 }}>
        <div className="wrap-page">
          <SecHead eyebrow="Patient reviews" title={<>Verified reviews for <span className="ser gt">{d.name.split(' ').slice(-1)}</span></>} />
          <div className="grid-3">
            {reviews.map(([who, text], i) => (
              <Reveal key={who} delay={i * 70}>
                <figure className="card testi-card" style={{ height: '100%' }}>
                  <Stars n={5} />
                  <blockquote><p>“{text}”</p></blockquote>
                  <figcaption className="b">{who} <span className="small muted sb">· Verified patient</span></figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
          <div className="tc" style={{ marginTop: 34 }}>
            <Btn to={`/book?doctor=${d.id}`} variant="p" size="lg" arrow>Book with {d.name}</Btn>
          </div>
        </div>
      </section>
    </>
  )
}

/* ---------------- About ---------------- */
export function About() {
  return (
    <>
      <PageHero eyebrow="About Lumera"
        title={<>Medicine with <span className="ser gt">time</span> to listen.</>}
        lead="We built Lumera around a simple belief: better care happens when clinicians are unhurried and patients feel informed, respected and in control." />
      <section className="section" style={{ paddingTop: 26 }}>
        <div className="wrap-page">
          <div className="grid-2" style={{ alignItems: 'center' }}>
            <Reveal>
              <div className="rel" style={{ minHeight: 420 }}>
                <Orb size={86} style={{ position: 'absolute', left: 0, top: 0, zIndex: 2 }} />
                <Capsule size={100} style={{ position: 'absolute', right: 10, bottom: 6, zIndex: 2 }} />
                <div style={{ width: 'min(340px,78%)' }}><ArchPortrait preset="sofia" /></div>
                <div className="glass hero-glass" style={{ right: 0, top: 70 }}>
                  <IBox icon="award" small />
                  <div><div className="val">15+ years</div><div className="cap">of continuous clinical excellence</div></div>
                </div>
                <div className="glass hero-glass" style={{ right: 24, bottom: 54 }}>
                  <Avatar preset="amina" clinician size={44} />
                  <div><div className="val" style={{ fontSize: 14.5 }}>38,000 patients</div><div className="cap">cared for, and counting</div></div>
                </div>
              </div>
            </Reveal>
            <Reveal delay={90}>
              <div className="col g16">
                <div className="cta-band" style={{ padding: 34, borderRadius: 28 }}>
                  <span className="eyebrow" style={{ color: '#7FE3D3' }}>Our mission</span>
                  <p className="disp" style={{ fontSize: 25, marginTop: 12, lineHeight: 1.3 }}>Make exceptional healthcare accessible, transparent and deeply human.</p>
                </div>
                <div className="card" style={{ padding: 34, borderRadius: 28 }}>
                  <span className="eyebrow">Our vision</span>
                  <p className="disp" style={{ fontSize: 25, marginTop: 12, lineHeight: 1.3 }}>A community where every patient feels <span className="ser gt">seen</span> — before, during and after care.</p>
                </div>
                <div className="row g8 wrap">
                  <Chip tone="t" icon="shield">ISO 9001</Chip>
                  <Chip tone="v" icon="award">JCI-aligned</Chip>
                  <Chip tone="c" icon="lock">HIPAA-ready</Chip>
                  <Chip icon="check">Board certified</Chip>
                </div>
              </div>
            </Reveal>
          </div>

          <div style={{ marginTop: 76 }}>
            <SecHead center eyebrow="Our values" title={<>Calm over <span className="ser gt">clinical</span>, always</>} />
            <div className="grid-3">
              {[
                { icon: 'heart', t: 'Patient-first', d: 'Every decision starts with the person in the chair — unhurried appointments, plain language, shared decisions.' },
                { icon: 'shield', t: 'Integrity', d: 'Honest advice, clear pricing, no surprises. If you don’t need a test, we’ll tell you.' },
                { icon: 'spark', t: 'Innovation', d: 'Modern tools that give time back to care — telehealth, a real patient portal and same-day diagnostics.' },
              ].map((v, i) => (
                <Reveal key={v.t} delay={i * 80}>
                  <div className="card step-card" style={{ height: '100%' }}>
                    <IBox icon={v.icon} tone={TONES[i]} />
                    <h3 className="disp" style={{ fontSize: 20, margin: '16px 0 8px' }}>{v.t}</h3>
                    <p className="muted" style={{ fontSize: 14.5, lineHeight: 1.65 }}>{v.d}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal>
            <div className="stats-band" style={{ marginTop: 64 }}>
              {[['15+ yrs', 'Clinical excellence'], ['38,000', 'Patients cared for'], ['24', 'Board-certified specialists'], ['98%', 'Would recommend us']].map(([num, lbl]) => (
                <div key={lbl} className="stat"><div className="num">{num}</div><div className="lbl">{lbl}</div></div>
              ))}
            </div>
          </Reveal>

          <div style={{ marginTop: 76 }}>
            <div className="row jb ac wrap g16">
              <SecHead eyebrow="Our people" title={<>Qualified, certified, <span className="ser gt">kind</span></>} />
              <Btn to="/doctors" variant="o" arrow>Meet all doctors</Btn>
            </div>
            <div className="grid-3">
              {DOCTORS.map((d, i) => <Reveal key={d.id} delay={(i % 3) * 60}><DoctorCard d={d} /></Reveal>)}
              <Reveal delay={120}>
                <div className="cta-band" style={{ height: '100%', padding: 32, borderRadius: 24, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <h3 className="disp" style={{ fontSize: 24, marginBottom: 10 }}>Not sure who to see?</h3>
                  <p style={{ color: '#C9E6E2', fontSize: 14.5, lineHeight: 1.6, marginBottom: 20 }}>Book a primary consultation and we’ll match you with the right specialist — no referral maze.</p>
                  <div style={{ position: 'relative', zIndex: 1 }}><Btn to="/book?service=primary" variant="g" arrow>Book primary care</Btn></div>
                </div>
              </Reveal>
            </div>
          </div>

          <div style={{ marginTop: 76 }}>
            <SecHead eyebrow="Facilities & technology" title={<>A space designed to <span className="ser gt">calm</span></>} />
            <div className="grid-3">
              {[
                { icon: 'pulse', t: 'Digital imaging suite', d: '3T-class diagnostics on site — ECG, ultrasound and imaging without a second trip across town.' },
                { icon: 'home', t: 'Smart treatment rooms', d: 'Calm, private, connected rooms designed with patients, not just for them.' },
                { icon: 'drop', t: 'In-house laboratory', d: 'Same-day results, reviewed with your physician — never just sent to an inbox.' },
              ].map((f, i) => (
                <Reveal key={f.t} delay={i * 80}>
                  <div className="card step-card" style={{ height: '100%' }}>
                    <IBox icon={f.icon} tone={TONES[i + 1]} />
                    <h3 className="disp" style={{ fontSize: 19, margin: '16px 0 8px' }}>{f.t}</h3>
                    <p className="muted" style={{ fontSize: 14.5, lineHeight: 1.65 }}>{f.d}</p>
                  </div>
                </Reveal>
              ))}
            </div>
            <div className="grid-3" style={{ marginTop: 20 }}>
              {[
                { icon: 'lock', t: 'HIPAA-ready & encrypted', d: 'Records encrypted in transit and at rest, with role-based access and a full audit trail.' },
                { icon: 'award', t: 'ISO 9001 certified', d: 'Independently audited quality management across booking, care and follow-up.' },
                { icon: 'shield', t: 'JCI-aligned pathways', d: 'Treatment pathways follow current evidence and are reviewed by our clinical board.' },
              ].map((f, i) => (
                <Reveal key={f.t} delay={i * 80}>
                  <div className="card" style={{ padding: 26, height: '100%' }}>
                    <div className="row ac g12" style={{ marginBottom: 10 }}><IBox icon={f.icon} tone="l" small /><h3 className="disp" style={{ fontSize: 17 }}>{f.t}</h3></div>
                    <p className="muted" style={{ fontSize: 14, lineHeight: 1.6 }}>{f.d}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  )
}

/* ---------------- Telehealth ---------------- */
export function TelehealthPage() {
  const [checks, setChecks] = useState({ device: true, camera: false, quiet: false, list: false })
  const need = [
    ['device', 'A phone, tablet or computer with a browser — no app download'],
    ['camera', 'Camera and microphone allowed (we test them in the waiting room)'],
    ['quiet', 'A quiet, private spot with a stable connection'],
    ['list', 'Your medication list and any recent results to hand'],
  ]
  const done = need.filter(([k]) => checks[k]).length
  return (
    <>
      <PageHero eyebrow="Telehealth"
        title={<>Before, during and <span className="ser gt">after</span> the call</>}
        lead="A virtual waiting room with device checks, a live status tracker, consultation history and a secure message thread — your doctor, from anywhere." />
      <section className="section" style={{ paddingTop: 26 }}>
        <div className="wrap-page">
          <div className="grid-4">
            {[
              { icon: 'calendar', t: 'Book', d: 'Pick a video slot with your doctor. Confirmation and your join link arrive by email and SMS.' },
              { icon: 'link', t: 'Join link', d: 'One tap opens the waiting room — mic, camera and connection are checked before you’re admitted.' },
              { icon: 'video', t: 'Video visit', d: 'HD, end-to-end encrypted consultation with in-call chat, document sharing and e-prescriptions.' },
              { icon: 'file', t: 'Summary & follow-up', d: 'Your summary, prescription and follow-up plan land in your portal minutes after the call.' },
            ].map((s, i) => (
              <Reveal key={s.t} delay={i * 70}>
                <div className="card step-card" style={{ height: '100%' }}>
                  <div className="step-num">{i + 1}</div>
                  <IBox icon={s.icon === 'link' ? 'send' : s.icon} tone={TONES[i]} />
                  <h3 className="disp" style={{ fontSize: 19, margin: '15px 0 8px' }}>{s.t}</h3>
                  <p className="muted" style={{ fontSize: 14, lineHeight: 1.6 }}>{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="grid-2" style={{ marginTop: 44, alignItems: 'start' }}>
            <Reveal>
              <div className="card" style={{ padding: 34, borderRadius: 28 }}>
                <h2 className="disp" style={{ fontSize: 25, marginBottom: 8 }}>What you’ll <span className="ser gt">need</span></h2>
                <p className="muted small" style={{ marginBottom: 18 }}>Tick these off before your visit — {done} of {need.length} ready.</p>
                <div className="bar" style={{ marginBottom: 20 }} role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={need.length} aria-label="Telehealth readiness">
                  <i style={{ width: (done / need.length * 100) + '%' }} />
                </div>
                <div className="col g12">
                  {need.map(([k, label]) => (
                    <button key={k} type="button" aria-pressed={checks[k]}
                      onClick={() => setChecks(c => ({ ...c, [k]: !c[k] }))}
                      style={{ display: 'flex', gap: 13, alignItems: 'flex-start', textAlign: 'left', padding: '15px 16px', borderRadius: 16, border: checks[k] ? '1.5px solid rgba(15,163,160,.55)' : '1.5px solid var(--line)', background: checks[k] ? '#F0FBF8' : '#fff', minHeight: 54 }}>
                      <span style={{ flex: 'none', width: 25, height: 25, borderRadius: 8, display: 'grid', placeItems: 'center', background: checks[k] ? 'var(--grad)' : '#EDF2F4', color: checks[k] ? '#fff' : 'transparent' }}>
                        <Icon name="check" size={14} />
                      </span>
                      <span style={{ fontSize: 14.5 }}>{label}</span>
                    </button>
                  ))}
                </div>
                {done === need.length && <p className="small sb" style={{ color: '#0B7F7C', marginTop: 16 }}>You’re ready — see you in the waiting room.</p>}
              </div>
            </Reveal>
            <Reveal delay={90}>
              <div className="col g20">
                <div className="cta-band" style={{ padding: 36, borderRadius: 28 }}>
                  <Orb size={96} violet style={{ position: 'absolute', right: 20, top: -30 }} />
                  <span className="chip t"><span className="dot" aria-hidden="true" />Virtual waiting room</span>
                  <h2 className="disp" style={{ fontSize: 28, margin: '16px 0 10px' }}>You’re <span className="ser gt2">next</span> — your doctor will admit you shortly.</h2>
                  <p style={{ color: '#C9E6E2', lineHeight: 1.65, maxWidth: 440 }}>Have a video visit booked? Open your consultations to join, or preview the demo video room to see how it feels.</p>
                  <div className="row g12 wrap" style={{ marginTop: 24, position: 'relative', zIndex: 1 }}>
                    <Btn to="/portal/consultations" variant="g" icon="video">Join my consultation</Btn>
                    <Btn to="/visit/demo" variant="o">Preview demo room</Btn>
                  </div>
                  <div className="row g8 wrap" style={{ marginTop: 20 }}>
                    <Chip tone="t" icon="mic">Mic check</Chip>
                    <Chip tone="v" icon="camera">Camera check</Chip>
                    <Chip icon="lock">End-to-end encrypted</Chip>
                  </div>
                </div>
                <div className="card" style={{ padding: 28, borderRadius: 28, borderColor: '#F5C6B8', background: '#FFF8F5' }}>
                  <div className="row ac g12" style={{ marginBottom: 10 }}>
                    <IBox icon="zap" tone="c" small />
                    <h3 className="disp" style={{ fontSize: 18 }}>Safety first</h3>
                  </div>
                  <p className="muted" style={{ fontSize: 14.5, lineHeight: 1.65 }}>
                    Telehealth is for non-emergency care. If you have chest pain, difficulty breathing, severe bleeding or signs of stroke,
                    call your local emergency number (911) immediately — do not wait for a video visit.
                    For urgent clinic advice, call our 24/7 line on <a href={`tel:${CLINIC.urgent}`} className="b" style={{ color: '#D9512F' }}>{CLINIC.urgent}</a>.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="grid-2" style={{ marginTop: 56, alignItems: 'start' }}>
            <div>
              <SecHead eyebrow="Telehealth FAQ" title={<>Good <span className="ser gt">questions</span></>} />
              <Btn to="/book" variant="p" size="lg" arrow>Book a video visit</Btn>
            </div>
            <Reveal delay={80}>
              <Faq items={[
                { q: 'When is an online consultation enough?', a: 'Follow-ups, results reviews, repeat prescriptions, minor illness and wellness check-ins are ideal by video. If your doctor needs to examine you in person, they’ll book you in and the video fee counts toward that visit.' },
                { q: 'Do I need to download an app?', a: 'No. Your join link opens the secure video room in your browser on phone, tablet or computer. The waiting room tests your mic, camera and connection before the doctor admits you.' },
                { q: 'Can I get a prescription after a video visit?', a: 'Yes — e-prescriptions are shared inside the call and saved to your medical records, ready to send to your pharmacy.' },
                { q: 'Is the call private?', a: 'Sessions are end-to-end encrypted and never recorded without your consent. Summaries are stored in your portal under the same HIPAA-ready protections as the rest of your record.' },
              ]} />
            </Reveal>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  )
}

/* ---------------- Contact ---------------- */
export function Contact() {
  const store = useStore()
  const [form, setForm] = useState({ name: '', email: '', topic: 'General question', message: '' })
  const [errors, setErrors] = useState({})
  const [sent, setSent] = useState(null)
  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: undefined })) }
  const submit = () => {
    const e = {}
    if (form.name.trim().length < 2) e.name = 'Please tell us your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Enter a valid email so we can reply.'
    if (form.message.trim().length < 10) e.message = 'Please add a little more detail (at least 10 characters).'
    setErrors(e)
    if (Object.keys(e).length) { store.toast('Please fix the highlighted fields.', 'err'); return }
    const ref = 'MSG-' + Math.floor(100000 + Math.random() * 899999)
    setSent(ref)
    store.toast('Message sent — we reply within the hour.')
  }
  const directions = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`Lumera Health, ${CLINIC.address}, ${CLINIC.city}`)
  const cards = [
    { icon: 'pin', tone: '', t: 'Visit us', lines: [CLINIC.address, CLINIC.city + ' · Free parking'], action: <a className="mini-btn" href={directions} target="_blank" rel="noreferrer">Get directions <Icon name="ext" size={13} /></a> },
    { icon: 'phone', tone: 'v', t: 'Call us', lines: [CLINIC.phone, 'Mon–Fri · 8:00 AM – 8:00 PM'], action: <a className="mini-btn violet" href={`tel:${CLINIC.phone}`}>Call now</a> },
    { icon: 'mail', tone: 'c', t: 'Email', lines: [CLINIC.email, 'Replies within 1 hour'], action: <a className="mini-btn" href={`mailto:${CLINIC.email}`}>Write email</a> },
    { icon: 'zap', tone: 'l', t: 'Urgent care line · 24/7', lines: [CLINIC.urgent, 'For emergencies dial 911'], action: <a className="mini-btn danger" href={`tel:${CLINIC.urgent}`}>Call urgent line</a> },
  ]
  return (
    <>
      <PageHero eyebrow="Contact & location"
        title={<>Find us. <span className="ser gt">Talk</span> to us.</>}
        lead="Interactive map, urgent line and a form we actually answer — plus self-service rescheduling from any confirmation link." />
      <section className="section" style={{ paddingTop: 26 }}>
        <div className="wrap-page">
          <div className="card" style={{ padding: '20px 24px', borderRadius: 22, marginBottom: 26, background: 'linear-gradient(120deg,#FFF1EA,#FFE9E1)', borderColor: '#F5C6B8' }} role="alert">
            <div className="row jb ac wrap g12">
              <p style={{ fontSize: 15 }}><b style={{ color: '#D9512F' }}>Urgent care line · 24/7 — {CLINIC.urgent}</b><br />
                <span className="muted">For emergencies dial 911 first. For urgent clinic advice, we answer around the clock.</span></p>
              <a className="btn coral" href={`tel:${CLINIC.urgent}`}><Icon name="phone" size={17} />Call urgent line</a>
            </div>
          </div>

          <div className="grid-4" style={{ marginBottom: 26 }}>
            {cards.map((c, i) => (
              <Reveal key={c.t} delay={i * 60}>
                <div className="card" style={{ padding: 24, height: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <IBox icon={c.icon} tone={c.tone} />
                  <h3 className="disp" style={{ fontSize: 17 }}>{c.t}</h3>
                  <p className="muted small" style={{ lineHeight: 1.6, flex: 1 }}>{c.lines[0]}<br />{c.lines[1]}</p>
                  <div>{c.action}</div>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="grid-2" style={{ alignItems: 'start' }}>
            <Reveal>
              <div className="col g20">
                <div className="rel">
                  <MapPanel />
                  <div className="glass" style={{ position: 'absolute', left: 18, bottom: 18, right: 18, maxWidth: 420, padding: '18px 20px' }}>
                    <p className="b" style={{ fontSize: 15.5 }}>Lumera Health · Main Clinic</p>
                    <p className="small muted" style={{ margin: '3px 0 13px' }}>{CLINIC.address} · {CLINIC.city} · Free parking</p>
                    <a className="btn d sm" href={directions} target="_blank" rel="noreferrer"><Icon name="pin" size={15} />Directions</a>
                  </div>
                </div>
                <div className="card" style={{ padding: 28, borderRadius: 24 }}>
                  <h3 className="disp" style={{ fontSize: 19, marginBottom: 8 }}>Opening hours</h3>
                  <div className="kv"><span>Mon – Fri</span><b>8:00 AM – 8:00 PM</b></div>
                  <div className="kv"><span>Saturday</span><b>9:00 AM – 5:00 PM</b></div>
                  <div className="kv"><span>Sunday</span><b>Closed · urgent line open</b></div>
                  <div className="kv"><span>Urgent line</span><b>{CLINIC.urgent} · 24/7</b></div>
                </div>
              </div>
            </Reveal>
            <Reveal delay={90}>
              <div className="card" style={{ padding: 34, borderRadius: 28 }}>
                {sent ? (
                  <div className="success-hero">
                    <div className="success-ring"><Icon name="check" size={40} /></div>
                    <h2 className="disp" style={{ fontSize: 27, marginBottom: 10 }}>Message <span className="ser gt">sent</span></h2>
                    <p className="muted" style={{ lineHeight: 1.65, maxWidth: 420, margin: '0 auto 8px' }}>
                      Thanks, {form.name.split(' ')[0]}. We’ll reply to <b>{form.email}</b> within the hour during opening times.
                    </p>
                    <p className="small muted" style={{ marginBottom: 24 }}>Your reference · <b style={{ color: 'var(--text)' }}>{sent}</b></p>
                    <div className="row jc g12 wrap">
                      <Btn to="/book" variant="p" arrow>Book an appointment</Btn>
                      <Btn variant="o" onClick={() => { setSent(null); setForm({ name: '', email: '', topic: 'General question', message: '' }) }}>Send another</Btn>
                    </div>
                  </div>
                ) : (
                  <>
                    <h2 className="disp" style={{ fontSize: 26, marginBottom: 8 }}>Say hello — we reply <span className="ser gt">within the hour</span></h2>
                    <p className="muted small" style={{ marginBottom: 22 }}>For booking changes, <Link to="/manage" className="b" style={{ color: '#0B7F7C' }}>manage your booking</Link> directly with your reference.</p>
                    <div className="col g16">
                      <div className="grid-2" style={{ gap: 14 }}>
                        <Field label="Full name" error={errors.name}>
                          <input className="inp" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Amelia Hart" autoComplete="name" aria-invalid={!!errors.name} />
                        </Field>
                        <Field label="Email" error={errors.email}>
                          <input className="inp" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="you@example.com" autoComplete="email" aria-invalid={!!errors.email} />
                        </Field>
                      </div>
                      <Field label="Topic">
                        <select className="inp" value={form.topic} onChange={e => set('topic', e.target.value)} aria-label="Message topic">
                          {['General question', 'Booking help', 'Insurance & pricing', 'Telehealth support', 'Feedback', 'Something else'].map(t => <option key={t}>{t}</option>)}
                        </select>
                      </Field>
                      <Field label="How can we help?" error={errors.message}>
                        <textarea className="inp" value={form.message} onChange={e => set('message', e.target.value)} placeholder="Tell us what you need…" aria-invalid={!!errors.message} />
                      </Field>
                      <Btn variant="p" size="lg" arrow onClick={submit}>Send message</Btn>
                      <p className="disclaimer">Please don’t include urgent medical details here — call the urgent line on {CLINIC.urgent}, or 911 in an emergency.</p>
                    </div>
                  </>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  )
}
