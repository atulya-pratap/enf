import React, { useState, useMemo, useEffect } from 'react';

const clean = (v) => (v === null || v === undefined ? '' : String(v).trim());

const getPhotoUrl = (p) => {
  const u = p?.image_url || p?.photo_url || p?.avatar_url || p?.photo || p?.image;
  return typeof u === 'string' && u.trim() !== '' ? u.trim() : null;
};

export default function LoginPage({ students, loading, onLoginSuccess, onBack }) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const sortedStudents = useMemo(
    () =>
      [...students].sort((a, b) =>
        clean(a.name).localeCompare(clean(b.name), undefined, { sensitivity: 'base' })
      ),
    [students]
  );

  const matches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return sortedStudents;
    return sortedStudents.filter((s) =>
      [s.name, s.roll_no, s.house, s.section].some((v) =>
        clean(v).toLowerCase().includes(q)
      )
    );
  }, [sortedStudents, search]);

  const selectedStudent = useMemo(
    () => sortedStudents.find((s) => String(s.id) === String(selectedId)) || null,
    [sortedStudents, selectedId]
  );

  // Auto-select if search narrows down to a single exact match
  useEffect(() => {
    const q = search.trim().toLowerCase();
    if (!q) return;
    const exact = sortedStudents.find((s) => clean(s.name).toLowerCase() === q);
    if (exact) setSelectedId(String(exact.id));
  }, [search, sortedStudents]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const target =
      selectedStudent ||
      sortedStudents.find((s) => clean(s.name).toLowerCase() === search.trim().toLowerCase());

    if (!target) {
      setError('Please select your name from the batch list first.');
      return;
    }
    if (!password.trim()) {
      setError('Please enter your batch password.');
      return;
    }

    setSubmitting(true);
    try {
      await onLoginSuccess(target, password.trim());
    } catch (err) {
      setError(err?.message || 'Incorrect password. Check spelling & capitalization.');
    } finally {
      setSubmitting(false);
    }
  };

  const photoUrl = selectedStudent ? getPhotoUrl(selectedStudent) : null;

  return (
    <main className="wrap login-page">
      <button type="button" className="btn small" onClick={onBack}>
        ← Back to magazine
      </button>

      <div className="login-card">
        <span className="sticker">Batch 2025–26 · Members Only</span>
        <p className="note">welcome back, navodayan</p>
        <h2>Student Login</h2>
        <p className="sub">
          Sign in with your name and secret science keyword to unlock the Batch Vault, confessions, live activity logs, and profile editing.
        </p>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="student-search">1. Find your name</label>
            <input
              id="student-search"
              type="text"
              className="search-bar login-input"
              placeholder={loading ? 'Loading batch roster…' : 'Type your name, roll no, or house…'}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setError('');
              }}
              autoComplete="off"
            />
          </div>

          <div className="roster-pick" role="listbox" aria-label="Select student">
            {loading ? (
              <p className="roster-hint">Fetching 66 classmates…</p>
            ) : matches.length === 0 ? (
              <p className="roster-hint">No classmate matched "{search}".</p>
            ) : (
              matches.slice(0, 12).map((s) => {
                const active = String(s.id) === String(selectedId);
                const sub = [
                  s.section ? `XII ${s.section}` : '',
                  s.house || '',
                  s.roll_no ? `Roll ${String(s.roll_no).replace(/\.0$/, '')}` : '',
                ]
                  .filter(Boolean)
                  .join(' · ');
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="option"
                    aria-selected={active}
                    className={`roster-item ${active ? 'on' : ''}`}
                    onClick={() => {
                      setSelectedId(String(s.id));
                      setSearch(s.name);
                      setError('');
                    }}
                  >
                    <span className="roster-em">{s['pfp emoji'] || s.qt_emoji || '🎓'}</span>
                    <span className="roster-meta">
                      <strong>{s.name}</strong>
                      <small>{sub || 'Class 12 · JNV Varanasi'}</small>
                    </span>
                    {active && <span className="roster-check">✓</span>}
                  </button>
                );
              })
            )}
          </div>

          {selectedStudent && (
            <div className="selected-banner">
              <div className="sel-av">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt={selectedStudent.name}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <span>{selectedStudent['pfp emoji'] || selectedStudent.name.charAt(0)}</span>
                )}
              </div>
              <div>
                <strong>Signing in as {selectedStudent.name}</strong>
                <small>
                  {[
                    selectedStudent.house ? `${selectedStudent.house} House` : '',
                    selectedStudent.section ? `Class 12 (${selectedStudent.section})` : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </small>
              </div>
            </div>
          )}

          <div className="field">
            <label htmlFor="student-pass">2. Secret Batch Password</label>
            <div className="pass-wrap">
              <input
                id="student-pass"
                type={showPass ? 'text' : 'password'}
                className="search-bar login-input"
                placeholder="Enter your assigned password…"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="pass-eye"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
              >
                {showPass ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          {error && (
            <p className="login-err" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="btn solid login-submit" disabled={submitting || loading}>
            {submitting ? 'Verifying…' : 'Unlock Batch Vault →'}
          </button>
        </form>
      </div>
    </main>
  );
}
