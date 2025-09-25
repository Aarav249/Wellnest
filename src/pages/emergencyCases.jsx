import React, { useEffect, useState } from 'react';
import '../styles/emergency.css';

const EMER_KEY = 'wellnest:emergencies';

const demo = [
  { id: 1, patient: 'Pranav', type: 'Cardiac arrest', date: '2025-09-25', time: '08:00', status: 'open', note: 'Arrived via ambulance' },
  { id: 2, patient: 'Sonal', type: 'Severe allergy', date: '2025-09-25', time: '09:30', status: 'open', note: 'Needs epinephrine' },
  { id: 3, patient: 'Amit', type: 'High fever + seizure', date: '2025-09-25', time: '07:45', status: 'open', note: 'Monitor vitals' },
  { id: 4, patient: 'Meera', type: 'Chest pain', date: '2025-09-25', time: '10:15', status: 'open', note: 'ECG requested' },
  { id: 5, patient: 'Rakesh', type: 'Breathing difficulty', date: '2025-09-25', time: '06:50', status: 'open', note: 'Oxygen support started' },
  { id: 6, patient: 'Neha', type: 'Road traffic injury', date: '2025-09-24', time: '23:40', status: 'open', note: 'Stabilized; imaging pending' },
  { id: 7, patient: 'Karan', type: 'Unconscious (unknown cause)', date: '2025-09-25', time: '05:30', status: 'open', note: 'Airway secured' },
  { id: 8, patient: 'Anjali', type: 'Post-op bleeding', date: '2025-09-25', time: '11:05', status: 'open', note: 'Surgical review needed' },
  { id: 9, patient: 'Priya', type: 'Severe dehydration', date: '2025-09-26', time: '01:20', status: 'open', note: 'IV fluids started' },
];

export default function EmergencyCases() {
  const [items, setItems] = useState([]);
  const [role, setRole] = useState('patient');

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem('wellnest:session') || '{}');
      if (s && s.role) setRole(s.role);
    } catch (e) { }
  }, []);
  const readOnly = role === 'doctor';

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(EMER_KEY) || 'null');
      if (Array.isArray(stored) && stored.length) {
        setItems(stored);
      } else {
        setItems(demo);
        localStorage.setItem(EMER_KEY, JSON.stringify(demo));
      }
    } catch (e) {
      setItems(demo);
      localStorage.setItem(EMER_KEY, JSON.stringify(demo));
    }
  }, []);

  const toggleResolved = (id) => {
    const next = items.map(it => it.id === id ? { ...it, status: it.status === 'open' ? 'resolved' : 'open' } : it);
    setItems(next);
    localStorage.setItem(EMER_KEY, JSON.stringify(next));
  };

  const contactStaff = (it) => {
    alert(`Contacting staff for ${it.patient} (${it.type}) — call team or send message.`);
  };

  return (
    <div className="doc-page">
      <h2>Emergency Cases</h2>
      <p className="muted">Quick access to flagged emergency patients and immediate staff communication.</p>

      <div className="emergency-list">
        {items.length === 0 ? (
          <p className="muted">No emergency cases.</p>
        ) : (
          <ul>
            {items.sort((a,b)=> (a.date+a.time) < (b.date+b.time) ? -1:1).map(it => (
              <li key={it.id} className={`em-item ${it.status==='resolved' ? 'resolved' : 'open'}`}>
                <div className="em-left">
                  <div className="em-time">{it.date} · {it.time}</div>
                  <div className="em-title">{it.type}</div>
                  <div className="em-meta">Patient: {it.patient} · {it.note}</div>
                </div>
                <div className="em-actions">
                  <button className="appt-btn" onClick={() => contactStaff(it)} disabled={readOnly}>Contact</button>
                  <button className="appt-btn" onClick={() => toggleResolved(it.id)} disabled={readOnly}>{it.status==='open' ? 'Mark resolved' : 'Reopen'}</button>
                  {readOnly && <div className="muted small">Read-only</div>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
