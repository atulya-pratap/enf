import React, { useState, useMemo, useEffect, useRef } from 'react';
import './LoginPage.css';

const clean = (v) => (v === null || v === undefined ? '' : String(v).trim());

const getPhotoUrl = (p) => {
  const u = p?.image_url || p?.photo_url || p?.avatar_url || p?.photo || p?.image;
  return typeof u === 'string' && u.trim() !== '' ? u.trim() : null;
};

const getHouseKey = (house) => {
  const h = clean(house).toLowerCase();
  if (h.includes('aravali') || h.includes('aravalli')) return 'aravali';
  if (h.includes('nilgiri')) return 'nilgiri';
  if (h.includes('shivalik')) return 'shivalik';
  if (h.includes('udaygiri') || h.includes('udaigiri')) return 'udaygiri';
  return '';
};

const HOUSE_META = [
  { name: 'Aravali', key: 'aravali', tone: 'Blue House' },
  { name: 'Nilgiri', key: 'nilgiri', tone: 'Green House' },
  { name: 'Shivalik', key: 'shivalik', tone: 'Red House' },
  { name: 'Udaygiri', key: 'udaygiri', tone: 'Yellow House' },
];

const HOUSES = ['All', ...HOUSE_META.map((h) => h.name)];

const getInitials = (name) =>
  clean(name)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w.charAt(0).toUpperCase())
    .join('');

function PersonAvatar({ person, role, photoUrl, broken, onMarkBroken }) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
  }, [photoUrl]);

  const fallback =
    clean(person?.['pfp emoji']) ||
    clean(person?.qt_emoji) ||
    getInitials(person?.name) ||
    (role === 'teacher' ? '👩‍🏫' : '✦');

  return (
    <div className="lg-av-stack">
      <span className="lg-av-fallback" aria-hidden="true">
        {fallback}
      </span>
      {photoUrl && !broken && (
        <img
          src={photoUrl}
          alt=""
          className={`lg-av-img ${loaded ? 'is-loaded' : ''}`}
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth > 0) setLoaded(true);
            else onMarkBroken?.();
          }}
          onError={() => onMarkBroken?.()}
        />
      )}
    </div>
  );
}

export default function LoginPage({
  students = [],
  teachers = [],
  loading = false,
  studentsOnly = false,
  restoringSession = false,
  theme = 'dark',
  onToggleTheme,
  onLoginSuccess,
  onBack,
}) {
  const [role, setRole] = useState('student'); // 'student' | 'teacher'
  const [search, setSearch] = useState('');
  const [houseFilter, setHouseFilter] = useState('All');
  const [selectedId, setSelectedId] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [brokenAvatars, setBrokenAvatars] = useState({});
  const passRef = useRef(null);

  const passInputRef = useRef(null);
  const searchInputRef = useRef(null);

  const activeRoster = useMemo(() => {
    const list = role === 'teacher' ? teachers : students;
    return [...list].sort((a, b) =>
      clean(a.name).localeCompare(clean(b.name), undefined, { sensitivity: 'base' })
    );
  }, [role, students, teachers]);

  const houseStats = useMemo(() => {
    const counts = { aravali: 0, nilgiri: 0, shivalik: 0, udaygiri: 0 };
    students.forEach((s) => {
      const k = getHouseKey(s.house);
      if (k && counts[k] !== undefined) counts[k] += 1;
    });
    return counts;
  }, [students]);

  const availableHouses = useMemo(() => {
    if (role !== 'student') return [];
    const present = new Set(activeRoster.map((s) => getHouseKey(s.house)).filter(Boolean));
    return HOUSES.filter((h) => h === 'All' || present.has(getHouseKey(h)));
  }, [role, activeRoster]);

  const matches = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeRoster.filter((s) => {
      if (role === 'student' && houseFilter !== 'All') {
        if (getHouseKey(s.house) !== getHouseKey(houseFilter)) return false;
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

  // Auto-focus password input smoothly when moving to Step 2
  useEffect(() => {
    if (!selectedPerson) return undefined;
    const t = window.setTimeout(() => {
      passInputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(t);
  }, [selectedPerson]);

  const handleClearSelected = () => {
    setSelectedId('');
    setPassword('');
    setShowPass(false);
    setCapsLockOn(false);
    setError('');
    window.setTimeout(() => searchInputRef.current?.focus(), 40);
  };

  // Allow pressing Escape in Step 2 to jump back to picker
  useEffect(() => {
    if (!selectedPerson) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') handleClearSelected();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedPerson]);

  useEffect(() => {
    if (selectedId) passRef.current?.focus();
  }, [selectedId]);

  const switchRole = (nextRole) => {
    if (nextRole === role || studentsOnly) return;
    setRole(nextRole);
    setSearch('');
    setHouseFilter('All');
    setSelectedId('');
    setPassword('');
    setCapsLockOn(false);
    setError('');
  };

  const handleSelectPerson = (person) => {
    setSelectedId(String(person.id));
    setPassword('');
    setShowPass(false);
    setCapsLockOn(false);
    setError('');
  };

  const handleQuickHouseFilter = (houseName) => {
    setSelectedId('');
    setPassword('');
    setCapsLockOn(false);
    setError('');
    setHouseFilter((prev) => (!selectedPerson && prev === houseName ? 'All' : houseName));
  };

  const handleClearFilters = () => {
    setSearch('');
    setHouseFilter('All');
    setError('');
    searchInputRef.current?.focus();
  };

  const handlePassKeyEvent = (e) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }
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
          ? 'Please select your name from the mentors list first.'
          : 'Please tap your name from the batch list first.'
      );
      return;
    }
    if (!password.trim()) {
      setError('Please enter your assigned password to continue.');
      passInputRef.current?.focus();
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

  const selectedHouseKey = selectedPerson
    ? role === 'teacher'
      ? 'faculty'
      : getHouseKey(selectedPerson.house)
    : '';
  const selectedPhotoUrl = selectedPerson ? getPhotoUrl(selectedPerson) : null;
  const hasActiveFilter = Boolean(search.trim()) || (role === 'student' && houseFilter !== 'All');
  const activeStep = selectedPerson ? 2 : 1;

  return (
    <main
      className={`lg-shell ${studentsOnly ? 'is-standalone' : 'is-embedded'}`}
      aria-label="Member login portal"
    >
      {/* Ambient Celestial & Editorial Backdrop */}
      <div className="lg-backdrop" aria-hidden="true">
        <div className="lg-orb lg-orb-a" />
        <div className="lg-orb lg-orb-b" />
        <div className="lg-orb lg-orb-c" />
        <div className="lg-grid" />
      </div>

      {/* Top Floating Bar */}
      <div className="lg-topbar">
        {studentsOnly ? (
          <div className="lg-brand-pill">
            <span className="lg-brand-crest" aria-hidden="true">XII</span>
            <div className="lg-brand-text">
              <strong>The Chronicle</strong>
              <small>JNV Varanasi · 2025–27</small>
            </div>
          </div>
        ) : (
          <button type="button" className="lg-top-btn" onClick={onBack}>
            <span aria-hidden="true">←</span>
            <span>Back to magazine</span>
          </button>
        )}

        {studentsOnly && onToggleTheme && (
          <button
            type="button"
            className="lg-top-btn"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        )}
      </div>

      {/* Split Editorial Stage */}
      <div className="lg-stage">
        {/* Left Column: Yearbook Showcase */}
        <section className="lg-hero" aria-label="Yearbook introduction">
          <span className="lg-eyebrow">
            <i className="lg-live-dot" aria-hidden="true" />
            {role === 'teacher'
              ? 'Faculty Portal · JNV Varanasi'
              : studentsOnly
                ? 'Private Preview · Students Only'
                : 'Edition 2025–27 · Members Portal'}
          </span>

          <p className="lg-script">
            {role === 'teacher' ? 'welcome back, respected mentor' : 'welcome back, navodayan'}
          </p>

          <h1 className="lg-title">
            Two years, <span className="lg-title-accent">safely kept.</span>
          </h1>

          <p className="lg-lede">
            {role === 'teacher'
              ? 'Sign in to customize your mentor card, read heartfelt notes from students, and leave a message for the batch.'
              : studentsOnly
                ? 'Private student preview — pick your name below and unlock with your secret batch keyword.'
                : 'Select your name and enter your secret batch password to open profiles, exclusive insights, your inbox, and Write Studio.'}
          </p>

          {/* Desktop Batch Overview Showcase (zero private content exposed) */}
          <div className="lg-showcase-meta">
            <div className="lg-meta-row">
              <div className="lg-stat">
                <strong>{students.length || '—'}</strong>
                <span>Navodayans</span>
              </div>
              <div className="lg-stat">
                <strong>4</strong>
                <span>Houses</span>
              </div>
              <div className="lg-stat">
                <strong>2025–27</strong>
                <span>Batch</span>
              </div>
            </div>

            {role === 'student' && (
              <div className="lg-houses-showcase">
                <div className="lg-houses-label-row">
                  <span className="lg-houses-label">Quick Filter by House</span>
                  {selectedPerson && <span className="lg-houses-sub">Tap to browse house</span>}
                </div>
                <div className="lg-house-grid">
                  {HOUSE_META.map((h) => {
                    const isOn = houseFilter === h.name && !selectedPerson;
                    return (
                      <button
                        key={h.key}
                        type="button"
                        data-house={h.key}
                        className={`lg-house-badge ${isOn ? 'on' : ''}`}
                        onClick={() => handleQuickHouseFilter(h.name)}
                      >
                        <span className="lg-house-badge-left">
                          <i className="lg-house-dot" aria-hidden="true" />
                          <span className="lg-house-badge-meta">
                            <span>{h.name}</span>
                            <small>{h.tone}</small>
                          </span>
                        </span>
                        <span className="lg-house-count">{houseStats[h.key] || 0}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right Column: Frosted Interactive Auth Card */}
        <section
          className="lg-card"
          data-house={selectedHouseKey || undefined}
          aria-label="Sign in card"
        >
          {restoringSession ? (
            <div className="lg-restoring">
              <div className="lg-restoring-ring" aria-hidden="true">
                <span className="lg-spinner" />
              </div>
              <h2>Restoring Your Pass…</h2>
              <p>Welcome back — verifying your saved student login.</p>
            </div>
          ) : (
            <>
              <div className="lg-card-head">
                <div className="lg-step-pill">
                  <span className="lg-step-bars" aria-hidden="true">
                    <i className="on" />
                    <i className={activeStep === 2 ? 'on' : ''} />
                  </span>
                  <span>
                    Step 0{activeStep} · {activeStep === 1 ? 'Find Profile' : 'Unlock Pass'}
                  </span>
                </div>

                <span className="lg-access-badge">
                  🔒 {studentsOnly ? 'Student Access' : role === 'teacher' ? 'Faculty' : 'Batch Pass'}
                </span>
              </div>

              {!studentsOnly && (
                <div className="lg-role-switch" role="tablist" aria-label="Choose Student or Teacher login">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={role === 'student'}
                    className={`lg-role-btn ${role === 'student' ? 'on' : ''}`}
                    onClick={() => switchRole('student')}
                  >
                    <span>🎓</span>
                    <span>Student ({students.length})</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={role === 'teacher'}
                    className={`lg-role-btn ${role === 'teacher' ? 'on' : ''}`}
                    onClick={() => switchRole('teacher')}
                  >
                    <span>👩‍🏫</span>
                    <span>Teacher ({teachers.length})</span>
                  </button>
                </div>
              )}

              {!selectedPerson ? (
                /* ================= STEP 1: FIND YOUR NAME ================= */
                <div className="lg-step1">
                  <div className="lg-field-head">
                    <label className="lg-label" htmlFor="lg-search-input">
                      {role === 'teacher' ? 'Select Mentor Profile' : 'Select Your Profile'}
                    </label>
                    <span className="lg-count-tag">
                      {loading
                        ? 'Loading…'
                        : hasActiveFilter
                          ? `${matches.length} of ${activeRoster.length}`
                          : `${activeRoster.length} ${role === 'teacher' ? 'mentors' : 'students'}`}
                    </span>
                  </div>

                  <div className="lg-search-box">
                    <span className="lg-search-ico" aria-hidden="true">
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="8" />
                        <path d="m21 21-4.3-4.3" />
                      </svg>
                    </span>
                    <input
                      id="lg-search-input"
                      ref={searchInputRef}
                      type="text"
                      className="lg-input"
                      placeholder={
                        loading
                          ? 'Loading batch roster…'
                          : role === 'teacher'
                            ? 'Search your name or subject…'
                            : 'Search name, roll no, or house…'
                      }
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setError('');
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && matches.length === 1) {
                          e.preventDefault();
                          handleSelectPerson(matches[0]);
                        }
                      }}
                      autoComplete="off"
                    />
                    {search && (
                      <button
                        type="button"
                        className="lg-clear-btn"
                        onClick={() => {
                          setSearch('');
                          setError('');
                          searchInputRef.current?.focus();
                        }}
                        aria-label="Clear search"
                        title="Clear search"
                      >
                        ×
                      </button>
                    )}
                  </div>

                  {role === 'student' && availableHouses.length > 1 && (
                    <div className="lg-houses-row" role="group" aria-label="Filter by house">
                      {availableHouses.map((h) => {
                        const hk = h === 'All' ? '' : getHouseKey(h);
                        const isActive = houseFilter === h;
                        return (
                          <button
                            key={h}
                            type="button"
                            data-house={hk || undefined}
                            className={`lg-hpill ${h === 'All' ? 'lg-hpill-all' : ''} ${isActive ? 'on' : ''}`}
                            onClick={() => {
                              setHouseFilter(h);
                              setError('');
                            }}
                          >
                            {hk && <i className="lg-house-dot" aria-hidden="true" />}
                            <span>{h === 'All' ? 'All Houses' : h}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="lg-roster-wrap">
                    <div className="lg-roster-bar">
                      <span>
                        {loading
                          ? 'Connecting to batch directory…'
                          : hasActiveFilter
                            ? `Filtered results (${matches.length})`
                            : 'Tap your card to enter passcode'}
                      </span>
                      {hasActiveFilter && (
                        <button type="button" className="lg-reset-link" onClick={handleClearFilters}>
                          Reset filter
                        </button>
                      )}
                    </div>

                    <div className="lg-roster-grid" role="listbox" aria-label="Select your profile">
                      {loading ? (
                        Array.from({ length: 6 }).map((_, idx) => (
                          <div key={idx} className="lg-skel" aria-hidden="true" />
                        ))
                      ) : matches.length === 0 ? (
                        <div className="lg-empty-state">
                          <p>No profile matched{search ? ` “${search}”` : ''}.</p>
                          {hasActiveFilter && (
                            <button type="button" className="btn small" onClick={handleClearFilters}>
                              Show all {activeRoster.length} names
                            </button>
                          )}
                        </div>
                      ) : (
                        matches.map((s) => {
                          const avatarKey = `${role}-${s.id}`;
                          const itemPhoto = getPhotoUrl(s);
                          const hk = role === 'teacher' ? 'faculty' : getHouseKey(s.house);
                          const rollClean = s.roll_no ? String(s.roll_no).replace(/\.0$/, '').trim() : '';
                          const sub =
                            role === 'teacher'
                              ? [s.subject, s.designation].filter(Boolean).join(' · ') || 'Faculty'
                              : [s.section ? `XII ${s.section}` : '', s.house || '']
                                  .filter(Boolean)
                                  .join(' · ');

                          return (
                            <button
                              key={s.id}
                              type="button"
                              role="option"
                              aria-selected={false}
                              data-house={hk || undefined}
                              className="lg-person-tile"
                              onClick={() => handleSelectPerson(s)}
                            >
                              <span className="lg-tile-av">
                                <PersonAvatar
                                  person={s}
                                  role={role}
                                  photoUrl={itemPhoto}
                                  broken={Boolean(brokenAvatars[avatarKey])}
                                  onMarkBroken={() =>
                                    setBrokenAvatars((prev) => ({ ...prev, [avatarKey]: true }))
                                  }
                                />
                              </span>

                              <span className="lg-tile-meta">
                                <span className="lg-tile-top">
                                  <strong>{s.name}</strong>
                                  {role === 'student' && rollClean && (
                                    <span className="lg-roll-badge">#{rollClean}</span>
                                  )}
                                </span>
                                <span className="lg-tile-sub">
                                  {hk && (
                                    <i
                                      className="lg-house-dot"
                                      aria-hidden="true"
                                      style={{ width: 6, height: 6 }}
                                    />
                                  )}
                                  <span>{sub || 'JNV Varanasi'}</span>
                                </span>
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>

                  {error && (
                    <p className="lg-error" role="alert">
                      <span>⚠️</span>
                      <span>{error}</span>
                    </p>
                  )}

                  <p className="lg-helper-note">
                    Pick your profile above to reveal your personalized batch pass.
                  </p>
                </div>
              ) : (
                /* ================= STEP 2: PERSONALIZED YEARBOOK PASS & PASSWORD ================= */
                <form className="lg-step2" onSubmit={handleSubmit} noValidate>
                  <div className="lg-pass" data-house={selectedHouseKey || undefined}>
                    <div className="lg-pass-top">
                      <span className="lg-pass-serial">
                        <span>✦</span>
                        <span>
                          JNV VARANASI ·{' '}
                          {role === 'teacher'
                            ? 'FACULTY PASS'
                            : selectedPerson.house
                              ? `${selectedPerson.house.toUpperCase()} HOUSE`
                              : 'BATCH 2025–27'}
                        </span>
                      </span>

                      <button
                        type="button"
                        className="lg-switch-btn"
                        onClick={handleClearSelected}
                      >
                        <span aria-hidden="true">←</span>
                        <span>Switch</span>
                      </button>
                    </div>

                    <div className="lg-pass-body">
                      <div className="lg-pass-av">
                        <PersonAvatar
                          person={selectedPerson}
                          role={role}
                          photoUrl={selectedPhotoUrl}
                          broken={Boolean(brokenAvatars[`${role}-${selectedPerson.id}`])}
                          onMarkBroken={() =>
                            setBrokenAvatars((prev) => ({
                              ...prev,
                              [`${role}-${selectedPerson.id}`]: true,
                            }))
                          }
                        />
                      </div>

                      <div className="lg-pass-info">
                        <strong>{selectedPerson.name}</strong>
                        <div className="lg-pass-chips">
                          {role === 'teacher' ? (
                            <span className="lg-pass-chip house">
                              👩‍🏫 {selectedPerson.subject || selectedPerson.designation || 'Faculty Mentor'}
                            </span>
                          ) : (
                            <>
                              {selectedPerson.house && (
                                <span className="lg-pass-chip house">
                                  <i
                                    className="lg-house-dot"
                                    aria-hidden="true"
                                    style={{ width: 7, height: 7 }}
                                  />
                                  <span>{selectedPerson.house}</span>
                                </span>
                              )}
                              {(selectedPerson.section || selectedPerson.roll_no) && (
                                <span className="lg-pass-chip">
                                  {selectedPerson.section ? `XII ${selectedPerson.section}` : 'XII'}
                                  {selectedPerson.roll_no
                                    ? ` · #${String(selectedPerson.roll_no).replace(/\.0$/, '')}`
                                    : ''}
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="lg-pass-field">
                    <div className="lg-field-head">
                      <label className="lg-label" htmlFor="lg-pass-input">
                        {role === 'teacher' ? 'Mentor Password' : 'Secret Batch Keyword'}
                      </label>
                      {capsLockOn && (
                        <span className="lg-caps-hint" role="status">
                          ⇪ Caps Lock is ON
                        </span>
                      )}
                    </div>

                    <div className="lg-pass-wrap">
                      <span className="lg-search-ico" aria-hidden="true">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                          <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                      </span>
                      <input
                        id="lg-pass-input"
                        ref={passInputRef}
                        type={showPass ? 'text' : 'password'}
                        className="lg-input"
                        placeholder="Enter your assigned password…"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setError('');
                        }}
                        onKeyUp={handlePassKeyEvent}
                        onKeyDown={handlePassKeyEvent}
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        className="lg-eye-btn"
                        onClick={() => setShowPass((v) => !v)}
                        aria-label={showPass ? 'Hide password' : 'Show password'}
                        title={showPass ? 'Hide password' : 'Show password'}
                      >
                        {showPass ? (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                            <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                            <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                            <line x1="2" x2="22" y1="2" y2="22" />
                          </svg>
                        ) : (
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  {error && (
                    <p className="lg-error" role="alert">
                      <span>⚠️</span>
                      <span>{error}</span>
                    </p>
                  )}

                  <button type="submit" className="lg-submit-btn" disabled={submitting}>
                    {submitting ? (
                      <>
                        <span className="lg-spinner" aria-hidden="true" />
                        <span>Unlocking Pass…</span>
                      </>
                    ) : (
                      <>
                        <span>
                          {role === 'teacher'
                            ? 'Open Mentor Dashboard'
                            : studentsOnly
                              ? 'Unlock & Enter Website'
                              : 'Unlock Batch Vault'}
                        </span>
                        <span aria-hidden="true">→</span>
                      </>
                    )}
                  </button>

                  <p className="lg-secure-note">
                    <span>🔐</span>
                    <span>Private to JNV Varanasi · Saved securely on your device</span>
                  </p>
                </form>
              )}
            </>
          )}
        </section>
      </div>
    </main>
  );
}
