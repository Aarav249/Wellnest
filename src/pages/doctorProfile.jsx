import React, { useEffect, useState } from 'react';
import '../styles/header.css';

const STORAGE_KEY = 'wellnest:doctorProfile';

const defaultProfile = {
  personal: { name: 'Dr. Amit Kumar', phone: '+91 9862451737', email: 'amit.kumar@example.com' },
  schedule: {
    monday: ['08:00-12:00', '15:00-18:00'],
    tuesday: ['08:00-12:00'],
    wednesday: ['08:00-12:00'],
    thursday: ['15:00-18:00'],
    friday: ['08:00-12:00'],
    saturday: [],
    sunday: [],
  },
  specialization: { areas: ['Cardiology'], credentials: 'MD, Cardiology' },
  notifications: { email: true, sms: true, urgentOnly: false },
  security: { twoFA: false },
};

export default function DoctorProfile() {
  const [profile, setProfile] = useState(defaultProfile);
  const [newSlotDay, setNewSlotDay] = useState('monday');
  const [newSlotRange, setNewSlotRange] = useState('');
  const [role, setRole] = useState('patient');
  const [activeTab, setActiveTab] = useState('personal');

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem('wellnest:session') || '{}');
      if (s && s.role) setRole(s.role);
    } catch (e) { }
  }, []);
  const readOnly = role === 'doctor';

  useEffect(() => {
    try {
      const storedRaw = localStorage.getItem(STORAGE_KEY) || 'null';
      const stored = JSON.parse(storedRaw);
      // migrate old default phone if present
      if (stored) {
        // if stored.personal.phone matches old default, replace it with the new default
        if (stored.personal && stored.personal.phone === '+91-9000000000') {
          stored.personal.phone = '+91 9862451737';
          try { localStorage.setItem(STORAGE_KEY, JSON.stringify(stored)); } catch (e) {}
        }
        setProfile(stored);
      }
    } catch (e) { /* ignore */ }
  }, []);

  const save = (next) => {
    setProfile(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const updatePersonal = (field, value) => save({ ...profile, personal: { ...profile.personal, [field]: value } });

  const addSlot = () => {
    if (!newSlotRange) return;
    const next = { ...profile };
    next.schedule = { ...profile.schedule, [newSlotDay]: [...(profile.schedule[newSlotDay] || []), newSlotRange] };
    save(next);
    setNewSlotRange('');
  };

  const removeSlot = (day, idx) => {
    const arr = [...(profile.schedule[day] || [])];
    arr.splice(idx, 1);
    const next = { ...profile, schedule: { ...profile.schedule, [day]: arr } };
    save(next);
  };

  const toggleNotification = (k) => save({ ...profile, notifications: { ...profile.notifications, [k]: !profile.notifications[k] } });

  const updateSpecialization = (field, value) => save({ ...profile, specialization: { ...profile.specialization, [field]: value } });

  const toggle2FA = () => save({ ...profile, security: { ...profile.security, twoFA: !profile.security.twoFA } });

  return (
    <div className={`profile-root ${readOnly ? 'readonly' : ''}`}>
      <h2 className="profile-heading">Profile & Settings</h2>
      <div className="profile-panel">
        <aside className="profile-side">
          <div className="profile-card large">
            <div className="avatar-wrap">
              <div className="avatar-circle">
                {/* placeholder avatar */}
                <img src="/src/assets/WhatsApp Image 2025-09-04 at 01.48.23_dacc8a20.jpg" alt="avatar" />
              </div>
            </div>
            <h3 className="doc-name">{profile.personal.name}</h3>
            <div className="doc-role">Chief Medical Officer</div>

            <nav className="profile-tabs" role="tablist">
              <button className={`ptab ${activeTab==='personal' ? 'active':''}`} onClick={() => setActiveTab('personal')}>Personal Info</button>
              <button className={`ptab ${activeTab==='contact' ? 'active':''}`} onClick={() => setActiveTab('contact')}>Contact Details</button>
              <button className={`ptab ${activeTab==='security' ? 'active':''}`} onClick={() => setActiveTab('security')}>Security</button>
            </nav>
          </div>
        </aside>

        <section className="profile-main">
          <div className="settings-card">
            <div className="settings-header">
              <h3>Settings</h3>
              <div className="settings-actions">
                {!readOnly ? (
                  <>
                    <button className="appt-btn ghost">Cancel</button>
                    <button className="appt-btn primary">Save Changes</button>
                  </>
                ) : (
                  <div className="muted small">Viewing mode</div>
                )}
              </div>
            </div>

            <div className="settings-body">
              {activeTab === 'personal' && (
                <div className="settings-section">
                  <label>Name</label>
                  <input value={profile.personal.name} onChange={e => updatePersonal('name', e.target.value)} disabled={readOnly} />
                  <label>Phone</label>
                  <input value={profile.personal.phone} onChange={e => updatePersonal('phone', e.target.value)} disabled={readOnly} />
                  <label>Email</label>
                  <input value={profile.personal.email} onChange={e => updatePersonal('email', e.target.value)} disabled={readOnly} />
                </div>
              )}

              {activeTab === 'contact' && (
                <div className="settings-section">
                  <label>Areas (comma separated)</label>
                  <input value={profile.specialization.areas.join(', ')} onChange={e => updateSpecialization('areas', e.target.value.split(',').map(s => s.trim()))} disabled={readOnly} />
                  <label>Credentials</label>
                  <input value={profile.specialization.credentials} onChange={e => updateSpecialization('credentials', e.target.value)} disabled={readOnly} />
                </div>
              )}

              {activeTab === 'security' && (
                <div className="settings-section">
                  <label>Two-factor authentication</label>
                  <div className="pref-row"><label><input type="checkbox" checked={profile.security.twoFA} onChange={toggle2FA} disabled={readOnly} /> Enable 2FA</label></div>
                  <div className="pref-row">{!readOnly ? <button className="appt-btn">Change password</button> : <span className="muted small">Password changes disabled in this demo</span>}</div>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
