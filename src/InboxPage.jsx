import React, { useMemo, useState } from 'react';
import './InboxPage.css';

const clean = (v) => (v === null || v === undefined ? '' : String(v).trim());

const getPhotoUrl = (p) => {
  const u = p?.image_url || p?.photo_url || p?.avatar_url || p?.photo || p?.image;
  return typeof u === 'string' && u.trim() !== '' ? u.trim() : null;
};

const getHouseClass = (house) => {
  const h = clean(house).toLowerCase();
  if (h.includes('aravali')) return 'house-aravali';
  if (h.includes('nilgiri')) return 'house-nilgiri';
  if (h.includes('shivalik')) return 'house-shivalik';
  if (h.includes('udaygiri')) return 'house-udaygiri';
  return '';
};

const formatDateTime = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getNextBirthdayInfo = (birthdayStr) => {
  const raw = clean(birthdayStr);
  if (!raw) return null;
  const parts = raw.split('-');
  if (parts.length < 3) return null;
  const month = Number(parts[1]);
  const day = Number(parts[2].slice(0, 2));
  if (!month || !day) return null;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let next = new Date(now.getFullYear(), month - 1, day);
  if (next < today) {
    next = new Date(now.getFullYear() + 1, month - 1, day);
  }
  const daysUntil = Math.round((next - today) / (1000 * 60 * 60 * 24));
  const label = next.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  return { daysUntil, label };
};

export default function InboxPage({
  currentUser,
  isAdmin = false,
  students = [],
  teachers = [],
  directMessages = [],
  announcements = [],
  likes = [],
  vibes = [],
  notes = [],
  nicknames = [],
  seenIds = [],
  onMarkSeen,
  onMarkMessageRead,
  onMarkAllRead,
  onSendMessage,
  onDeleteMessage,
  onCreateAnnouncement,
  onOpenProfile,
  onOpenTeacherProfile,
  onOpenWriteStudio,
  onOpenExclusive,
  onLogout,
  onBack,
}) {
  const [tab, setTab] = useState('all');
  const [showSent, setShowSent] = useState(false);
  const [showAllBirthdays, setShowAllBirthdays] = useState(false);
  const [replyTargetId, setReplyTargetId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [sendingReply, setSendingReply] = useState(false);
  const [replyFeedback, setReplyFeedback] = useState(null);
  const [brokenAvatars, setBrokenAvatars] = useState({});

  const [annForm, setAnnForm] = useState({ title: '', body: '', pinned: false });
  const [postingAnn, setPostingAnn] = useState(false);

  const seenSet = useMemo(() => new Set(seenIds), [seenIds]);
  const myId = String(currentUser.id);

  // Lookup any student or teacher by unified ID ("12" or "teacher-4")
  const personById = useMemo(() => {
    const map = new Map();
    students.forEach((s) => map.set(String(s.id), { ...s, _isTeacher: false }));
    teachers.forEach((t) =>
      map.set(`teacher-${t.id}`, { ...t, id: `teacher-${t.id}`, rawId: t.id, _isTeacher: true })
    );
    return map;
  }, [students, teachers]);

  const openPerson = (person) => {
    if (!person) return;
    if (person._isTeacher || person.isTeacher) {
      onOpenTeacherProfile?.({ ...person, id: person.rawId ?? person.id });
    } else {
      onOpenProfile?.(person);
    }
  };

  // 1. Received & sent direct messages
  const receivedMessages = useMemo(
    () =>
      directMessages
        .filter((m) => String(m.recipient_id) === myId)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
    [directMessages, myId]
  );

  const sentMessages = useMemo(
    () =>
      directMessages
        .filter((m) => String(m.sender_id) === myId)
        .sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
    [directMessages, myId]
  );

  // 2. Upcoming birthdays of profiles the user has liked
  const birthdayAlerts = useMemo(() => {
    const likedTargetIds = new Set(
      likes
        .filter((l) => String(l.liker_student_id) === myId)
        .map((l) => String(l.target_student_id))
    );

    const list = [];
    likedTargetIds.forEach((targetId) => {
      if (targetId === myId) return;
      const person = personById.get(targetId);
      if (!person) return;
      const bday = getNextBirthdayInfo(person.birthday);
      if (!bday) return;
      list.push({
        notifId: `bday-${targetId}-${bday.label}`,
        person,
        targetId,
        daysUntil: bday.daysUntil,
        dateLabel: bday.label,
      });
    });

    return list.sort((a, b) => a.daysUntil - b.daysUntil);
  }, [likes, myId, personById]);

  const upcomingBirthdayAlerts = useMemo(
    () => birthdayAlerts.filter((b) => b.daysUntil <= 30),
    [birthdayAlerts]
  );

  const visibleBirthdays = showAllBirthdays ? birthdayAlerts : upcomingBirthdayAlerts;
  const hiddenBirthdaysCount = birthdayAlerts.length - upcomingBirthdayAlerts.length;

  // 3. Activity notifications (likes, notes, anonymous nicknames/titles, vibes)
  const activityNotifs = useMemo(() => {
    const items = [];

    // Likes on my profile
    likes
      .filter((l) => String(l.target_student_id) === myId && String(l.liker_student_id) !== myId)
      .forEach((l) => {
        const actor = personById.get(String(l.liker_student_id));
        items.push({
          notifId: `like-${l.id}`,
          kind: 'like',
          emoji: '💙',
          actor,
          actorName: actor?.name || 'Someone in the batch',
          text: 'liked your profile',
          created_at: l.created_at,
        });
      });

    // Public notes / tarifs posted on my profile
    notes
      .filter((n) => String(n.target_student_id) === myId && String(n.authorId) !== myId)
      .forEach((n) => {
        const actor = personById.get(String(n.authorId));
        items.push({
          notifId: `note-${n.id}`,
          kind: 'note',
          emoji: '✍️',
          actor,
          actorName: actor?.name || n.author || 'A classmate',
          text: 'posted on your wall',
          snippet: n.text,
          created_at: n.created_at,
        });
      });

    // Anonymous nicknames/titles received (preserve anonymity!)
    nicknames
      .filter((nk) => String(nk.target_student_id) === myId)
      .forEach((nk) => {
        items.push({
          notifId: `nick-${nk.id}`,
          kind: 'nickname',
          emoji: '🏷️',
          actor: null,
          actorName: 'Anonymous Navodayan',
          text: `gave you a ${currentUser.isTeacher ? 'title' : 'nickname'}: "${nk.nickname}"`,
          snippet: clean(nk.reason) || null,
          created_at: nk.created_at,
        });
      });

    items.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));

    // Vibe summary notification if any vibes received
    const myVibesCount = vibes.filter((v) => String(v.target_student_id) === myId).length;
    if (myVibesCount > 0) {
      items.push({
        notifId: `vibes-total-${myVibesCount}`,
        kind: 'vibes',
        emoji: '✨',
        actor: null,
        actorName: 'Cosmic Reactions',
        text: `You have received ${myVibesCount} vibe${myVibesCount === 1 ? '' : 's'} on your profile`,
        created_at: null,
      });
    }

    return items;
  }, [likes, notes, nicknames, vibes, myId, personById, currentUser.isTeacher]);

  // Sorted announcements (pinned first, then newest)
  const sortedAnnouncements = useMemo(
    () =>
      [...announcements].sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return new Date(b.created_at) - new Date(a.created_at);
      }),
    [announcements]
  );

  // Unread counts per category
  const unreadMessagesCount = receivedMessages.filter((m) => !m.is_read).length;
  const unreadActivityCount = activityNotifs.filter((n) => !seenSet.has(n.notifId)).length;
  const unreadBdayCount = birthdayAlerts.filter(
    (b) => b.daysUntil <= 30 && !seenSet.has(b.notifId)
  ).length;
  const unreadAnnCount = sortedAnnouncements.filter(
    (a) => !seenSet.has(`ann-${a.id}`)
  ).length;
  const totalUnread =
    unreadMessagesCount + unreadActivityCount + unreadBdayCount + unreadAnnCount;

  const allSeenIds = useMemo(
    () => [
      ...activityNotifs.map((n) => n.notifId),
      ...birthdayAlerts.map((b) => b.notifId),
      ...sortedAnnouncements.map((a) => `ann-${a.id}`),
    ],
    [activityNotifs, birthdayAlerts, sortedAnnouncements]
  );

  const handleSendReply = async (recipientId) => {
    const trimmed = replyText.trim();
    if (!trimmed || sendingReply) return;
    setSendingReply(true);
    setReplyFeedback(null);
    try {
      await onSendMessage?.(recipientId, trimmed);
      setReplyText('');
      setReplyTargetId(null);
      setReplyFeedback('Message delivered to their Inbox! 📩');
    } catch (err) {
      setReplyFeedback(err?.message || 'Could not send message.');
    } finally {
      setSendingReply(false);
    }
  };

  const handlePostAnnouncement = async (e) => {
    e.preventDefault();
    if (!annForm.title.trim() || !annForm.body.trim() || postingAnn) return;
    setPostingAnn(true);
    try {
      await onCreateAnnouncement?.({
        title: annForm.title.trim(),
        body: annForm.body.trim(),
        pinned: annForm.pinned,
      });
      setAnnForm({ title: '', body: '', pinned: false });
    } catch {
    } finally {
      setPostingAnn(false);
    }
  };

  const renderAvatar = (person, fallbackEmoji = '🎓') => {
    if (!person) {
      return <span className="inb-av">{fallbackEmoji}</span>;
    }
    const key = String(person.id);
    const pfp = !brokenAvatars[key] ? getPhotoUrl(person) : null;
    return (
      <span className="inb-av">
        {pfp ? (
          <img
            src={pfp}
            alt=""
            loading="lazy"
            onError={() => setBrokenAvatars((prev) => ({ ...prev, [key]: true }))}
          />
        ) : (
          <span>{person['pfp emoji'] || person.name?.charAt(0) || fallbackEmoji}</span>
        )}
      </span>
    );
  };

  return (
    <main className="wrap page inbox-page">
      <div className="vault-top-row">
        <a
          href="#top"
          className="btn small"
          onClick={(e) => {
            e.preventDefault();
            onBack();
          }}
        >
          ← Back
        </a>

        <div className="mode-switch-pills" role="navigation" aria-label="Switch workspace">
          <button type="button" className="ms-pill" onClick={() => onOpenWriteStudio?.()}>
            ✍️ Write &amp; Edit
          </button>
          <button type="button" className="ms-pill" onClick={() => onOpenExclusive?.()}>
            ✨ Exclusive
          </button>
          <span className="ms-pill on" aria-current="page">
            📩 Inbox
          </span>
        </div>

        <button type="button" className="btn small" onClick={onLogout}>
          Log out
        </button>
      </div>

      <section className="inb-hero">
        <div className="inb-hero-top">
          <div>
            <span className="inb-kicker">📩 Personal Notification Center</span>
            <h2>Your Inbox</h2>
            <p className="sub">
              Private messages, profile likes, wall notes, upcoming birthdays &amp; batch announcements.
            </p>
          </div>
          {totalUnread > 0 && (
            <button
              type="button"
              className="btn small"
              onClick={() => onMarkAllRead?.(allSeenIds)}
            >
              Mark all read ({totalUnread})
            </button>
          )}
        </div>

        {replyFeedback && (
          <p className="inb-toast-inline" role="status">
            {replyFeedback}
          </p>
        )}

        <div className="inb-tabs" role="tablist" aria-label="Inbox filters">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'all'}
            className={`hpill inb-tab ${tab === 'all' ? 'on' : ''}`}
            onClick={() => setTab('all')}
          >
            <span>All</span>
            <b>{totalUnread > 0 ? `${totalUnread} new` : '0'}</b>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'messages'}
            className={`hpill inb-tab ${tab === 'messages' ? 'on' : ''}`}
            onClick={() => setTab('messages')}
          >
            <span>💬 Messages</span>
            <b>{receivedMessages.length}</b>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'activity'}
            className={`hpill inb-tab ${tab === 'activity' ? 'on' : ''}`}
            onClick={() => setTab('activity')}
          >
            <span>🔔 Activity</span>
            <b>{activityNotifs.length}</b>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'birthdays'}
            className={`hpill inb-tab ${tab === 'birthdays' ? 'on' : ''}`}
            onClick={() => setTab('birthdays')}
          >
            <span>🎂 Birthdays</span>
            <b>{upcomingBirthdayAlerts.length}</b>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'announcements'}
            className={`hpill inb-tab ${tab === 'announcements' ? 'on' : ''}`}
            onClick={() => setTab('announcements')}
          >
            <span>📢 Announcements</span>
            <b>{sortedAnnouncements.length}</b>
          </button>
        </div>
      </section>

      {/* ANNOUNCEMENTS */}
      {(tab === 'all' || tab === 'announcements') && (
        <section className="inb-sec">
          <div className="inb-sec-head">
            <h3>📢 Batch Announcements</h3>
          </div>

          {isAdmin && tab === 'announcements' && (
            <form className="inb-ann-form" onSubmit={handlePostAnnouncement}>
              <strong>Broadcast New Announcement (Admin)</strong>
              <input
                type="text"
                maxLength={160}
                required
                className="inb-input"
                placeholder="Announcement headline…"
                value={annForm.title}
                onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
              />
              <textarea
                rows={3}
                maxLength={2000}
                required
                className="inb-input"
                placeholder="Write the message for the whole batch…"
                value={annForm.body}
                onChange={(e) => setAnnForm({ ...annForm, body: e.target.value })}
              />
              <div className="inb-ann-actions">
                <label className="inb-pin-check">
                  <input
                    type="checkbox"
                    checked={annForm.pinned}
                    onChange={(e) => setAnnForm({ ...annForm, pinned: e.target.checked })}
                  />
                  Pin to top
                </label>
                <button type="submit" className="btn solid small" disabled={postingAnn}>
                  {postingAnn ? 'Broadcasting…' : 'Send Announcement 📢'}
                </button>
              </div>
            </form>
          )}

          {sortedAnnouncements.length === 0 ? (
            <div className="inb-empty-card">No announcements yet.</div>
          ) : (
            <div className="inb-list">
              {sortedAnnouncements.map((ann) => {
                const seenKey = `ann-${ann.id}`;
                const unread = !seenSet.has(seenKey);
                return (
                  <article
                    key={ann.id}
                    className={`inb-card ${unread ? 'unread' : ''} ${ann.pinned ? 'pinned' : ''}`}
                    onClick={() => unread && onMarkSeen?.([seenKey])}
                  >
                    <div className="inb-card-top">
                      <span className="inb-type-pill ann">
                        {ann.pinned ? '📌 Pinned Announcement' : '📢 Announcement'}
                      </span>
                      <div className="inb-meta-right">
                        {unread && <span className="inb-unread-dot">New</span>}
                        <small>{formatDateTime(ann.created_at)}</small>
                      </div>
                    </div>
                    <h4>{ann.title}</h4>
                    <p className="inb-body">{ann.body}</p>
                    {ann.author_name && <small className="inb-by">— {ann.author_name}</small>}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* DIRECT MESSAGES */}
      {(tab === 'all' || tab === 'messages') && (
        <section className="inb-sec">
          <div className="inb-sec-head">
            <h3>💬 Direct Messages</h3>
            {sentMessages.length > 0 && tab === 'messages' && (
              <button
                type="button"
                className="btn small"
                onClick={() => setShowSent((v) => !v)}
              >
                {showSent ? 'Hide Sent' : `Sent (${sentMessages.length})`}
              </button>
            )}
          </div>

          {receivedMessages.length === 0 ? (
            <div className="inb-empty-card">
              No messages yet. Visit any classmate’s or teacher’s profile and tap{' '}
              <strong>Message him/her</strong> to start a conversation!
            </div>
          ) : (
            <div className="inb-list">
              {receivedMessages.map((msg) => {
                const sender = personById.get(String(msg.sender_id));
                const isReplying = replyTargetId === `dm-${msg.id}`;
                return (
                  <article
                    key={msg.id}
                    className={`inb-card ${!msg.is_read ? 'unread' : ''}`}
                  >
                    <div className="inb-card-head">
                      <button
                        type="button"
                        className="inb-actor-btn"
                        onClick={() => openPerson(sender)}
                      >
                        {renderAvatar(sender, '💬')}
                        <span>
                          <strong>{sender?.name || `Navodayan #${msg.sender_id}`}</strong>
                          <small>sent you a private message</small>
                        </span>
                      </button>
                      <div className="inb-meta-right">
                        {sender?.house && (
                          <span className={`ud-pill ${getHouseClass(sender.house)}`}>
                            {sender.house}
                          </span>
                        )}
                        {!msg.is_read && <span className="inb-unread-dot">Unread</span>}
                        <small>{formatDateTime(msg.created_at)}</small>
                      </div>
                    </div>

                    <p className="inb-body">{msg.message}</p>

                    <div className="inb-card-actions">
                      {sender && (
                        <button
                          type="button"
                          className="btn small"
                          onClick={() => {
                            setReplyTargetId(isReplying ? null : `dm-${msg.id}`);
                            setReplyText('');
                            if (!msg.is_read) onMarkMessageRead?.(msg.id);
                          }}
                        >
                          {isReplying ? 'Cancel' : 'Reply 💬'}
                        </button>
                      )}
                      {!msg.is_read && (
                        <button
                          type="button"
                          className="inb-txt-btn"
                          onClick={() => onMarkMessageRead?.(msg.id)}
                        >
                          Mark read
                        </button>
                      )}
                      <button
                        type="button"
                        className="inb-txt-btn danger"
                        onClick={() => onDeleteMessage?.(msg.id)}
                      >
                        Delete
                      </button>
                    </div>

                    {isReplying && sender && (
                      <div className="inb-reply-box">
                        <textarea
                          rows={2}
                          maxLength={1000}
                          className="inb-input"
                          placeholder={`Reply to ${sender.name}…`}
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                        />
                        <button
                          type="button"
                          className="btn solid small"
                          disabled={sendingReply || !replyText.trim()}
                          onClick={() => handleSendReply(sender.id)}
                        >
                          {sendingReply ? 'Sending…' : 'Send Reply 📩'}
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {showSent && sentMessages.length > 0 && (
            <div className="inb-sent-wrap">
              <h4>Sent Messages ({sentMessages.length})</h4>
              <div className="inb-list">
                {sentMessages.map((msg) => {
                  const recipient = personById.get(String(msg.recipient_id));
                  return (
                    <article className="inb-card sent" key={`sent-${msg.id}`}>
                      <div className="inb-card-head">
                        <button
                          type="button"
                          className="inb-actor-btn"
                          onClick={() => openPerson(recipient)}
                        >
                          {renderAvatar(recipient, '📩')}
                          <span>
                            <strong>To {recipient?.name || `ID #${msg.recipient_id}`}</strong>
                            <small>{msg.is_read ? 'Read ✓' : 'Delivered'}</small>
                          </span>
                        </button>
                        <small>{formatDateTime(msg.created_at)}</small>
                      </div>
                      <p className="inb-body">{msg.message}</p>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}

      {/* UPCOMING BIRTHDAYS OF LIKED PROFILES */}
      {(tab === 'all' || tab === 'birthdays') && (
        <section className="inb-sec">
          <div className="inb-sec-head">
            <h3>
              {showAllBirthdays
                ? '🎂 All Birthdays (Liked Profiles)'
                : '🎂 Upcoming Birthdays (Next 30 Days)'}
            </h3>
            {hiddenBirthdaysCount > 0 && (
              <button
                type="button"
                className="inb-link-btn"
                onClick={() => setShowAllBirthdays((v) => !v)}
              >
                {showAllBirthdays
                  ? 'Show next 30 days only'
                  : `View all (${birthdayAlerts.length})`}
              </button>
            )}
          </div>

          {birthdayAlerts.length === 0 ? (
            <div className="inb-empty-card">
              No birthdays found among the profiles you’ve liked yet. Like your friends’ profiles and
              remind them to add their birthday in <strong>Write &amp; Edit</strong>!
            </div>
          ) : visibleBirthdays.length === 0 ? (
            <div className="inb-empty-card">
              No birthdays from liked profiles within the next 30 days.{' '}
              <button
                type="button"
                className="inb-link-btn"
                onClick={() => setShowAllBirthdays(true)}
              >
                View all ({birthdayAlerts.length})
              </button>
            </div>
          ) : (
            <div className="inb-list">
              {visibleBirthdays.map((b) => {
                const unread = b.daysUntil <= 30 && !seenSet.has(b.notifId);
                const isReplying = replyTargetId === b.notifId;
                const badgeText =
                  b.daysUntil === 0
                    ? '🎉 Today!'
                    : b.daysUntil === 1
                      ? '🎈 Tomorrow!'
                      : `In ${b.daysUntil} days · ${b.dateLabel}`;
                return (
                  <article
                    key={b.notifId}
                    className={`inb-card ${unread ? 'unread' : ''}`}
                    onClick={() => unread && onMarkSeen?.([b.notifId])}
                  >
                    <div className="inb-card-head">
                      <button
                        type="button"
                        className="inb-actor-btn"
                        onClick={() => openPerson(b.person)}
                      >
                        {renderAvatar(b.person, '🎂')}
                        <span>
                          <strong>{b.person.name}’s Birthday</strong>
                          <small>{badgeText}</small>
                        </span>
                      </button>
                      <div className="inb-meta-right">
                        <span className={`inb-bday-pill ${b.daysUntil <= 7 ? 'soon' : ''}`}>
                          🎂 {b.dateLabel}
                        </span>
                      </div>
                    </div>

                    <div className="inb-card-actions">
                      <button
                        type="button"
                        className="btn small"
                        onClick={() => {
                          setReplyTargetId(isReplying ? null : b.notifId);
                          setReplyText(
                            b.daysUntil === 0
                              ? `Happy Birthday ${b.person.name.split(' ')[0]}! 🎂✨`
                              : `Advance Happy Birthday ${b.person.name.split(' ')[0]}! 🎉`
                          );
                        }}
                      >
                        {isReplying ? 'Cancel' : 'Send Birthday Wish 💬'}
                      </button>
                      <button
                        type="button"
                        className="inb-txt-btn"
                        onClick={() => openPerson(b.person)}
                      >
                        Open Profile ↗
                      </button>
                    </div>

                    {isReplying && (
                      <div className="inb-reply-box">
                        <textarea
                          rows={2}
                          maxLength={1000}
                          className="inb-input"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                        />
                        <button
                          type="button"
                          className="btn solid small"
                          disabled={sendingReply || !replyText.trim()}
                          onClick={() => handleSendReply(b.targetId)}
                        >
                          {sendingReply ? 'Sending…' : 'Send Wish 🎂'}
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* ACTIVITY NOTIFICATIONS */}
      {(tab === 'all' || tab === 'activity') && (
        <section className="inb-sec">
          <div className="inb-sec-head">
            <h3>🔔 Profile Activity</h3>
          </div>

          {activityNotifs.length === 0 ? (
            <div className="inb-empty-card">
              {currentUser.isTeacher
                ? 'No profile activity yet. Likes, notes, and vibes will show up here!'
                : 'No profile activity yet. Likes, classmate notes, nicknames, and vibes will show up here!'}
            </div>
          ) : (
            <div className="inb-list">
              {activityNotifs.map((act) => {
                const unread = !seenSet.has(act.notifId);
                return (
                  <article
                    key={act.notifId}
                    className={`inb-card ${unread ? 'unread' : ''}`}
                    onClick={() => unread && onMarkSeen?.([act.notifId])}
                  >
                    <div className="inb-card-head">
                      {act.actor ? (
                        <button
                          type="button"
                          className="inb-actor-btn"
                          onClick={() => openPerson(act.actor)}
                        >
                          {renderAvatar(act.actor, act.emoji)}
                          <span>
                            <strong>
                              {act.emoji} {act.actorName}
                            </strong>{' '}
                            <span>{act.text}</span>
                          </span>
                        </button>
                      ) : (
                        <div className="inb-actor-btn static">
                          <span className="inb-av">{act.emoji}</span>
                          <span>
                            <strong>{act.actorName}</strong> · <span>{act.text}</span>
                          </span>
                        </div>
                      )}
                      <div className="inb-meta-right">
                        {unread && <span className="inb-unread-dot">New</span>}
                        {act.created_at && <small>{formatDateTime(act.created_at)}</small>}
                      </div>
                    </div>
                    {act.snippet && <p className="inb-snippet">“{act.snippet}”</p>}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
