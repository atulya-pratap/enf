import React, { useState, useMemo, useEffect } from 'react';

const clean = (v) => (v === null || v === undefined ? '' : String(v).trim());

const getPhotoUrl = (p) => {
  const u = p?.image_url || p?.photo_url || p?.avatar_url || p?.photo || p?.image;
  return typeof u === 'string' && u.trim() !== '' ? u.trim() : null;
};

export default function LoginPage({ students, teachers = [], loading, onLoginSuccess, onBack }) {
  const [role, setRole] = useState('student'); // 'student' | 'teacher'
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const activeRoster = useMemo(() => {
    const list = role === 'teacher' ? teachers : students;
    return [...list].sort((a, b) =>
      clean(a.name).localeCompare(clean(b.name), undefined, { sensitivity: 'base' })
    );
  }, [role, students, teachers]);

  const matches = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return activeRoster;
    return activeRoster.filter((s) =>
      [s.name, s.roll_no, s.house, s.section, s.subject, s.designation].some((v) =>
        clean(v).toLowerCase().includes(q)
      )
    );
  }, [activeRoster, search]);

  const selectedPerson = useMemo(
    () => activeRoster.find((s) => String(s.id) === String(selectedId)) || null,
    [activeRoster, selectedId]
  );

  useEffect(() => {
    const q = search.trim().toLowerCase();
    if (!q) return;
    const exact = activeRoster.find((s) => clean(s.name).toLowerCase() === q);
    if (exact) setSelectedId(String(exact.id));
  }, [search, activeRoster]);

  const switchRole = (nextRole) => {
    if (nextRole === role) return;
    setRole(nextRole);
    setSearch('');
    setSelectedId('');
    setPassword('');
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const target =
      selectedPerson ||
      activeRoster.find((s) => clean(s.name).toLowerCase() === search.trim().toLowerCase());

    if (!target) {
      setError(
        role === 'teacher'
          ? 'Please select your name from the teachers list first.'
          : 'Please select your name from the batch list first.'
      );
      return;
    }
    if (!password.trim()) {
      setError('Please enter your assigned password.');
      return;
    }

    setSubmitting(true);
    try {
      await onLoginSuccess(target, password.trim(), role);
    } catch (err) {
      setError(err?.message || 'Incorrect password. Check spelling & capitalization.');
    } finally {
      setSubmitting(false);
    }
  };

  const photoUrl = selectedPerson ? getPhotoUrl(selectedPerson) : null;

  return (
    <main className="wrap login-page">
      <button type="button" className="btn small" onClick={onBack}>
        ← Back to magazine
      </button>

      <div className="login-card">
        <span className="sticker">
          {role === 'teacher' ? 'Faculty · JNV Varanasi' : 'Batch 2025–27 · Members Only'}
        </span>
        <p className="note">
          {role === 'teacher' ? 'welcome, respected mentor' : 'welcome back, navodayan'}
        </p>
        <h2>{role === 'teacher' ? 'Teacher Login' : 'Student Login'}</h2>
        <p className="sub">
          {role === 'teacher'
            ? 'Sign in to customize your mentor card, share a farewell message with the batch, and read student tributes.'
            : 'Sign in with your name and secret science keyword to unlock the Batch Vault, confessions, and profile editing.'}
        </p>

        <div className="role-switch" role="tablist" aria-label="Choose Student or Teacher login">
          <button
            type="button"
            role="tab"
            aria-selected={role === 'student'}
            className={`role-tab ${role === 'student' ? 'on' : ''}`}
            onClick={() => switchRole('student')}
          >
            🎓 Student ({students.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={role === 'teacher'}
            className={`role-tab ${role === 'teacher' ? 'on' : ''}`}
            onClick={() => switchRole('teacher')}
          >
            👩‍🏫 Teacher ({teachers.length})
          </button>
        </div>

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="student-search">1. Find your name</label>
            <input
              id="student-search"
              type="text"
              className="search-bar login-input"
              placeholder={
                loading
                  ? 'Loading roster…'
                  : role === 'teacher'
                    ? 'Type your name or subject…'
                    : 'Type your name, roll no, or house…'
              }
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setError('');
              }}
              autoComplete="off"
            />
          </div>

          <div className="roster-pick" role="listbox" aria-label="Select person">
            {loading ? (
              <p className="roster-hint">Fetching roster…</p>
            ) : matches.length === 0 ? (
              <p className="roster-hint">No match found for "{search}".</p>
            ) : (
              matches.slice(0, 14).map((s) => {
                const active = String(s.id) === String(selectedId);
                const sub =
                  role === 'teacher'
                    ? [s.subject, s.designation].filter(Boolean).join(' · ') || 'Faculty · JNV Varanasi'
                    : [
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
                      <small>{sub || 'JNV Varanasi'}</small>
                    </span>
                    {active && <span className="roster-check">✓</span>}
                  </button>
                );
              })
            )}
          </div>

          {selectedPerson && (
            <div className="selected-banner">
              <div className="sel-av">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt={selectedPerson.name}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <span>{selectedPerson['pfp emoji'] || selectedPerson.name.charAt(0)}</span>
                )}
              </div>
              <div>
                <strong>Signing in as {selectedPerson.name}</strong>
                <small>
                  {role === 'teacher'
                    ? selectedPerson.subject || selectedPerson.designation || 'Faculty · JNV Varanasi'
                    : [
                        selectedPerson.house ? `${selectedPerson.house} House` : '',
                        selectedPerson.section ? `Class 12 (${selectedPerson.section})` : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                </small>
              </div>
            </div>
          )}

          <div className="field">
            <label htmlFor="student-pass">
              2. {role === 'teacher' ? 'Teacher Password' : 'Secret Batch Password'}
            </label>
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
            {submitting
              ? 'Verifying…'
              : role === 'teacher'
                ? 'Open Mentor Dashboard →'
                : 'Unlock Batch Vault →'}
          </button>
        </form>
      </div>
    </main>
  );
}
