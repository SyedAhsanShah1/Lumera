import React, { createContext, useContext, useEffect, useMemo, useRef, useState, useCallback } from 'react'

export const CLINIC = {
  name: 'Lumera Health', address: '128 Meridian Avenue, Suite 400', city: 'Meridian District',
  phone: '+1 (555) 013-2024', urgent: '+1 (555) 013-9111', email: 'care@lumera.health',
  hours: 'Mon–Fri 8:00 AM – 8:00 PM · Sat 9:00 AM – 5:00 PM',
}
export const DOCTORS = [
  { id:'sofia', name:'Dr. Sofia Rahman', role:'Medical Director', specialty:'Internal Medicine', cred:'MD, FACP', exp:18, rating:4.9, reviews:642, fee:140, avatar:'sofia', langs:['English','Urdu','Arabic'], bio:'Dr. Rahman leads Lumera’s clinical team with a simple philosophy: unhurried medicine. She specialises in complex internal medicine, preventive screening and long-term care plans that patients actually understand.', focus:['Preventive screening','Chronic care plans','Second opinions'], next:'Today · 3:30 PM' },
  { id:'daniel', name:'Dr. Daniel Okafor', role:'Senior Physician', specialty:'Cardiology', cred:'MD, FACC', exp:14, rating:4.9, reviews:518, fee:165, avatar:'daniel', langs:['English','French'], bio:'A cardiologist known for explaining the “why” behind every test. Dr. Okafor runs Lumera’s heart-health programme, from ECG and echo to lifestyle-based prevention.', focus:['ECG & echo','Hypertension','Heart prevention'], next:'Today · 5:10 PM' },
  { id:'priya', name:'Dr. Priya Nair', role:'Consultant Physician', specialty:'Family Medicine', cred:'MD, MRCGP', exp:11, rating:4.8, reviews:431, fee:120, avatar:'priya', langs:['English','Hindi','Malayalam'], bio:'Dr. Nair looks after whole families — from a child’s first check-up to grandparents’ annual reviews — with same-week appointments and same-day lab results.', focus:['Family check-ups','Women’s health','Vaccinations'], next:'Tomorrow · 9:15 AM' },
  { id:'marcus', name:'Dr. Marcus Lee', role:'Specialist', specialty:'Diagnostics & Imaging', cred:'MD, FRCR', exp:12, rating:4.8, reviews:389, fee:150, avatar:'marcus', langs:['English','Mandarin'], bio:'Dr. Lee leads diagnostics at Lumera: on-site imaging, lab work and screening, with results reviewed with you the same day — never just sent to an inbox.', focus:['Imaging','Lab screening','Health MOTs'], next:'Tomorrow · 11:40 AM' },
  { id:'amina', name:'Dr. Amina Yusuf', role:'Consultant Physician', specialty:'Preventive & Wellness', cred:'MD, MPH', exp:10, rating:5.0, reviews:356, fee:125, avatar:'amina', langs:['English','Arabic','Somali'], bio:'Dr. Yusuf builds personalised prevention plans — sleep, nutrition, movement and screening — that keep small things small, tracked with you over time.', focus:['Wellness plans','Nutrition','Sleep health'], next:'Tomorrow · 2:20 PM' },
]
export const doctorById = id => DOCTORS.find(d => d.id === id) || DOCTORS[0]

const SERVICES_SEED = [
  { id:'primary', icon:'steth', title:'Primary Consultation', desc:'Comprehensive assessments with a dedicated physician who knows your story.', price:120, duration:30, active:true, category:'Consultations', detail:'A full, unhurried assessment: your history, examination, and a clear plan before you leave. Includes same-day basic labs where needed and a written summary in your patient portal.' },
  { id:'diagnostics', icon:'pulse', title:'Diagnostics & Screening', desc:'On-site imaging, lab work and same-day results reviewed with you.', price:180, duration:45, active:true, category:'Diagnostics', detail:'ECG, ultrasound, blood panels and screening programmes under one roof. Results are reviewed with a physician the same day, with next steps agreed together.' },
  { id:'preventive', icon:'shield', title:'Preventive Care', desc:'Personalised check-ups and plans that keep small things small.', price:150, duration:40, active:true, category:'Prevention', detail:'An annual health MOT tailored to your age, family history and lifestyle — screening, vaccinations and a prevention plan you can actually follow.' },
  { id:'specialist', icon:'heart', title:'Specialist Treatment', desc:'Evidence-based treatment pathways delivered by board-certified specialists.', price:190, duration:45, active:true, category:'Specialist', detail:'Direct access to board-certified specialists without the referral maze. Treatment pathways follow current evidence and are explained in plain language.' },
  { id:'procedures', icon:'layers', title:'Procedures & Therapy', desc:'Modern, minimally invasive care in a calm, thoughtfully designed space.', price:240, duration:60, active:true, category:'Procedures', detail:'Minor procedures and therapy programmes in calm, private treatment rooms — with clear aftercare and follow-up built into every plan.' },
  { id:'followup', icon:'refresh', title:'Follow-up & Wellness', desc:'Continuous support through telehealth, messaging and progress tracking.', price:80, duration:20, active:true, category:'Wellness', detail:'Check-ins that keep your plan on track: telehealth reviews, secure messaging with your care team and progress tracking in your portal.' },
]
export const PATIENTS = [
  { id:'amelia', name:'Amelia Hart', email:'amelia.hart@example.com', phone:'+1 (555) 014-2201', age:34, plan:'Clinic Pro', avatar:'amelia', since:'2023', conditions:['Annual screening','Vitamin D'] },
  { id:'raj', name:'Raj Patel', email:'raj.patel@example.com', phone:'+1 (555) 014-2202', age:47, plan:'Clinic Pro', avatar:'raj', since:'2022', conditions:['Hypertension'] },
  { id:'mei', name:'Mei Tanaka', email:'mei.tanaka@example.com', phone:'+1 (555) 014-2203', age:29, plan:'Essential', avatar:'mei', since:'2024', conditions:['Wellness plan'] },
  { id:'grace', name:'Grace Mensah', email:'grace.mensah@example.com', phone:'+1 (555) 014-2204', age:41, plan:'Clinic Pro', avatar:'grace', since:'2021', conditions:['Cardiac screening'] },
  { id:'noah', name:'Noah Bennett', email:'noah.bennett@example.com', phone:'+1 (555) 014-2205', age:26, plan:'Essential', avatar:'noah', since:'2025', conditions:['Sports injury follow-up'] },
  { id:'omar', name:'Omar Haddad', email:'omar.haddad@example.com', phone:'+1 (555) 014-2206', age:52, plan:'Clinic Pro', avatar:'omar', since:'2020', conditions:['Diabetes review','Eye screening'] },
  { id:'lena', name:'Lena Fischer', email:'lena.fischer@example.com', phone:'+1 (555) 014-2207', age:38, plan:'Essential', avatar:'lena', since:'2024', conditions:['Dermatology review'] },
]
const dOff = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0,10) }
export const fmtDate = iso => new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { weekday:'short', day:'numeric', month:'short', year:'numeric' })
export const fmtDateShort = iso => new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { day:'numeric', month:'short' })
let seq = 100
const uid = p => `${p}-${Date.now().toString(36)}${(seq++).toString(36)}`

function seed() {
  const A = (patient, doctorId, serviceId, off, time, type, status, reason, room) => ({
    id: uid('apt'), ref: 'LM-' + Math.floor(100000 + Math.random()*899999), patient,
    patientEmail: (PATIENTS.find(p=>p.name===patient)||{}).email || 'amelia.hart@example.com',
    doctorId, serviceId, date: dOff(off), time, type, status, reason, room: room || (type==='Video' ? 'Video room' : 'Room 204'),
  })
  return {
    user: null,
    services: SERVICES_SEED,
    appointments: [
      A('Amelia Hart','sofia','followup',2,'10:30 AM','In person','Confirmed','Follow-up review'),
      A('Amelia Hart','daniel','diagnostics',7,'2:00 PM','Video','Confirmed','Heart-health screening results'),
      A('Amelia Hart','priya','preventive',16,'9:15 AM','In person','Pending','Annual preventive check-up'),
      A('Amelia Hart','sofia','primary',-21,'11:00 AM','In person','Completed','Primary consultation'),
      A('Amelia Hart','marcus','diagnostics',-35,'3:40 PM','In person','Completed','Lab screening panel'),
      A('Raj Patel','daniel','specialist',0,'9:00 AM','In person','Checked-in','Cardiology review'),
      A('Grace Mensah','daniel','diagnostics',0,'10:00 AM','In person','Confirmed','ECG + echo'),
      A('Mei Tanaka','amina','followup',0,'11:30 AM','Video','Confirmed','Wellness plan check-in'),
      A('Omar Haddad','sofia','primary',0,'1:15 PM','In person','Pending','Diabetes review'),
      A('Lena Fischer','priya','primary',1,'9:45 AM','In person','Confirmed','Skin review'),
      A('Noah Bennett','marcus','procedures',1,'12:20 PM','In person','Confirmed','Therapy session'),
      A('Raj Patel','sofia','followup',3,'4:10 PM','Video','Confirmed','Blood-pressure follow-up'),
      A('Grace Mensah','amina','preventive',4,'10:50 AM','In person','Pending','Preventive screening'),
      A('Mei Tanaka','priya','primary',5,'8:30 AM','In person','Confirmed','Family medicine consult'),
      A('Omar Haddad','daniel','specialist',-2,'2:30 PM','In person','Completed','Cardiology treatment review'),
      A('Lena Fischer','amina','followup',-6,'10:10 AM','Video','Completed','Wellness follow-up'),
      A('Noah Bennett','priya','primary',-9,'9:20 AM','In person','Cancelled','Rescheduled by patient'),
    ],
    invoices: [
      { id:'INV-2041', patient:'Amelia Hart', desc:'Follow-up & Wellness — Dr. Sofia Rahman', date:dOff(-21), amount:80, status:'Paid', method:'Card •••• 4242' },
      { id:'INV-2036', patient:'Amelia Hart', desc:'Diagnostics & Screening — lab panel', date:dOff(-35), amount:180, status:'Paid', method:'Card •••• 4242' },
      { id:'INV-2052', patient:'Amelia Hart', desc:'Diagnostics & Screening — heart-health panel (upcoming)', date:dOff(7), amount:180, status:'Due', method:'—' },
      { id:'INV-2055', patient:'Raj Patel', desc:'Specialist Treatment — cardiology', date:dOff(0), amount:190, status:'Due', method:'—' },
      { id:'INV-2048', patient:'Grace Mensah', desc:'Diagnostics & Screening — ECG + echo', date:dOff(0), amount:180, status:'Paid', method:'Apple Pay' },
      { id:'INV-2044', patient:'Omar Haddad', desc:'Specialist Treatment — cardiology review', date:dOff(-2), amount:190, status:'Paid', method:'Card •••• 8810' },
      { id:'INV-2039', patient:'Mei Tanaka', desc:'Follow-up & Wellness — telehealth', date:dOff(-12), amount:80, status:'Overdue', method:'—' },
      { id:'INV-2050', patient:'Lena Fischer', desc:'Primary Consultation', date:dOff(1), amount:120, status:'Due', method:'—' },
    ],
    records: [
      { id:'rec1', patient:'Amelia Hart', title:'Annual blood panel', type:'Lab result', date:dOff(-35), doctor:'Dr. Marcus Lee', summary:'Full blood count, lipids, HbA1c, thyroid and vitamin D.', result:'All markers within healthy range. Vitamin D slightly low — supplement plan added to your wellness notes.' },
      { id:'rec2', patient:'Amelia Hart', title:'Consultation summary — primary care', type:'Visit note', date:dOff(-21), doctor:'Dr. Sofia Rahman', summary:'Primary consultation: history, examination and care plan.', result:'Plan agreed: heart-health screening with Dr. Okafor, preventive check-up booked, sleep routine reviewed in 3 months.' },
      { id:'rec3', patient:'Amelia Hart', title:'ECG trace', type:'Diagnostics', date:dOff(-35), doctor:'Dr. Daniel Okafor', summary:'Resting 12-lead ECG recorded during screening visit.', result:'Normal sinus rhythm. No action required; repeat at next annual screening.' },
      { id:'rec4', patient:'Amelia Hart', title:'Vaccination record', type:'Immunisation', date:dOff(-140), doctor:'Dr. Priya Nair', summary:'Seasonal influenza + updated boosters.', result:'Up to date. Next seasonal vaccine due in autumn.' },
      { id:'rec5', patient:'Amelia Hart', title:'Referral letter — cardiology', type:'Letter', date:dOff(-20), doctor:'Dr. Sofia Rahman', summary:'Referral to Dr. Okafor for heart-health screening.', result:'Appointment confirmed. Bring your medication list to the visit.' },
    ],
    messages: [
      { id:uid('m'), thread:'care', from:'care', name:'Lumera Care Team', text:'Good morning Amelia — your screening results are ready in Medical Records. Dr. Okafor will walk through them on your video call.', time:'9:02 AM', read:false },
      { id:uid('m'), thread:'care', from:'patient', name:'Amelia Hart', text:'Thank you! Is there anything I should prepare before the call?', time:'9:14 AM', read:true },
      { id:uid('m'), thread:'care', from:'care', name:'Lumera Care Team', text:'Just your current medication list, if it has changed. We’ll handle the rest.', time:'9:20 AM', read:false },
      { id:uid('m'), thread:'raj', from:'patient', name:'Raj Patel', text:'Hello, can I move my cardiology review to the afternoon?', time:'8:41 AM', read:false },
      { id:uid('m'), thread:'mei', from:'patient', name:'Mei Tanaka', text:'The wellness plan is going well — sleep score is up this week.', time:'Yesterday', read:false },
      { id:uid('m'), thread:'grace', from:'patient', name:'Grace Mensah', text:'Please send my ECG summary to my portal, thank you.', time:'Yesterday', read:true },
    ],
    notifications: [
      { id:uid('n'), text:'Raj Patel checked in for 9:00 AM cardiology review', time:'12 min ago', read:false, kind:'checkin' },
      { id:uid('n'), text:'New booking request: Omar Haddad — diabetes review', time:'38 min ago', read:false, kind:'booking' },
      { id:uid('n'), text:'Invoice INV-2048 paid by Grace Mensah ($180)', time:'1 hr ago', read:false, kind:'payment' },
      { id:uid('n'), text:'Lab results uploaded for Amelia Hart', time:'Yesterday', read:true, kind:'record' },
    ],
    blockedSlots: [ { id:uid('b'), doctorId:'sofia', date:dOff(1), time:'1:00 PM' } ],
    settings: {
      patient:{ name:'Amelia Hart', email:'amelia.hart@example.com', phone:'+1 (555) 014-2201', reminders:true, sms:true, emailNotif:true, marketing:false },
      clinic:{ name:'Lumera Health', phone:CLINIC.phone, onlineBooking:true, telehealth:true, chat:true, autoConfirm:false },
    },
  }
}

const KEY = 'lumera-health-v1'
function load() {
  try { const raw = localStorage.getItem(KEY); if (raw) { const s = JSON.parse(raw); if (s && s.appointments) return s } } catch {}
  return seed()
}
const Ctx = createContext(null)
export const useStore = () => useContext(Ctx)

export function StoreProvider({ children }) {
  const [state, setState] = useState(load)
  const [toasts, setToasts] = useState([])
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch {}
  }, [state])
  const toast = useCallback((msg, kind='ok') => {
    const id = uid('t'); setToasts(t => [...t, { id, msg, kind }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4200)
  }, [])
  const api = useMemo(() => ({
    ...state, toast, toasts,
    setUser: user => setState(s => ({ ...s, user })),
    addAppointment: a => { const apt = { id: uid('apt'), ref: 'LM-' + Math.floor(100000 + Math.random()*899999), status: state.settings.clinic.autoConfirm ? 'Confirmed' : 'Pending', room: a.type==='Video' ? 'Video room' : 'Room 204', ...a }
      setState(s => ({ ...s, appointments:[apt, ...s.appointments],
        notifications:[{ id:uid('n'), text:`New booking: ${apt.patient} — ${apt.date} ${apt.time}`, time:'Just now', read:false, kind:'booking' }, ...s.notifications] }))
      return apt },
    updateAppointment: (id, patch) => setState(s => ({ ...s, appointments: s.appointments.map(a => a.id===id ? { ...a, ...patch } : a) })),
    payInvoice: id => setState(s => ({ ...s, invoices: s.invoices.map(i => i.id===id ? { ...i, status:'Paid', method:'Card •••• 4242' } : i),
      notifications:[{ id:uid('n'), text:`Invoice ${id} paid online`, time:'Just now', read:false, kind:'payment' }, ...s.notifications] })),
    sendMessage: (thread, text, from='patient', name='Amelia Hart') => setState(s => ({ ...s, messages:[...s.messages, { id:uid('m'), thread, from, name, text, time:'Just now', read: from!=='patient' }] })),
    markThreadRead: thread => setState(s => ({ ...s, messages: s.messages.map(m => m.thread===thread ? { ...m, read:true } : m) })),
    toggleService: id => setState(s => ({ ...s, services: s.services.map(x => x.id===id ? { ...x, active:!x.active } : x) })),
    updateService: (id, patch) => setState(s => ({ ...s, services: s.services.map(x => x.id===id ? { ...x, ...patch } : x) })),
    addService: svc => setState(s => ({ ...s, services:[...s.services, { id: uid('svc'), icon:'plus', active:true, category:'Consultations', detail: svc.desc, ...svc }] })),
    blockSlot: (doctorId, date, time) => setState(s => ({ ...s, blockedSlots:[...s.blockedSlots, { id:uid('b'), doctorId, date, time }] })),
    unblockSlot: id => setState(s => ({ ...s, blockedSlots: s.blockedSlots.filter(b => b.id!==id) })),
    updateSettings: (scope, patch) => setState(s => ({ ...s, settings:{ ...s.settings, [scope]:{ ...s.settings[scope], ...patch } } })),
    markNotifsRead: () => setState(s => ({ ...s, notifications: s.notifications.map(n => ({ ...n, read:true })) })),
    resetDemo: () => { const s = seed(); setState(s); try { localStorage.setItem(KEY, JSON.stringify(s)) } catch {} },
  }), [state, toast, toasts])
  return <Ctx.Provider value={api}>{children}
    <div className="toasts" aria-live="polite">{toasts.map(t => <div key={t.id} className={'toast ' + t.kind}><span className="toast-dot"/>{t.msg}</div>)}</div>
  </Ctx.Provider>
}

export const SLOT_TIMES = ['8:30 AM','9:00 AM','9:45 AM','10:30 AM','11:15 AM','12:20 PM','1:15 PM','2:00 PM','2:45 PM','3:30 PM','4:10 PM','5:10 PM']
export function slotTaken(state, doctorId, date, time) {
  if (state.blockedSlots.some(b => b.doctorId===doctorId && b.date===date && b.time===time)) return 'blocked'
  if (state.appointments.some(a => a.doctorId===doctorId && a.date===date && a.time===time && a.status!=='Cancelled')) return 'booked'
  // deterministic pseudo-availability so the picker feels real
  let h = 0; const str = doctorId + date + time; for (let i=0;i<str.length;i++) h = (h*31 + str.charCodeAt(i)) >>> 0
  return h % 4 === 0 ? 'booked' : null
}
