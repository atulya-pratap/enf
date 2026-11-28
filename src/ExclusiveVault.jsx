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

export default function ExclusiveVault({
  currentUser,
  students,
  activityLogs,
  onOpenProfile,
  onUpdateProfile,
  onLogout,
  onBack,
}) {
  const [tab, setTab] = useState('confessions');
  const [houseFilter, setHouseFilter] = useState('All');

  // Self-service profile editor state
  const [form, setForm] = useState({
    bio: clean(currentUser.bio),
    favourite_quote: clean(currentUser.favourite_quote),
    favourite_song: clean(currentUser.favourite_song),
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
      future_goal: clean(currentUser.future_goal),
      instagram: clean(currentUser.instagram),
      anything_else: clean(currentUser.anything_else),
      anything_else_brief: clean(currentUser.anything_else_brief),
    });
  }, [currentUser]);

  // 1. Secret Confessions & Nicknames (anything_else / anything_else_brief)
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

  // 2. Batch Wrapped Analytics
  const stats = useMemo(() => {
    const total = students.length;
    const maths = students.filter((s) => clean(s.section).toLowerCase() === 'maths').length;
    const bio = students.filter((s) => clean(s.section).toLowerCase() === 'bio').length;
    const filled = students.filter((s) => clean(s.bio) || clean(s.navodaya_means) || clean(s.favourite_quote)).length;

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

    return { total, maths, bio, filled, houseCounts, doctors, engineers, maggieMentions };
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
          ← Back to magazine
        </a>
        <button type="button" className="btn small" onClick={onLogout}>
          Log out
        </button>
      </div>

      {/* Member Pass Header */}
      <section className="vault-hero">
        <div className="vault-pass">
          <div className="vault-av">
            {pfp ? (
              <img src={pfp} alt={currentUser.name} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
            ) : (
              <span>{currentUser['pfp emoji'] || currentUser.name.charAt(0)}</span>
            )}
          </div>
          <div className="vault-id">
            <span className="chip gold-chip">
              {currentUser.qt_emoji || '✨'} Verified Batchmate · ID #{currentUser.id}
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
          <button
            type="button"
            className="btn solid small"
            onClick={() => onOpenProfile(currentUser)}
          >
            My Cosmic Page ↗
          </button>
        </div>
      </section>

      {/* Vault Tabs */}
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
          📊 Batch Wrapped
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
          ✍️ Edit My Card
        </button>
      </div>

      {/* TAB 1: Secret Confessions & Nicknames */}
      {tab === 'confessions' && (
        <section className="vault-sec">
          <div className="vault-sec-head">
            <div>
              <h3>Secret Confessions &amp; Nicknames</h3>
              <p className="sub">Unlocked only for logged-in classmates of JNV Varanasi.</p>
            </div>
            <div className="house-pills">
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

          <div className="confess-grid">
            {confessions.map((s) => (
              <article className="paper confess-card" key={s.id}>
                <span className="tab">
                  {s.qt_emoji || '✨'} {s.house || s.section}
                </span>
                <h4>{clean(s.anything_else) || 'Yearbook Note'}</h4>
                {clean(s.anything_else_brief) && <p>{clean(s.anything_else_brief)}</p>}
                <div className="confess-foot">
                  <span className="hand">— {s.name}</span>
                  <button
                    type="button"
                    className="btn small"
                    onClick={() => onOpenProfile(s)}
                  >
                    Open Profile →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* TAB 2: Batch Wrapped 2025-26 */}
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
              <span>Future Engineers / Doctors</span>
            </div>
            <div className="stat-box">
              <strong>{stats.maggieMentions}×</strong>
              <span>Late-Night Maggi Mentions 🍜</span>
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

      {/* TAB 3: Live Activity Logs */}
      {tab === 'activity' && (
        <section className="vault-sec">
          <h3>Live Yearbook Updates</h3>
          <p className="sub">Recent changes recorded in the batch chronicle.</p>

          {activityLogs.length === 0 ? (
            <div className="paper">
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

      {/* TAB 4: Edit My Own Yearbook Entry */}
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
