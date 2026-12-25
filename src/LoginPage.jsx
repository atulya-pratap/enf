import React, { useState, useMemo, useEffect } from 'react';
import './LoginPage.css';

const clean = (v) => (v === null || v === undefined ? '' : String(v).trim());

const getPhotoUrl = (p) => {
  const u = p?.image_url || p?.photo_url || p?.avatar_url || p?.photo || p?.image;
  return typeof u === 'string' && u.trim() !== '' ? u.trim() : null;
};

const HOUSES = ['All', 'Aravali', 'Nilgiri', 'Shivalik', 'Udaygiri'];

export default function LoginPage({
  students,
  teachers = [],
  loading,
  studentsOnly = false,
  onLoginSuccess,
  onBack,
}) {
  const [role, setRole] = useState('student'); // 'student' | 'teacher'
  const [search, setSearch] = useState('');
  const [houseFilter, setHouseFilter] = useState('All');
  const [selectedId, setSelectedId] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [brokenAvatars, setBrokenAvatars] = useState({});

  const activeRoster = useMemo(() => {
    const list = role === 'teacher' ? teachers : students;
    return [...list].sort((a, b) =>
      clean(a.name).localeCompare(clean(b.name), undefined, { sensitivity: 'base' })
    );
  }, [role, students, teachers]);

  const availableHouses = useMemo(() => {
    if (role !== 'student') return [];
    const present = new Set(activeRoster.map((s) => clean(s.house).toLowerCase()).filter(Boolean));
    return HOUSES.filter((h) => h === 'All' || present.has(h.toLowerCase()));
  }, [role, activeRoster]);

  const matches = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeRoster.filter((s) => {
      if (role === 'student' && houseFilter !== 'All') {
        if (clean(s.house).toLowerCase() !== houseFilter.toLowerCase()) return false;
      }
      if (!q) return true;
      return [s.name, s.roll_no, s.house, s.section, s.subject, s.designation].some((v) =>
        clean(v).toLowerCase().includes(q)
      );
    });
  }, [activeRoster, search, role, houseFilter]);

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
    setHouseFilter('All');
    setSelectedId('');
    setPassword('');
    setError('');
  };

  const handleClearSearch = () => {
    setSearch('');
    setHouseFilter('All');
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
  const hasActiveFilter = Boolean(search.trim()) || (role === 'student' && houseFilter !== 'All');

  return (
    <main className="wrap login-page" style={studentsOnly ? { paddingTop: 28 } : undefined}>
      {!studentsOnly && (
        <button type="button" className="btn small" onClick={onBack}>
          ← Back to magazine
        </button>
      )}

      <div className="login-card">
        <span className="sticker">
          {role === 'teacher'
            ? 'Faculty · JNV Varanasi'
            : studentsOnly
              ? 'Batch 2025–27 · Students Only'
              : 'Batch 2025–27 · Members Only'}
        </span>
        <p className="note">
          {role === 'teacher' ? 'welcome, respected mentor' : 'welcome back, navodayan'}
        </p>
        <h2>{role === 'teacher' ? 'Teacher Login' : 'Student Login'}</h2>
        <p className="sub">
          {role === 'teacher'
            ? 'Sign in to customize your mentor card, share a farewell message with the batch, and read student tributes.'
            : studentsOnly
              ? 'This website is currently open only to logged-in students. Sign in with your name and secret batch password to enter.'
              : 'Sign in with your name and secret science keyword to unlock the Batch Vault, confessions, and profile editing.'}
        </p>

        {!studentsOnly && (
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
        )}

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="student-search">1. Find your name</label>
            <div className="search-input-wrap">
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
                  if (selectedId) setSelectedId('');
                  setError('');
                }}
                autoComplete="off"
              />
              {search && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => {
                    setSearch('');
                    setSelectedId('');
                    setError('');
                  }}
                  aria-label="Clear search"
                  title="Clear search"
                >
                  ×
                </button>
              )}
            </div>

            {role === 'student' && availableHouses.length > 1 && (
              <div className="roster-houses" role="group" aria-label="Filter by house">
                {availableHouses.map((h) => (
                  <button
                    key={h}
                    type="button"
                    className={`hpill ${houseFilter === h ? 'on' : ''}`}
                    onClick={() => {
                      setHouseFilter(h);
                      setError('');
                    }}
                  >
                    {h === 'All' ? 'All Houses' : h}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="roster-box">
            <div className="roster-bar">
              <span>
                {loading
                  ? 'Fetching roster…'
                  : hasActiveFilter
                    ? `Showing ${matches.length} of ${activeRoster.length}`
                    : `All ${activeRoster.length} ${role === 'teacher' ? 'mentors' : 'students'} (A–Z · scroll or search)`}
              </span>
              {hasActiveFilter && (
                <button type="button" className="roster-reset" onClick={handleClearSearch}>
                  Reset filter
                </button>
              )}
            </div>

            <div className="roster-pick" role="listbox" aria-label="Select person">
              {loading ? (
                <p className="roster-hint">Fetching roster…</p>
              ) : matches.length === 0 ? (
                <div className="roster-empty">
                  <p className="roster-hint">
                    No match found{search ? ` for "${search}"` : ''}.
                  </p>
                  {hasActiveFilter && (
                    <button type="button" className="btn small" onClick={handleClearSearch}>
                      Show all {activeRoster.length} names
                    </button>
                  )}
                </div>
              ) : (
                matches.map((s) => {
                  const active = String(s.id) === String(selectedId);
                  const avatarKey = `${role}-${s.id}`;
                  const itemPhoto = !brokenAvatars[avatarKey] ? getPhotoUrl(s) : null;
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
                      <span className="roster-av">
                        {itemPhoto ? (
                          <img
                            src={itemPhoto}
                            alt=""
                            loading="lazy"
                            onError={() =>
                              setBrokenAvatars((prev) => ({ ...prev, [avatarKey]: true }))
                            }
                          />
                        ) : (
                          <span>{s['pfp emoji'] || s.qt_emoji || (role === 'teacher' ? '👩‍🏫' : '🎓')}</span>
                        )}
                      </span>
                      <span className="roster-meta">
                        <strong>{s.name}</strong>
                        <small>{sub || 'JNV Varanasi'}</small>
                      </span>
                      {active && <span className="roster-check">✓ Selected</span>}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {selectedPerson && (
            <div className="selected-banner">
              <div className="sel-av">
                {photoUrl && !brokenAvatars[`sel-${role}-${selectedPerson.id}`] ? (
                  <img
                    src={photoUrl}
                    alt={selectedPerson.name}
                    onError={() =>
                      setBrokenAvatars((prev) => ({
                        ...prev,
                        [`sel-${role}-${selectedPerson.id}`]: true,
                      }))
                    }
                  />
                ) : (
                  <span>{selectedPerson['pfp emoji'] || selectedPerson.name.charAt(0)}</span>
                )}
              </div>
              <div className="sel-info">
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
              <button
                type="button"
                className="sel-change-btn"
                onClick={() => {
                  setSelectedId('');
                  setSearch('');
                  setError('');
                }}
              >
                Change
              </button>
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
                : studentsOnly
                  ? 'Sign in & Enter Website →'
                  : 'Unlock Batch Vault →'}
          </button>
        </form>
      </div>
    </main>
  );
}
