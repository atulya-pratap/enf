import React, { useState, useMemo, useEffect } from 'react';

const clean = (v) => (v === null || v === undefined ? '' : String(v).trim());

const getPhotoUrl = (p) => {
  const u = p?.image_url || p?.photo_url || p?.avatar_url || p?.photo || p?.image;
  return typeof u === 'string' && u.trim() !== '' ? u.trim() : null;
};

const formatTimeAgo = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

function ConfessionCard({ student, onOpenProfile }) {
  const [expanded, setExpanded] = useState(false);
  const title = clean(student.anything_else) || 'Yearbook Note';
  const brief = clean(student.anything_else_brief);
  const isLong = brief.length > 260;
  const shownText = isLong && !expanded ? `${brief.slice(0, 260).trim()}…` : brief;

  const metaLine = [
    student.house ? `${student.house} House` : '',
    student.section ? `XII ${student.section}` : '',
    student.roll_no ? `Roll ${String(student.roll_no).replace(/\.0$/, '')}` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <article className="paper confess-card">
      <div className="confess-top">
        <span className="confess-badge">
          {student.qt_emoji || '✨'} {student.house || student.section || 'Batch 2025–26'}
        </span>
      </div>

      <h4>{title}</h4>

      {brief && (
        <>
          <p className="confess-body">{shownText}</p>
          {isLong && (
            <button
              type="button"
              className="confess-more-btn"
              onClick={() => setExpanded((e) => !e)}
            >
              {expanded ? 'Show less ↑' : 'Read full confession ↓'}
            </button>
          )}
        </>
      )}

      <div className="confess-foot">
        <div className="confess-author">
          <span className="hand">— {student.name}</span>
          {metaLine && <small>{metaLine}</small>}
        </div>
        <button
          type="button"
          className="btn small confess-open-btn"
          onClick={() => onOpenProfile(student)}
        >
          Open Profile →
        </button>
      </div>
    </article>
  );
}

export default function ExclusiveVault({
  currentUser,
  students,
  activityLogs,
  initialTab = 'confessions',
  onOpenProfile,
  onUpdateProfile,
  onLogout,
  onBack,
}) {
  const [tab, setTab] = useState(initialTab);
  const [houseFilter, setHouseFilter] = useState('All');

  useEffect(() => {
    if (['confessions', 'wrapped', 'activity', 'edit'].includes(initialTab)) {
      setTab(initialTab);
    }
  }, [initialTab]);

  const [form, setForm] = useState({
    bio: clean(currentUser.bio),
    favourite_quote: clean(currentUser.favourite_quote),
    favourite_song: clean(currentUser.favourite_song),
    yt_link: clean(currentUser.yt_link),
    yt_time: clean(currentUser.yt_time),
    future_goal: clean(currentUser.future_goal),
    instagram: clean(currentUser.instagram),
    anything_else: clean(currentUser.anything_else),
    anything_else_brief: clean(currentUser.anything_else_brief),
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      bio: clean(currentUser.bio),
      favourite_quote: clean(currentUser.favourite_quote),
      favourite_song: clean(currentUser.favourite_song),
      yt_link: clean(currentUser.yt_link),
      yt_time: clean(currentUser.yt_time),
      future_goal: clean(currentUser.future_goal),
      instagram: clean(currentUser.instagram),
      anything_else: clean(currentUser.anything_else),
      anything_else_brief: clean(currentUser.anything_else_brief),
    });
  }, [currentUser]);

  const confessions = useMemo(() => {
    return students
      .filter((s) => {
        const title = clean(s.anything_else);
        const brief = clean(s.anything_else_brief);
        if (!title && !brief) return false;
        if (title.toLowerCase() === 'no' && brief.toLowerCase().includes("didn't explain")) return false;
        if (houseFilter !== 'All' && clean(s.house) !== houseFilter) return false;
        return true;
      })
      .sort((a, b) => clean(b.anything_else_brief).length - clean(a.anything_else_brief).length);
  }, [students, houseFilter]);

  const stats = useMemo(() => {
    const total = students.length;
    const maths = students.filter((s) => clean(s.section).toLowerCase() === 'maths').length;
    const bio = students.filter((s) => clean(s.section).toLowerCase() === 'bio').length;

    const houseCounts = ['Aravali', 'Nilgiri', 'Shivalik', 'Udaygiri'].map((h) => ({
      name: h,
      count: students.filter((s) => clean(s.house) === h).length,
    }));

    const goals = students.map((s) => clean(s.future_goal)).filter(Boolean);
    const doctors = goals.filter((g) => /doctor|dermatologist|neurosurgeon|medical/i.test(g)).length;
    const engineers = goals.filter((g) => /engineer|iit|software/i.test(g)).length;

    const maggieMentions = students.filter((s) =>
      `${clean(s.favourite_jnv_memory)} ${clean(s.navodaya_means)}`.toLowerCase().includes('magg')
    ).length;

    return { total, maths, bio, houseCounts, doctors, engineers, maggieMentions };
  }, [students]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onUpdateProfile(form);
    } finally {
      setSaving(false);
    }
  };

  const pfp = getPhotoUrl(currentUser);

  return (
    <main className="wrap page vault-page">
      <div className="vault-top-row">
        <a href="#top" className="btn small" onClick={(e) => { e.preventDefault(); onBack(); }}>
          ← Back
        </a>
        <button type="button" className="btn small" onClick={onLogout}>
          Log out
        </button>
      </div>

      <section className="vault-hero">
        <div className="vault-pass">
          <div className="vault-pass-top">
            <div className="vault-av">
              {pfp ? (
                <img src={pfp} alt={currentUser.name} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              ) : (
                <span>{currentUser.name.charAt(0)}</span>
              )}
            </div>
            <div className="vault-id">
              <span className="chip gold-chip">
                {currentUser.qt_emoji || '✨'} Verified · ID #{currentUser.id}
              </span>
              <h2>Welcome, {currentUser.name.split(' ')[0]}!</h2>
              <p>
                {[
                  currentUser.class ? `Class ${currentUser.class}` : '',
                  currentUser.section || '',
                  currentUser.house ? `${currentUser.house} House` : '',
                  currentUser.roll_no ? `Roll ${String(currentUser.roll_no).replace(/\.0$/, '')}` : '',
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn solid small vault-profile-cta"
            onClick={() => onOpenProfile(currentUser)}
          >
            My Cosmic Page ↗
          </button>
        </div>
      </section>

      <div className="vault-tabs" role="tablist" aria-label="Exclusive content sections">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'confessions'}
          className={`vtab ${tab === 'confessions' ? 'on' : ''}`}
          onClick={() => setTab('confessions')}
        >
          🤫 Confessions ({confessions.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'wrapped'}
          className={`vtab ${tab === 'wrapped' ? 'on' : ''}`}
          onClick={() => setTab('wrapped')}
        >
          📊 Wrapped
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'activity'}
          className={`vtab ${tab === 'activity' ? 'on' : ''}`}
          onClick={() => setTab('activity')}
        >
          ⚡ Live Feed ({activityLogs.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'edit'}
          className={`vtab ${tab === 'edit' ? 'on' : ''}`}
          onClick={() => setTab('edit')}
        >
          ✍️ Edit Card
        </button>
      </div>

      {tab === 'confessions' && (
        <section className="vault-sec">
          <div className="vault-sec-head">
            <div>
              <h3>Secret Confessions &amp; Nicknames</h3>
              <p className="sub">Unlocked only for logged-in classmates of JNV Varanasi.</p>
            </div>
            <div className="house-pills" role="group" aria-label="Filter by house">
              {['All', 'Aravali', 'Nilgiri', 'Shivalik', 'Udaygiri'].map((h) => (
                <button
                  key={h}
                  type="button"
                  className={`hpill ${houseFilter === h ? 'on' : ''}`}
                  onClick={() => setHouseFilter(h)}
                >
                  {h}
                </button>
              ))}
            </div>
          </div>

          {confessions.length === 0 ? (
            <div className="paper confess-card">
              <p>No confessions posted for {houseFilter} House yet.</p>
            </div>
          ) : (
            <div className="confess-grid">
              {confessions.map((s) => (
                <ConfessionCard key={s.id} student={s} onOpenProfile={onOpenProfile} />
              ))}
            </div>
          )}
        </section>
      )}

      {tab === 'wrapped' && (
        <section className="vault-sec">
          <h3>Batch of 2025–26 · By the Numbers</h3>
          <p className="sub">Live breakdown computed from all {stats.total} student records.</p>

          <div className="stat-grid">
            <div className="stat-box">
              <strong>{stats.total}</strong>
              <span>Total Classmates</span>
            </div>
            <div className="stat-box">
              <strong>{stats.maths} / {stats.bio}</strong>
              <span>Maths vs. Bio</span>
            </div>
            <div className="stat-box">
              <strong>{stats.engineers} / {stats.doctors}</strong>
              <span>Engineers / Doctors</span>
            </div>
            <div className="stat-box">
              <strong>{stats.maggieMentions}×</strong>
              <span>Maggi Mentions 🍜</span>
            </div>
          </div>

          <div className="house-breakdown">
            <h4>House Roster</h4>
            {stats.houseCounts.map((h) => {
              const pct = stats.total ? Math.round((h.count / stats.total) * 100) : 0;
              return (
                <div className="hbar-row" key={h.name}>
                  <div className="hbar-lbl">
                    <strong>{h.name} House</strong>
                    <span>{h.count} students</span>
                  </div>
                  <div className="hbar-track">
                    <div className="hbar-fill" style={{ width: `${Math.max(8, pct * 2.5)}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {tab === 'activity' && (
        <section className="vault-sec">
          <h3>Live Yearbook Updates</h3>
          <p className="sub">Recent changes recorded in the batch chronicle.</p>

          {activityLogs.length === 0 ? (
            <div className="paper confess-card">
              <p>No activity logs synced yet.</p>
            </div>
          ) : (
            <div className="log-list">
              {activityLogs.map((log, i) => {
                const fields = log.changed_fields ? Object.keys(log.changed_fields) : [];
                const matched = students.find(
                  (s) => clean(s.name).toLowerCase() === clean(log.student_name).toLowerCase()
                );
                return (
                  <div className="log-item" key={log.id || i}>
                    <div className="log-main">
                      <strong>{log.student_name}</strong>
                      <small>
                        {[log.house, log.roll_no ? `Roll ${log.roll_no}` : '', formatTimeAgo(log.updated_at)]
                          .filter(Boolean)
                          .join(' · ')}
                      </small>
                      {fields.length > 0 && (
                        <div className="log-tags">
                          {fields.slice(0, 5).map((f) => (
                            <span key={f} className="chip">
                              {f.replace(/_/g, ' ')}
                            </span>
                          ))}
                          {fields.length > 5 && <span className="chip">+{fields.length - 5} more</span>}
                        </div>
                      )}
                    </div>
                    {matched && (
                      <button
                        type="button"
                        className="btn small"
                        onClick={() => onOpenProfile(matched)}
                      >
                        View
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {tab === 'edit' && (
        <section className="vault-sec">
          <h3>Update Your Yearbook Card</h3>
          <p className="sub">Changes appear immediately on your cosmic profile page.</p>

          <form className="edit-form" onSubmit={handleSave}>
            <div className="field">
              <label>Bio</label>
              <textarea
                rows={3}
                className="edit-input"
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Write a short bio about yourself…"
              />
            </div>

            <div className="edit-row">
              <div className="field">
                <label>Favourite Quote</label>
                <input
                  type="text"
                  className="edit-input"
                  value={form.favourite_quote}
                  onChange={(e) => setForm({ ...form, favourite_quote: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Favourite Song</label>
                <input
                  type="text"
                  className="edit-input"
                  value={form.favourite_song}
                  onChange={(e) => setForm({ ...form, favourite_song: e.target.value })}
                />
              </div>
            </div>

            <div className="edit-row">
              <div className="field">
                <label>YouTube Link (yt_link)</label>
                <input
                  type="url"
                  className="edit-input"
                  placeholder="https://youtu.be/..."
                  value={form.yt_link}
                  onChange={(e) => setForm({ ...form, yt_link: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Start Timestamp (yt_time)</label>
                <input
                  type="text"
                  className="edit-input"
                  placeholder="e.g. 1:33"
                  value={form.yt_time}
                  onChange={(e) => setForm({ ...form, yt_time: e.target.value })}
                />
              </div>
            </div>

            <div className="edit-row">
              <div className="field">
                <label>Future Goal</label>
                <input
                  type="text"
                  className="edit-input"
                  value={form.future_goal}
                  onChange={(e) => setForm({ ...form, future_goal: e.target.value })}
                />
              </div>
              <div className="field">
                <label>Instagram Handle</label>
                <input
                  type="text"
                  className="edit-input"
                  value={form.instagram}
                  onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                />
              </div>
            </div>

            <div className="field">
              <label>Secret Confession / Nickname Title</label>
              <input
                type="text"
                className="edit-input"
                value={form.anything_else}
                onChange={(e) => setForm({ ...form, anything_else: e.target.value })}
              />
            </div>

            <div className="field">
              <label>Confession Story (Members-Only Vault)</label>
              <textarea
                rows={3}
                className="edit-input"
                value={form.anything_else_brief}
                onChange={(e) => setForm({ ...form, anything_else_brief: e.target.value })}
              />
            </div>

            <button type="submit" className="btn solid" disabled={saving}>
              {saving ? 'Saving…' : 'Save Changes ✨'}
            </button>
          </form>
        </section>
      )}
    </main>
  );
}
