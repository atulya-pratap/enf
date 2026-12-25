import React, { useState, useMemo, useEffect, useRef } from 'react';
import './LoginPage.css';

const clean = (v) => (v === null || v === undefined ? '' : String(v).trim());

const getPhotoUrl = (p) => {
  const u = p?.image_url || p?.photo_url || p?.avatar_url || p?.photo || p?.image;
  return typeof u === 'string' && u.trim() !== '' ? u.trim() : null;
};

const HOUSES = ['All', 'Aravali', 'Nilgiri', 'Shivalik', 'Udaygiri'];
// Change house colours here
const HOUSE_COLORS = { aravali: '#2f7df4', nilgiri: '#1f9d61', shivalik: '#e5484d', udaygiri: '#e9a310' };

const initials = (name) =>
  clean(name).split(/\s+/).slice(0, 2).map((w) => w.charAt(0).toUpperCase()).join('');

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
  const passRef = useRef(null);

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

  // Auto-pick a typed name only when no longer name also matches it
  useEffect(() => {
    const q = search.trim().toLowerCase();
    if (!q) return;
    const hits = activeRoster.filter((s) => clean(s.name).toLowerCase().includes(q));
    if (hits.length === 1 && clean(hits[0].name).toLowerCase() === q) setSelectedId(String(hits[0].id));
  }, [search, activeRoster]);

  useEffect(() => {
    if (selectedId) passRef.current?.focus();
  }, [selectedId]);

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

  const clearPick = () => {
    setSelectedId('');
    setSearch('');
    setError('');
  };

  const pick = (p) => {
    setSelectedId(String(p.id));
    setSearch(p.name);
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

  const isTeacher = role === 'teacher';
  const sel = selectedPerson;
  const hasActiveFilter = Boolean(search.trim()) || (!isTeacher && houseFilter !== 'All');

  const colorOf = (p) => HOUSE_COLORS[clean(p?.house).toLowerCase()] || (isTeacher ? '#c98a12' : '#8b93a7');
  const detailsOf = (p) => {
    if (isTeacher) return [p.subject, p.designation].filter(Boolean).join(', ') || 'Faculty';
    const roll = clean(p.roll_no).replace(/\.0$/, '');
    return [p.section && `Class XII ${p.section}`, roll && `Roll ${roll}`].filter(Boolean).join(', ') || 'JNV Varanasi';
  };
  const face = (p) => {
    const key = `${role}-${p.id}`;
    const src = !brokenAvatars[key] && getPhotoUrl(p);
    return src ? (
      <img src={src} alt="" loading="lazy" onError={() => setBrokenAvatars((prev) => ({ ...prev, [key]: true }))} />
    ) : (
      <span>{p['pfp emoji'] || p.qt_emoji || initials(p.name)}</span>
    );
  };

  return (
    <main className="wrap login-page" style={studentsOnly ? { paddingTop: 28 } : undefined}>
      {!studentsOnly && (
        <button type="button" className="btn small" onClick={onBack}>
          ← Back to magazine
        </button>
      )}

      <div className="lp-container">
        <div className="lp-shell">
          <aside className="lp-hero">
            <div className="lp-strap" aria-hidden="true" />
            {/* key replays the lanyard swing on each new pick */}
            <div key={selectedId || 'empty'} className={`lp-id ${sel ? 'filled' : ''}`} style={{ '--house': colorOf(sel) }}>
              <div className="lp-id-head">
                <strong>JNV Varanasi</strong>
                <span>{isTeacher ? 'Faculty' : 'Batch 2025–27'}</span>
              </div>
              <div className="lp-id-body">
                <div className="lp-photo">{sel ? face(sel) : <span>?</span>}</div>
                <div className="lp-id-text">
                  <b>{sel ? sel.name : 'Your name here'}</b>
                  <span>{sel ? detailsOf(sel) : 'Pick it to fill in your pass'}</span>
                  {sel && !isTeacher && sel.house && <em>{sel.house} House</em>}
                </div>
              </div>
              <div className="lp-barcode" aria-hidden="true" />
            </div>

            <div className="lp-intro">
              <p className="note">{isTeacher ? 'welcome, respected mentor' : 'welcome back, navodayan'}</p>
              <h2>{isTeacher ? 'Teacher Login' : 'Student Login'}</h2>
              <p className="lp-sub">
                {isTeacher
                  ? 'Sign in to customize your mentor card, share a farewell message with the batch, and read student tributes.'
                  : studentsOnly
                    ? 'This website is currently open only to logged-in students. Sign in with your name and secret batch password to enter.'
                    : 'Sign in with your name and secret science keyword to unlock the Batch Vault, confessions, and profile editing.'}
              </p>
            </div>

            {/* Four ranges, one per house */}
            <svg className="lp-ranges" viewBox="0 0 400 90" preserveAspectRatio="none" aria-hidden="true">
              <path fill={HOUSE_COLORS.aravali} d="M0 90V52C30 40 45 16 70 16s42 28 65 30 45-40 75-40 50 42 80 44 40-26 65-26 30 18 45 22v44z" />
              <path fill={HOUSE_COLORS.nilgiri} d="M0 90V66c30-6 38-26 62-26s40 30 70 30 46-36 76-36 38 34 70 34 40-22 66-22 36 14 56 18v26z" />
              <path fill={HOUSE_COLORS.shivalik} d="M0 90V74c24-4 44-20 74-20s40 24 74 24 52-24 82-24 42 22 74 22 30-14 52-14 30 8 44 10v18z" />
              <path fill={HOUSE_COLORS.udaygiri} d="M0 90V82c30 0 40-12 68-12s44 14 76 14 52-18 88-18 46 16 82 16 40-10 58-10 22 3 28 4v14z" />
            </svg>
          </aside>

          <form className="lp-form" onSubmit={handleSubmit} noValidate>
            {!studentsOnly && (
              <div className={`lp-switch ${isTeacher ? 'right' : ''}`} role="tablist" aria-label="Choose Student or Teacher login">
                {[['student', 'Student', students.length], ['teacher', 'Teacher', teachers.length]].map(([id, label, n]) => (
                  <button key={id} type="button" role="tab" aria-selected={role === id} onClick={() => switchRole(id)}>
                    {label}
                    <small>{n}</small>
                  </button>
                ))}
              </div>
            )}

            <section>
              <h3 className={`lp-step ${sel ? 'done' : ''}`}>
                <i>{sel ? '✓' : 1}</i>
                <label htmlFor="student-search">{sel ? 'Signing in as' : 'Find your name'}</label>
              </h3>

              {sel ? (
                <div className="lp-chosen" style={{ '--house': colorOf(sel) }}>
                  <span className="lp-av">{face(sel)}</span>
                  <span className="lp-meta">
                    <strong>{sel.name}</strong>
                    <small>{detailsOf(sel)}</small>
                  </span>
                  <button type="button" onClick={clearPick}>Change</button>
                </div>
              ) : (
                <>
                  <div className="lp-field">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
                    <input
                      id="student-search"
                      type="text"
                      className="lp-input"
                      placeholder={loading ? 'Loading names…' : isTeacher ? 'Name or subject' : 'Name, roll no or house'}
                      value={search}
                      autoComplete="off"
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setError('');
                      }}
                      onKeyDown={(e) => {
                        // Enter picks the only match instead of submitting
                        if (e.key === 'Enter' && matches.length === 1) {
                          e.preventDefault();
                          pick(matches[0]);
                        }
                      }}
                    />
                    {search && (
                      <button type="button" className="lp-end" onClick={clearPick} aria-label="Clear search">×</button>
                    )}
                  </div>

                  {!isTeacher && availableHouses.length > 1 && (
                    <div className="lp-chips" role="group" aria-label="Filter by house">
                      {availableHouses.map((h) => (
                        <button
                          key={h}
                          type="button"
                          aria-pressed={houseFilter === h}
                          style={{ '--house': HOUSE_COLORS[h.toLowerCase()] }}
                          onClick={() => {
                            setHouseFilter(h);
                            setError('');
                          }}
                        >
                          {h !== 'All' && <i />}
                          {h === 'All' ? 'All houses' : h}
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="lp-roster">
                    <div className="lp-bar">
                      <span>
                        {loading
                          ? 'Fetching names…'
                          : hasActiveFilter
                            ? `Showing ${matches.length} of ${activeRoster.length}`
                            : `${activeRoster.length} ${isTeacher ? 'mentors' : 'students'}, A to Z`}
                      </span>
                      {hasActiveFilter && (
                        <button type="button" onClick={handleClearSearch}>Reset</button>
                      )}
                    </div>
                    <div className="lp-list" role="listbox" aria-label="Select your name">
                      {loading ? (
                        [0, 1, 2, 3].map((n) => <div key={n} className="lp-skeleton" />)
                      ) : matches.length === 0 ? (
                        <p className="lp-empty">
                          No name matches{search ? ` “${search}”` : ''}. Check the spelling or reset the filters.
                        </p>
                      ) : (
                        matches.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            role="option"
                            aria-selected="false"
                            className="lp-row"
                            style={{ '--house': colorOf(s) }}
                            onClick={() => pick(s)}
                          >
                            <span className="lp-av">{face(s)}</span>
                            <span className="lp-meta">
                              <strong>{s.name}</strong>
                              <small>{detailsOf(s)}</small>
                            </span>
                            {!isTeacher && <em>{s.house}</em>}
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </section>

            <section>
              <h3 className="lp-step">
                <i>2</i>
                <label htmlFor="student-pass">{isTeacher ? 'Teacher password' : 'Secret batch password'}</label>
              </h3>
              <div className="lp-field">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
                <input
                  ref={passRef}
                  id="student-pass"
                  type={showPass ? 'text' : 'password'}
                  className="lp-input"
                  placeholder="Your assigned password"
                  value={password}
                  autoComplete="current-password"
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                />
                <button type="button" className="lp-end" onClick={() => setShowPass((v) => !v)} aria-label={showPass ? 'Hide password' : 'Show password'}>
                  {showPass ? 'Hide' : 'Show'}
                </button>
              </div>
            </section>

            {error && <p className="lp-err" role="alert">{error}</p>}

            <button type="submit" className="lp-submit" disabled={submitting || loading}>
              {submitting ? 'Verifying…' : isTeacher ? 'Open mentor dashboard' : studentsOnly ? 'Sign in and enter' : 'Unlock Batch Vault'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
