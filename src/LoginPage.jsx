import React, { useState, useMemo, useEffect, useRef } from 'react';
import './LoginPage.css';

const clean = (v) => (v === null || v === undefined ? '' : String(v).trim());

const getPhotoUrl = (p) => {
  const u = p?.image_url || p?.photo_url || p?.avatar_url || p?.photo || p?.image;
  return typeof u === 'string' && u.trim() !== '' ? u.trim() : null;
};

const rollOf = (p) => clean(p.roll_no).replace(/\.0$/, '');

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
  const passRef = useRef(null);

  const isTeacher = role === 'teacher';

  const activeRoster = useMemo(() => {
    const list = (role === 'teacher' ? teachers : students) || [];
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

  // Auto-select only when the typed name is the single match, so people who
  // share a name (or a first name) can still be picked correctly.
  useEffect(() => {
    const q = search.trim().toLowerCase();
    if (q && matches.length === 1 && clean(matches[0].name).toLowerCase() === q) {
      setSelectedId(String(matches[0].id));
    }
  }, [search, matches]);

  // Once a name is picked, jump straight to the password.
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

  const clearSelection = () => {
    setSelectedId('');
    setSearch('');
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

  const avatar = (p) => {
    const key = `${role}-${p.id}`;
    const url = !brokenAvatars[key] && getPhotoUrl(p);
    return url ? (
      <img
        src={url}
        alt=""
        loading="lazy"
        onError={() => setBrokenAvatars((prev) => ({ ...prev, [key]: true }))}
      />
    ) : (
      <span aria-hidden="true">{p['pfp emoji'] || p.qt_emoji || clean(p.name).charAt(0)}</span>
    );
  };

  const hasActiveFilter = Boolean(search.trim()) || (!isTeacher && houseFilter !== 'All');
  const theme = isTeacher
    ? undefined
    : (selectedPerson ? clean(selectedPerson.house) : houseFilter).toLowerCase();

  const idFields = selectedPerson
    ? (isTeacher
        ? [['Subject', selectedPerson.subject], ['Designation', selectedPerson.designation]]
        : [
            ['House', selectedPerson.house],
            ['Class', selectedPerson.section && `XII ${selectedPerson.section}`],
            ['Roll no.', rollOf(selectedPerson)],
          ]
      ).filter(([, v]) => v)
    : [];

  return (
    <main
      className="wrap login-page"
      data-house={theme}
      style={studentsOnly ? { paddingTop: 28 } : undefined}
    >
      {!studentsOnly && (
        <button type="button" className="lp-back" onClick={onBack}>
          ← Back to magazine
        </button>
      )}

      <div className="lp-card">
        <header className="lp-head">
          <span className="lp-badge">
            {isTeacher
              ? 'Faculty, JNV Varanasi'
              : studentsOnly
                ? 'Batch 2025–27, students only'
                : 'Batch 2025–27, members only'}
          </span>
          <p className="note">{isTeacher ? 'welcome, respected mentor' : 'welcome back, navodayan'}</p>
          <h2>{isTeacher ? 'Teacher Login' : 'Student Login'}</h2>
          <p className="sub">
            {isTeacher
              ? 'Sign in to customize your mentor card, share a farewell message with the batch, and read student tributes.'
              : studentsOnly
                ? 'This website is currently open only to logged-in students. Sign in with your name and secret batch password to enter.'
                : 'Sign in with your name and secret science keyword to unlock the Batch Vault, confessions, and profile editing.'}
          </p>
        </header>

        <div className="lp-body">
          {!studentsOnly && (
            <div
              className={`lp-seg ${isTeacher ? 'teacher' : ''}`}
              role="tablist"
              aria-label="Choose Student or Teacher login"
            >
              {[
                ['student', `🎓 Student (${students?.length || 0})`],
                ['teacher', `👩‍🏫 Teacher (${teachers.length})`],
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={role === key}
                  onClick={() => switchRole(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {selectedPerson ? (
              <>
                <div className="lp-step">
                  <span className="lp-num done">✓</span>
                  That’s you
                  <button type="button" className="lp-link" onClick={clearSelection}>
                    Not you? Change
                  </button>
                </div>
                <div className="lp-id" key={`${role}-${selectedPerson.id}`} aria-live="polite">
                  <div className="lp-id-top">
                    <span>JNV Varanasi</span>
                    <span>{isTeacher ? 'Faculty' : 'Student'}</span>
                  </div>
                  <div className="lp-id-main">
                    <div className="lp-photo">{avatar(selectedPerson)}</div>
                    <div className="lp-id-info">
                      <h3>{selectedPerson.name}</h3>
                      <dl>
                        {idFields.map(([label, value]) => (
                          <div key={label}>
                            <dt>{label}</dt>
                            <dd>{value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <label className="lp-step" htmlFor="student-search">
                  <span className="lp-num">1</span>
                  Find your name
                </label>
                <div className="lp-field">
                  <input
                    id="student-search"
                    type="text"
                    className="lp-input"
                    placeholder={
                      loading
                        ? 'Loading roster…'
                        : isTeacher
                          ? 'Type your name or subject…'
                          : 'Name, roll no. or house…'
                    }
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      setError('');
                    }}
                    autoComplete="off"
                  />
                  {search && (
                    <button
                      type="button"
                      className="lp-side"
                      onClick={clearSelection}
                      aria-label="Clear search"
                    >
                      ×
                    </button>
                  )}
                </div>

                {!isTeacher && availableHouses.length > 1 && (
                  <div className="lp-chips" role="group" aria-label="Filter by house">
                    {availableHouses.map((h) => (
                      <button
                        key={h}
                        type="button"
                        data-house={h.toLowerCase()}
                        aria-pressed={houseFilter === h}
                        className={`lp-chip ${houseFilter === h ? 'on' : ''}`}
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

                <p className="lp-count">
                  {loading
                    ? 'Fetching roster…'
                    : hasActiveFilter
                      ? `Showing ${matches.length} of ${activeRoster.length}`
                      : `All ${activeRoster.length} ${isTeacher ? 'mentors' : 'students'}, A to Z`}
                </p>

                <div className="lp-list">
                  {loading ? (
                    [0, 1, 2, 3].map((i) => <div key={i} className="lp-skel" />)
                  ) : matches.length === 0 ? (
                    <div className="lp-empty">
                      <p>No match found{search ? ` for “${search}”` : ''}.</p>
                      {hasActiveFilter && (
                        <button type="button" className="lp-link" onClick={handleClearSearch}>
                          Show all {activeRoster.length} names
                        </button>
                      )}
                    </div>
                  ) : (
                    matches.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        className="lp-row"
                        data-house={isTeacher ? undefined : clean(s.house).toLowerCase()}
                        onClick={() => {
                          setSelectedId(String(s.id));
                          setSearch(s.name);
                          setError('');
                        }}
                      >
                        <span className="lp-av">{avatar(s)}</span>
                        <span className="lp-meta">
                          <strong>{s.name}</strong>
                          <small>
                            {(isTeacher
                              ? [s.subject, s.designation]
                              : [s.section && `XII ${s.section}`, s.house, rollOf(s) && `Roll ${rollOf(s)}`]
                            )
                              .filter(Boolean)
                              .join(', ') || 'JNV Varanasi'}
                          </small>
                        </span>
                        <span className="lp-arrow" aria-hidden="true">›</span>
                      </button>
                    ))
                  )}
                </div>
              </>
            )}

            <div className="lp-tear" />

            <label className="lp-step" htmlFor="student-pass">
              <span className="lp-num">2</span>
              {isTeacher ? 'Teacher password' : 'Secret batch password'}
            </label>
            <div className="lp-field">
              <input
                ref={passRef}
                id="student-pass"
                type={showPass ? 'text' : 'password'}
                className="lp-input"
                placeholder="Your assigned password…"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="lp-side"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
              >
                {showPass ? 'Hide' : 'Show'}
              </button>
            </div>

            {error && (
              <p className="login-err" role="alert">
                {error}
              </p>
            )}

            <button type="submit" className="lp-submit" disabled={submitting || loading}>
              {submitting && <span className="lp-spin" />}
              {submitting
                ? 'Verifying…'
                : isTeacher
                  ? 'Open Mentor Dashboard'
                  : studentsOnly
                    ? 'Sign in & enter website'
                    : 'Unlock Batch Vault'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
