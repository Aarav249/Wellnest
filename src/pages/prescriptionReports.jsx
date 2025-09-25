import React, { useEffect, useState } from 'react';
import '../styles/appointments.css';

const STORAGE_KEY = 'wellnest:reports';
const MAX_FILE_BYTES = 3 * 1024 * 1024; // 3 MB limit for localStorage safety

export default function PrescriptionReports() {
  const [reports, setReports] = useState([]);
  const [selected, setSelected] = useState(null);
  const [role, setRole] = useState('patient');

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem('wellnest:session') || '{}');
      if (s && s.role) setRole(s.role);
    } catch (e) {
      // ignore
    }
  }, []);
  const readOnly = role === 'doctor';

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      setReports(Array.isArray(stored) ? stored : []);
    } catch {
      setReports([]);
    }
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > MAX_FILE_BYTES) {
      alert('File is too large. Please keep files under 3MB for demo storage.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      const item = {
        id: Date.now(),
        name: file.name,
        type: file.type,
        size: file.size,
        dataUrl,
        uploadedAt: new Date().toISOString(),
      };
      const next = [item, ...reports];
      setReports(next);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    };
    reader.readAsDataURL(file);
    // reset input
    e.target.value = '';
  };

  const handleDelete = (id) => {
    if (!confirm('Delete this report?')) return;
    const next = reports.filter(r => r.id !== id);
    setReports(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    if (selected && selected.id === id) setSelected(null);
  };

  const handleDownload = (r) => {
    const a = document.createElement('a');
    a.href = r.dataUrl;
    a.download = r.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className={`doc-page ${readOnly ? 'readonly' : ''}`}>
      <h2>Prescription & Reports</h2>
      {readOnly ? (
        <p className="muted">View-only mode: editing is disabled in this interface.</p>
      ) : (
        <div className="upload-row">
          <label className="file-input">
            Upload report (PDF / image)
            <input type="file" accept="application/pdf,image/*" onChange={handleUpload} />
          </label>
        </div>
      )}

      <div className="reports-list">
        {reports.length === 0 ? (
          <p className="muted">No reports uploaded yet.</p>
        ) : (
          <ul>
            {reports.map((r) => (
              <li key={r.id} className="report-row">
                <div className="report-meta">
                  <strong className="report-name">{r.name}</strong>
                  <div className="muted">{new Date(r.uploadedAt).toLocaleString()} — {(r.size/1024).toFixed(1)} KB</div>
                </div>
                <div className="report-actions">
                  <button className="appt-btn" onClick={() => setSelected(r)}>View</button>
                  <button className="appt-btn" onClick={() => handleDownload(r)}>Download</button>
                  {!readOnly && <button className="appt-btn danger" onClick={() => handleDelete(r.id)}>Delete</button>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {selected && (
        <div className="report-modal" role="dialog" aria-modal="true">
          <div className="report-modal-inner">
            <div className="report-modal-header">
              <strong>{selected.name}</strong>
              <button className="appt-btn" onClick={() => setSelected(null)}>Close</button>
            </div>
            <div className="report-modal-body">
              {selected.type === 'application/pdf' ? (
                <iframe title={selected.name} src={selected.dataUrl} style={{ width: '100%', height: 600 }} />
              ) : (
                <img alt={selected.name} src={selected.dataUrl} style={{ maxWidth: '100%', maxHeight: 600 }} />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
