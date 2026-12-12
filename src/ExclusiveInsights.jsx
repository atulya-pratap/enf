import React, { useMemo, useState } from 'react';
import './ExclusiveInsights.css';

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

const HOUSE_COLORS = {
  Aravali: '#2338D0',
  Nilgiri: '#16875A',
  Shivalik: '#D92D3A',
  Udaygiri: '#EAB308',
};

const truncateWords = (text, maxWords = 50) => {
  const raw = clean(text);
  if (!raw) return { isLong: false, preview: '' };
  const words = raw.split(/\s+/);
  if (words.length <= maxWords) return { isLong: false, preview: raw };
  return { isLong: true, preview: `${words.slice(0, maxWords).join(' ')}…` };
};

const IGNORE_VALUES = new Set([
  'none',
  'na',
  'n/a',
  'nil',
  'no',
  'nothing',
  'null',
  'idk',
  "i don't know",
  'dont know',
  'no one',
  'nobody',
  '-',
  '.',
]);

const isMeaningful = (val) => {
  const s = clean(val).toLowerCase();
  return Boolean(s) && s.length >= 2 && !IGNORE_VALUES.has(s);
};

const STOP_WORDS = new Set([
  'and',
  'the',
  'for',
  'with',
  'that',
  'this',
  'from',
  'into',
  'about',
  'like',
  'love',
  'more',
  'some',
  'only',
  'also',
  'make',
  'very',
  'much',
  'none',
  'good',
  'best',
  'life',
  'time',
  'have',
  'been',
  'will',
  'just',
  'things',
  'everything',
]);

const tokenizeField = (val) => {
  if (!isMeaningful(val)) return [];
  const raw = clean(val)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s,/&|+.-]/gu, ' ');

  const phrases = raw
    .split(/[,/&|+]+|\band\b/g)
    .map((p) => p.trim())
    .filter((p) => p.length >= 3 && !IGNORE_VALUES.has(p));

  const words = raw
    .split(/[\s,/&|+.-]+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w) && !IGNORE_VALUES.has(w));

  return [...new Set([...phrases, ...words])];
};

const normalizeGoalCluster = (val) => {
  if (!isMeaningful(val)) return null;
  const s = clean(val).toLowerCase();
  if (/doctor|mbbs|neet|dermatologist|neurosurgeon|surgeon|medical|physician|dentist/.test(s)) {
    return 'Doctor / Medical';
  }
  if (/engineer|iit|jee|software|developer|cs|computer|tech|ai|aerospace|robotics/.test(s)) {
    return 'Engineer / Tech';
  }
  if (/upsc|ias|ips|ifs|civil\s*service|collector|pcs/.test(s)) {
    return 'Civil Services (UPSC)';
  }
  if (/nda|army|navy|air\s*force|defence|defense|officer/.test(s)) {
    return 'Defence / NDA';
  }
  if (/scientist|research|isro|nasa|physicist|biotech/.test(s)) {
    return 'Science & Research';
  }
  if (/teacher|professor|lecturer|educator/.test(s)) {
    return 'Teaching & Academia';
  }
  if (/business|entrepreneur|startup|ca\b|finance|mba/.test(s)) {
    return 'Business & Finance';
  }
  return null;
};

const TEACHER_ALIASES = {
  satyendra: ['sattu'],
  waseem: ['wasim'],
  harshvardhan: ['harsh', 'hv'],
  'sanjay mishra': ['sanjay'],
  'sameer mishra': ['sameer'],
  'raju kumar patel': ['raju'],
  'dinesh kumar yadav': ['dinesh'],
  'mahesh tiwari': ['mahesh'],
  'pooja pal': ['pooja'],
  'arvind yadav': ['arvind'],
  't. singh': ['t singh'],
};

const matchesTeacherName = (teacherName, rawFav) => {
  const fav = clean(rawFav).toLowerCase();
  if (!fav || IGNORE_VALUES.has(fav)) return false;
  const normFav = fav.replace(/\./g, ' ').replace(/\s+/g, ' ');
  const rawName = clean(teacherName).toLowerCase();
  const stripped = rawName.replace(/\b(sir|ma'am|mam|mr|mrs|ms)\b/gi, '').trim();

  const tokens = stripped
    .split(/[\s.]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 3 && !['kumar', 'yadav', 'singh', 'patel', 'tiwari', 'mishra'].includes(t));

  for (const [key, extras] of Object.entries(TEACHER_ALIASES)) {
    if (stripped.includes(key)) {
      tokens.push(...extras);
    }
  }

  if (stripped.length >= 3 && normFav.includes(stripped)) return true;
  return tokens.some((tok) => {
    const escaped = tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(normFav);
  });
};

const PULSE_TOPICS = [
  {
    key: 'maggi',
    label: 'Maggi Mentions',
    emoji: '🍜',
    regex: /magg?i|magg?ie/i,
    emptyText: 'No Maggi mentions found yet.',
  },
  {
    key: 'friends',
    label: 'Friends & Squad',
    emoji: '👯',
    regex: /\b(friends?|dost|yaar|brothers?|bhai|sisters?|apne|gang|squad)\b/i,
    emptyText: 'No friend mentions found yet.',
  },
  {
    key: 'latenight',
    label: 'Late Night & Prep',
    emoji: '🌙',
    regex: /\b(late\s*night|midnight|night|raat|exam|prep)\b/i,
    emptyText: 'No late-night mentions found yet.',
  },
  {
    key: 'mess',
    label: 'Mess & Hostel Food',
    emoji: '🍽️',
    regex: /\b(mess|chawal|lai|gulab|jamun|chai|tea|canteen|khana|breakfast|dinner|lunch)\b/i,
    emptyText: 'No mess/food mentions found yet.',
  },
  {
    key: 'sports',
    label: 'Cricket & Games',
    emoji: '🏏',
    regex: /\b(cricket|football|badminton|volleyball|games?|sports?|ground|kabaddi)\b/i,
    emptyText: 'No sports mentions found yet.',
  },
  {
    key: 'music',
    label: 'Music & Songs',
    emoji: '🎵',
    regex: /\b(music|songs?|singing|gaana|guitar|listening)\b/i,
    emptyText: 'No music mentions found yet.',
  },
];

const SQUADS = [
  {
    key: 'cricket',
    label: 'Sports & Cricket',
    emoji: '🏏',
    regex: /\b(cricket|football|badminton|volleyball|basketball|chess|kabaddi|games?|sports?|athletics|running)\b/i,
  },
  {
    key: 'music',
    label: 'Music & Vibes',
    emoji: '🎧',
    regex: /\b(music|songs?|singing|guitar|piano|listening|gaana|rap|concert)\b/i,
  },
  {
    key: 'books',
    label: 'Readers & Writers',
    emoji: '📖',
    regex: /\b(reading|books?|novels?|poetry|poem|writing|story|stories|literature)\b/i,
  },
  {
    key: 'art',
    label: 'Art & Sketching',
    emoji: '🎨',
    regex: /\b(drawing|sketch|sketching|painting|art|craft|design|photography)\b/i,
  },
  {
    key: 'gaming',
    label: 'Gaming & Tech',
    emoji: '🎮',
    regex: /\b(gaming|games|bgmi|pubg|free\s*fire|coding|programming|computer|software|space|aerospace)\b/i,
  },
  {
    key: 'movies',
    label: 'Movies & Series',
    emoji: '🎬',
    regex: /\b(movie|movies|cinema|web\s*series|anime|film|films|netflix)\b/i,
  },
  {
    key: 'medicos',
    label: 'Future Medicos',
    emoji: '🩺',
    regex: /\b(doctor|mbbs|neet|dermatologist|neurosurgeon|medicine|medical|biology)\b/i,
  },
  {
    key: 'engineers',
    label: 'Future Engineers',
    emoji: '⚙️',
    regex: /\b(engineer|iit|jee|software|aerospace|robotics|tech)\b/i,
  },
];

const computePairSimilarity = (a, b, teachers) => {
  const reasons = [];
  let score = 0;

  // 1. Hobbies & Interests overlap
  const aTraits = new Set([
    ...tokenizeField(a.hobbies),
    ...tokenizeField(a.interests),
    ...tokenizeField(a.hidden_talent),
  ]);
  const bTraits = new Set([
    ...tokenizeField(b.hobbies),
    ...tokenizeField(b.interests),
    ...tokenizeField(b.hidden_talent),
  ]);
  const sharedTraits = [...aTraits].filter((t) => bTraits.has(t));
  // Deduplicate substring overlaps (keep more descriptive phrase)
  const cleanTraits = sharedTraits
    .filter((t, _, arr) => !arr.some((other) => other !== t && other.includes(t)))
    .slice(0, 3);

  if (cleanTraits.length > 0) {
    score += Math.min(36, cleanTraits.length * 16);
    cleanTraits.forEach((t) => reasons.push(`Shared interest: ${t}`));
  }

  // 2. Favourite Subject overlap
  const aSubj = tokenizeField(a.favourite_subject);
  const bSubj = tokenizeField(b.favourite_subject);
  const sharedSubj = aSubj.find((s) => bSubj.includes(s));
  if (sharedSubj) {
    score += 18;
    reasons.push(`Both love ${sharedSubj}`);
  }

  // 3. Future Goal cluster or exact match
  const aGoalCluster = normalizeGoalCluster(a.future_goal);
  const bGoalCluster = normalizeGoalCluster(b.future_goal);
  if (aGoalCluster && aGoalCluster === bGoalCluster) {
    score += 20;
    reasons.push(`Goal: ${aGoalCluster}`);
  } else if (
    isMeaningful(a.future_goal) &&
    isMeaningful(b.future_goal) &&
    clean(a.future_goal).toLowerCase() === clean(b.future_goal).toLowerCase()
  ) {
    score += 20;
    reasons.push(`Same goal: ${clean(a.future_goal)}`);
  }

  // 4. Shared Favourite Teacher
  if (isMeaningful(a.favourite_teacher) && isMeaningful(b.favourite_teacher)) {
    const matchedTeacher = teachers.find(
      (t) =>
        matchesTeacherName(t.name, a.favourite_teacher) &&
        matchesTeacherName(t.name, b.favourite_teacher)
    );
    if (matchedTeacher) {
      score += 16;
      reasons.push(`Both admire ${matchedTeacher.name}`);
    }
  }

  // 5. Same Book / Movie / Song
  const mediaPairs = [
    ['favourite_movie', 'Same movie'],
    ['favourite_book', 'Same book'],
    ['favourite_song', 'Same song'],
  ];
  for (const [field, label] of mediaPairs) {
    if (isMeaningful(a[field]) && isMeaningful(b[field])) {
      const av = clean(a[field]).toLowerCase();
      const bv = clean(b[field]).toLowerCase();
      if (av === bv || (av.length >= 5 && bv.length >= 5 && (av.includes(bv) || bv.includes(av)))) {
        score += 22;
        reasons.push(`${label}: ${clean(a[field])}`);
      }
    }
  }

  // Only add House & Stream context if they already share at least one real personality/taste signal
  if (score > 0) {
    if (clean(a.house) && clean(a.house).toLowerCase() === clean(b.house).toLowerCase()) {
      score += 10;
      reasons.push(`${clean(a.house)} House`);
    }
    if (clean(a.section) && clean(a.section).toLowerCase() === clean(b.section).toLowerCase()) {
      score += 8;
      reasons.push(`XII ${clean(a.section)}`);
    }
  }

  const pct = Math.min(99, Math.max(0, Math.round(score)));
  return { score: pct, reasons };
};

const studentRichnessCount = (s) =>
  [
    s.bio,
    s.hobbies,
    s.interests,
    s.favourite_subject,
    s.favourite_book,
    s.favourite_movie,
    s.favourite_song,
    s.future_goal,
    s.favourite_teacher,
    s.favourite_jnv_memory,
    s.navodaya_means,
  ].filter(isMeaningful).length;

export default function ExclusiveInsights({
  currentUser,
  students = [],
  teachers = [],
  submissions = [],
  likes = [],
  vibes = [],
  nicknames = [],
  notes = [],
  confessions = [],
  unreadInboxCount = 0,
  onOpenProfile,
  onOpenTeacherProfile,
  onOpenWriteStudio,
  onOpenInbox,
  onBack,
}) {
  const isTeacher = Boolean(currentUser?.isTeacher);
  const [activeTopic, setActiveTopic] = useState('maggi');
  const [showAllQuotes, setShowAllQuotes] = useState(false);
  const [expandedQuotes, setExpandedQuotes] = useState({});
  const [simMode, setSimMode] = useState(isTeacher ? 'pairs' : 'mine');
  const [activeSquad, setActiveSquad] = useState('cricket');
  const [topTab, setTopTab] = useState('overall');
  const [brokenAvatars, setBrokenAvatars] = useState({});

  // 1. Batch Wrapped Core Stats
  const wrapped = useMemo(() => {
    const total = students.length;
    const maths = students.filter((s) => clean(s.section).toLowerCase() === 'maths').length;
    const bio = students.filter((s) => clean(s.section).toLowerCase() === 'bio').length;

    const houseCounts = ['Aravali', 'Nilgiri', 'Shivalik', 'Udaygiri'].map((h) => ({
      name: h,
      count: students.filter((s) => clean(s.house).toLowerCase() === h.toLowerCase()).length,
    }));
    const maxHouse = Math.max(1, ...houseCounts.map((h) => h.count));

    const doctors = students.filter(
      (s) => normalizeGoalCluster(s.future_goal) === 'Doctor / Medical'
    ).length;
    const engineers = students.filter(
      (s) => normalizeGoalCluster(s.future_goal) === 'Engineer / Tech'
    ).length;

    const vibeCounts = { heart: 0, sparkle: 0, rocket: 0, noodle: 0 };
    const vibesByTarget = new Map();
    vibes.forEach((v) => {
      if (v.vibe_key in vibeCounts) vibeCounts[v.vibe_key] += 1;
      const k = String(v.target_student_id);
      vibesByTarget.set(k, (vibesByTarget.get(k) || 0) + 1);
    });

    const likesByTarget = new Map();
    likes.forEach((l) => {
      const k = String(l.target_student_id);
      likesByTarget.set(k, (likesByTarget.get(k) || 0) + 1);
    });

    const completedProfiles = students.filter((s) => studentRichnessCount(s) >= 5).length;

    return {
      total,
      maths,
      bio,
      houseCounts,
      maxHouse,
      doctors,
      engineers,
      vibeCounts,
      totalInteractions: vibes.length + likes.length,
      vibesByTarget,
      likesByTarget,
      completedProfiles,
    };
  }, [students, vibes, likes]);

  // 2. Campus Pulse & Maggi Index (scanning diaries & memories across all students)
  const pulseData = useMemo(() => {
    const diaryFields = [
      ['favourite_jnv_memory', 'Memory'],
      ['navodaya_means', 'Navodaya means'],
      ['what_i_will_miss', 'Will miss'],
      ['how_jnv_changed_me', 'How JNV changed me'],
      ['hidden_talent', 'Hidden talent'],
      ['bio', 'Bio'],
    ];

    const byTopic = {};
    for (const topic of PULSE_TOPICS) {
      const hits = [];
      students.forEach((s) => {
        for (const [field, label] of diaryFields) {
          const text = clean(s[field]);
          if (text && topic.regex.test(text)) {
            hits.push({
              student: s,
              fieldLabel: label,
              text,
            });
            break;
          }
        }
      });

      const confessionHits = confessions.filter(
        (c) => topic.regex.test(clean(c.title)) || topic.regex.test(clean(c.message))
      ).length;

      byTopic[topic.key] = {
        ...topic,
        hits,
        confessionHits,
        totalMentions: hits.length + confessionHits,
      };
    }
    return byTopic;
  }, [students, confessions]);

  const currentTopicData = pulseData[activeTopic] || pulseData.maggi;

  // 3. People With Similarity
  const similarityData = useMemo(() => {
    const richStudents = students.filter((s) => studentRichnessCount(s) >= 2);

    // Personal matches for logged-in student
    let myMatches = [];
    if (!isTeacher && currentUser) {
      const me = students.find((s) => String(s.id) === String(currentUser.id)) || currentUser;
      myMatches = richStudents
        .filter((s) => String(s.id) !== String(me.id))
        .map((other) => {
          const { score, reasons } = computePairSimilarity(me, other, teachers);
          return { person: other, score, reasons };
        })
        .filter((m) => m.score >= 16 && m.reasons.length > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 6);
    }

    // Global top kindred pairs
    const pairs = [];
    for (let i = 0; i < richStudents.length; i += 1) {
      for (let j = i + 1; j < richStudents.length; j += 1) {
        const a = richStudents[i];
        const b = richStudents[j];
        const { score, reasons } = computePairSimilarity(a, b, teachers);
        if (score >= 28 && reasons.length >= 2) {
          pairs.push({ a, b, score, reasons });
        }
      }
    }
    pairs.sort((x, y) => y.score - x.score);

    // Squads / interest clusters
    const squads = SQUADS.map((sq) => {
      const members = students.filter((s) => {
        const hay = [
          s.hobbies,
          s.interests,
          s.future_goal,
          s.favourite_subject,
          s.hidden_talent,
        ]
          .map(clean)
          .join(' ');
        return hay && sq.regex.test(hay);
      });
      return { ...sq, members };
    });

    return {
      myMatches,
      topPairs: pairs.slice(0, 6),
      squads,
      myRichness: !isTeacher && currentUser ? studentRichnessCount(currentUser) : 0,
    };
  }, [students, teachers, currentUser, isTeacher]);

  // 4. Mentor Shoutout Leaderboard & Top Subjects
  const leaderboards = useMemo(() => {
    const mentorCounts = teachers
      .map((t) => {
        const fans = students.filter((s) => matchesTeacherName(t.name, s.favourite_teacher));
        return { teacher: t, count: fans.length, fans };
      })
      .filter((m) => m.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const subjectCounts = new Map();
    students.forEach((s) => {
      const raw = clean(s.favourite_subject);
      if (!isMeaningful(raw)) return;
      raw
        .split(/[,/&]+|\band\b/i)
        .map((p) => p.trim())
        .filter((p) => p.length >= 2 && !IGNORE_VALUES.has(p.toLowerCase()))
        .forEach((sub) => {
          const norm = sub.charAt(0).toUpperCase() + sub.slice(1).toLowerCase();
          subjectCounts.set(norm, (subjectCounts.get(norm) || 0) + 1);
        });
    });
    const topSubjects = [...subjectCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([name, count]) => ({ name, count }));

    return { mentorCounts, topSubjects };
  }, [students, teachers]);

  // 5. Top Profiles Leaderboard (ranked by likes, vibes, nicknames & notes)
  const topProfiles = useMemo(() => {
    const nickCounts = new Map();
    nicknames.forEach((n) => {
      const k = String(n.target_student_id);
      nickCounts.set(k, (nickCounts.get(k) || 0) + 1);
    });

    const noteCounts = new Map();
    notes.forEach((n) => {
      const k = String(n.target_student_id);
      noteCounts.set(k, (noteCounts.get(k) || 0) + 1);
    });

    const enriched = students.map((s) => {
      const k = String(s.id);
      const likeCount = wrapped.likesByTarget.get(k) || 0;
      const vibeCount = wrapped.vibesByTarget.get(k) || 0;
      const nickCount = nickCounts.get(k) || 0;
      const noteCount = noteCounts.get(k) || 0;
      const score = likeCount * 4 + vibeCount + nickCount * 2 + noteCount * 2;
      return {
        person: s,
        likeCount,
        vibeCount,
        nickCount,
        noteCount,
        score,
      };
    });

    const byOverall = [...enriched]
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || b.likeCount - a.likeCount)
      .slice(0, 6);

    const byLikes = [...enriched]
      .filter((x) => x.likeCount > 0)
      .sort((a, b) => b.likeCount - a.likeCount || b.vibeCount - a.vibeCount)
      .slice(0, 6);

    const byVibes = [...enriched]
      .filter((x) => x.vibeCount > 0)
      .sort((a, b) => b.vibeCount - a.vibeCount || b.likeCount - a.likeCount)
      .slice(0, 6);

    const byNicknames = [...enriched]
      .filter((x) => x.nickCount > 0)
      .sort((a, b) => b.nickCount - a.nickCount || b.likeCount - a.likeCount)
      .slice(0, 6);

    return {
      overall: byOverall,
      likes: byLikes,
      vibes: byVibes,
      nicknames: byNicknames,
    };
  }, [students, nicknames, notes, wrapped.likesByTarget, wrapped.vibesByTarget]);

  const activeTopList = topProfiles[topTab] || topProfiles.overall;

  const currentSquadData =
    similarityData.squads.find((s) => s.key === activeSquad) || similarityData.squads[0];

  const renderMiniAvatar = (person) => {
    const key = String(person.id);
    const pfp = !brokenAvatars[key] ? getPhotoUrl(person) : null;
    return (
      <span className="ins-av">
        {pfp ? (
          <img
            src={pfp}
            alt=""
            loading="lazy"
            onError={() => setBrokenAvatars((prev) => ({ ...prev, [key]: true }))}
          />
        ) : (
          <span>{person['pfp emoji'] || person.name?.charAt(0) || '🎓'}</span>
        )}
      </span>
    );
  };

  return (
    <main className="wrap page exclusive-page">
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
          <button
            type="button"
            className="ms-pill"
            onClick={() => onOpenWriteStudio?.()}
          >
            ✍️ Write &amp; Edit
          </button>
          <span className="ms-pill on" aria-current="page">
            ✨ Exclusive
          </span>
          <button
            type="button"
            className="ms-pill"
            onClick={() => onOpenInbox?.()}
          >
            📩 Inbox{unreadInboxCount > 0 ? ` (${unreadInboxCount})` : ''}
          </button>
        </div>
      </div>

      <section className="ins-hero">
        <span className="ins-kicker">✨ Exclusive Content · Batch 2025–27 Intelligence</span>
        <h2>Inside The Chronicle</h2>
        <p className="sub">
          Live insights decoded from all {wrapped.total} student records, {teachers.length} mentors,{' '}
          {submissions.length} published works, and {wrapped.totalInteractions} cosmic reactions.
        </p>

        <div className="stat-grid ins-top-stats">
          <div className="stat-box">
            <strong>{wrapped.total}</strong>
            <span>Classmates</span>
          </div>
          <div className="stat-box">
            <strong>
              {wrapped.maths} / {wrapped.bio}
            </strong>
            <span>Maths vs. Bio</span>
          </div>
          <div className="stat-box">
            <strong>{pulseData.maggi?.totalMentions || 0}×</strong>
            <span>Maggi Mentions 🍜</span>
          </div>
          <div className="stat-box">
            <strong>{wrapped.totalInteractions}</strong>
            <span>Vibes &amp; Hearts</span>
          </div>
        </div>
      </section>

      {/* SECTION 1: Maggi Index & Campus Pulse */}
      <section className="ins-sec">
        <div className="ins-sec-head">
          <span className="ins-badge">01 · Batch Pulse</span>
          <h3>Maggi Mentions &amp; Campus Obsessions</h3>
          <p className="sub">
            Scanning everyone’s Navodaya memories &amp; diaries for what actually defined hostel life.
          </p>
        </div>

        <div className="ins-topic-pills" role="tablist" aria-label="Campus pulse topics">
          {PULSE_TOPICS.map((t) => {
            const data = pulseData[t.key];
            return (
              <button
                key={t.key}
                type="button"
                role="tab"
                aria-selected={activeTopic === t.key}
                className={`hpill ins-topic-pill ${activeTopic === t.key ? 'on' : ''}`}
                onClick={() => {
                  setActiveTopic(t.key);
                  setShowAllQuotes(false);
                }}
              >
                <span>
                  {t.emoji} {t.label}
                </span>
                <b>{data?.totalMentions || 0}</b>
              </button>
            );
          })}
        </div>

        <div className="ins-panel">
          <div className="ins-panel-head">
            <strong>
              {currentTopicData.emoji} {currentTopicData.label} ({currentTopicData.totalMentions})
            </strong>
            {currentTopicData.confessionHits > 0 && (
              <span className="chip">+{currentTopicData.confessionHits} in confessions</span>
            )}
          </div>

          {currentTopicData.hits.length === 0 ? (
            <p className="ins-empty">{currentTopicData.emptyText}</p>
          ) : (
            <div className="ins-quote-list">
              {(showAllQuotes ? currentTopicData.hits : currentTopicData.hits.slice(0, 6)).map(
                (hit, idx) => {
                  const qKey = `${activeTopic}-${hit.student.id}-${idx}`;
                  const { isLong, preview } = truncateWords(hit.text, 50);
                  const isExpanded = Boolean(expandedQuotes[qKey]);
                  return (
                    <div className="ins-quote-card" key={qKey}>
                      <p>“{isLong && !isExpanded ? preview : hit.text}”</p>
                      {isLong && (
                        <button
                          type="button"
                          className="confess-more-btn ins-view-full"
                          onClick={() =>
                            setExpandedQuotes((prev) => ({ ...prev, [qKey]: !prev[qKey] }))
                          }
                        >
                          {isExpanded ? 'Show less ↑' : 'View full ↓'}
                        </button>
                      )}
                      <div className="ins-quote-foot">
                        <button
                          type="button"
                          className="ins-person-link"
                          onClick={() => onOpenProfile(hit.student)}
                        >
                          {renderMiniAvatar(hit.student)}
                          <span>
                            <b>{hit.student.name}</b>
                            <small>
                              {[hit.student.house, hit.fieldLabel].filter(Boolean).join(' · ')}
                            </small>
                          </span>
                          <span aria-hidden="true">↗</span>
                        </button>
                      </div>
                    </div>
                  );
                }
              )}
              {currentTopicData.hits.length > 6 && (
                <button
                  type="button"
                  className="btn small"
                  onClick={() => setShowAllQuotes((v) => !v)}
                >
                  {showAllQuotes
                    ? 'Show fewer'
                    : `Show all ${currentTopicData.hits.length} mentions`}
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 2: People With Similarity */}
      <section className="ins-sec">
        <div className="ins-sec-head">
          <span className="ins-badge">02 · Kindred Minds</span>
          <h3>People With Similarity</h3>
          <p className="sub">
            Comparing hobbies, subjects, books, movies, songs, goals, and favourite teachers across the batch.
          </p>
        </div>

        <div className="ins-subtabs" role="tablist" aria-label="Similarity views">
          {!isTeacher && (
            <button
              type="button"
              role="tab"
              aria-selected={simMode === 'mine'}
              className={`hpill ${simMode === 'mine' ? 'on' : ''}`}
              onClick={() => setSimMode('mine')}
            >
              ✨ Your Matches ({similarityData.myMatches.length})
            </button>
          )}
          <button
            type="button"
            role="tab"
            aria-selected={simMode === 'pairs'}
            className={`hpill ${simMode === 'pairs' ? 'on' : ''}`}
            onClick={() => setSimMode('pairs')}
          >
            🤝 Batch Twins ({similarityData.topPairs.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={simMode === 'squads'}
            className={`hpill ${simMode === 'squads' ? 'on' : ''}`}
            onClick={() => setSimMode('squads')}
          >
            🧭 Interest Squads
          </button>
        </div>

        {simMode === 'mine' && !isTeacher && (
          <div className="ins-panel">
            {similarityData.myRichness < 2 ? (
              <div className="ins-cta-box">
                <strong>Fill out your profile to unlock personal matches!</strong>
                <p>
                  Add your hobbies, favourite movie, song, subject, or goal in Write &amp; Edit so we
                  can find your closest batch twins.
                </p>
                <button type="button" className="btn solid small" onClick={() => onOpenWriteStudio?.('edit')}>
                  Complete My Card →
                </button>
              </div>
            ) : similarityData.myMatches.length === 0 ? (
              <p className="ins-empty">
                No strong matches found yet — add a few more hobbies or favourites in Write &amp; Edit!
              </p>
            ) : (
              <div className="ins-match-grid">
                {similarityData.myMatches.map(({ person, score, reasons }) => (
                  <div className="ins-match-card" key={person.id}>
                    <div className="ins-match-top">
                      <button
                        type="button"
                        className="ins-person-link"
                        onClick={() => onOpenProfile(person)}
                      >
                        {renderMiniAvatar(person)}
                        <span>
                          <b>{person.name}</b>
                          <small>
                            {[
                              person.section ? `XII ${person.section}` : '',
                              person.house || '',
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </small>
                        </span>
                      </button>
                      <span className="ins-score-pill">{score}% match</span>
                    </div>
                    <div className="ins-reason-chips">
                      {reasons.map((r) => (
                        <span className="chip" key={r}>
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {simMode === 'pairs' && (
          <div className="ins-panel">
            {similarityData.topPairs.length === 0 ? (
              <p className="ins-empty">
                More classmates need to fill their profiles before top batch pairs appear.
              </p>
            ) : (
              <div className="ins-match-grid">
                {similarityData.topPairs.map(({ a, b, score, reasons }) => (
                  <div className="ins-match-card" key={`${a.id}-${b.id}`}>
                    <div className="ins-pair-row">
                      <button
                        type="button"
                        className="ins-person-link compact"
                        onClick={() => onOpenProfile(a)}
                      >
                        {renderMiniAvatar(a)}
                        <span>
                          <b>{a.name}</b>
                        </span>
                      </button>
                      <span className="ins-pair-amp">&amp;</span>
                      <button
                        type="button"
                        className="ins-person-link compact"
                        onClick={() => onOpenProfile(b)}
                      >
                        {renderMiniAvatar(b)}
                        <span>
                          <b>{b.name}</b>
                        </span>
                      </button>
                      <span className="ins-score-pill">{score}%</span>
                    </div>
                    <div className="ins-reason-chips">
                      {reasons.map((r) => (
                        <span className="chip" key={r}>
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {simMode === 'squads' && (
          <div className="ins-panel">
            <div className="ins-topic-pills">
              {similarityData.squads.map((sq) => (
                <button
                  key={sq.key}
                  type="button"
                  className={`hpill ins-topic-pill ${activeSquad === sq.key ? 'on' : ''}`}
                  onClick={() => setActiveSquad(sq.key)}
                >
                  <span>
                    {sq.emoji} {sq.label}
                  </span>
                  <b>{sq.members.length}</b>
                </button>
              ))}
            </div>

            {currentSquadData && (
              <div className="ins-squad-members">
                {currentSquadData.members.length === 0 ? (
                  <p className="ins-empty">No classmates in this squad yet.</p>
                ) : (
                  currentSquadData.members.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      className="ins-member-chip"
                      onClick={() => onOpenProfile(m)}
                    >
                      {renderMiniAvatar(m)}
                      <span>{m.name}</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* SECTION 3: Top Profiles */}
      <section className="ins-sec">
        <div className="ins-sec-head">
          <span className="ins-badge">03 · Spotlight</span>
          <h3>Top Profiles</h3>
          <p className="sub">
            Most loved &amp; talked-about Navodayans based on real likes, cosmic vibes, notes, and nicknames.
          </p>
        </div>

        <div className="ins-subtabs" role="tablist" aria-label="Top profiles rankings">
          {[
            { k: 'overall', label: '🏆 Overall' },
            { k: 'likes', label: '💙 Most Liked' },
            { k: 'vibes', label: '✨ Most Vibes' },
            { k: 'nicknames', label: '🏷️ Most Nicknames' },
          ].map((item) => (
            <button
              key={item.k}
              type="button"
              role="tab"
              aria-selected={topTab === item.k}
              className={`hpill ${topTab === item.k ? 'on' : ''}`}
              onClick={() => setTopTab(item.k)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="ins-panel">
          {activeTopList.length === 0 ? (
            <p className="ins-empty">
              No engagement recorded in this category yet — send likes, vibes, or nicknames on profiles!
            </p>
          ) : (
            <div className="ins-top-grid">
              {activeTopList.map((entry, idx) => {
                const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
                const hClass = getHouseClass(entry.person.house);
                return (
                  <button
                    key={entry.person.id}
                    type="button"
                    className={`ins-top-card ${idx < 3 ? `rank-${idx + 1}` : ''}`}
                    onClick={() => onOpenProfile(entry.person)}
                  >
                    <span className="ins-rank-badge">{medal}</span>
                    {renderMiniAvatar(entry.person)}
                    <div className="ins-top-meta">
                      <div className="ins-top-name-row">
                        <strong>{entry.person.name}</strong>
                        {entry.person.house && (
                          <span className={`ud-pill ${hClass}`}>{entry.person.house}</span>
                        )}
                      </div>
                      <small>
                        💙 {entry.likeCount} likes · ✨ {entry.vibeCount} vibes
                        {entry.nickCount > 0 ? ` · 🏷️ ${entry.nickCount}` : ''}
                        {entry.noteCount > 0 ? ` · ✍️ ${entry.noteCount}` : ''}
                      </small>
                    </div>
                    <span className="ins-top-go" aria-hidden="true">↗</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* SECTION 4: Batch Wrapped (Moved from Write/Edit Vault) */}
      <section className="ins-sec">
        <div className="ins-sec-head">
          <span className="ins-badge">04 · Batch Wrapped</span>
          <h3>Batch of 2025–27 · By the Numbers</h3>
          <p className="sub">House distribution, ambitions, vibes, and most-mentioned mentors.</p>
        </div>

        <div className="ins-wrapped-grid">
          <div className="house-breakdown">
            <h4>House Roster</h4>
            {wrapped.houseCounts.map((h) => {
              const share = wrapped.total ? Math.round((h.count / wrapped.total) * 100) : 0;
              const width = h.count === 0 ? 4 : Math.max(10, Math.round((h.count / wrapped.maxHouse) * 100));
              const hColor = HOUSE_COLORS[h.name] || 'var(--blue)';
              return (
                <div className="hbar-row" key={h.name}>
                  <div className="hbar-lbl">
                    <strong className="ins-house-lbl">
                      <i className="ins-house-dot" style={{ background: hColor }} aria-hidden="true" />
                      {h.name} House
                    </strong>
                    <span>
                      {h.count} students ({share}%)
                    </span>
                  </div>
                  <div className="hbar-track">
                    <div className="hbar-fill" style={{ width: `${width}%`, background: hColor }} />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="house-breakdown">
            <h4>Cosmic Vibes Breakdown</h4>
            <div className="ins-vibe-bars">
              {[
                { k: 'heart', em: '💙', label: 'Hearts' },
                { k: 'sparkle', em: '✨', label: 'Sparkles' },
                { k: 'rocket', em: '🚀', label: 'Rockets' },
                { k: 'noodle', em: '🍜', label: 'Maggi / Chai' },
              ].map((item) => (
                <div className="ins-vibe-tile" key={item.k}>
                  <span className="ins-vibe-em">{item.em}</span>
                  <strong>{wrapped.vibeCounts[item.k]}</strong>
                  <small>{item.label}</small>
                </div>
              ))}
            </div>

            <div className="ins-mini-facts">
              <span>🩺 Future Doctors: <b>{wrapped.doctors}</b></span>
              <span>⚙️ Future Engineers: <b>{wrapped.engineers}</b></span>
              <span>📝 Rich Profiles: <b>{wrapped.completedProfiles}/{wrapped.total}</b></span>
              <span>🏷️ Nicknames &amp; Titles: <b>{nicknames.length}</b></span>
            </div>
          </div>
        </div>

        {(leaderboards.mentorCounts.length > 0 || leaderboards.topSubjects.length > 0) && (
          <div className="ins-wrapped-grid" style={{ marginTop: 14 }}>
            {leaderboards.mentorCounts.length > 0 && (
              <div className="house-breakdown">
                <h4>Most Mentioned Mentors</h4>
                <div className="ins-mentor-list">
                  {leaderboards.mentorCounts.map(({ teacher, count }) => (
                    <button
                      key={teacher.id}
                      type="button"
                      className="ins-mentor-row"
                      onClick={() => onOpenTeacherProfile?.(teacher)}
                    >
                      <span>
                        <b>{teacher.name}</b>
                        <small>{teacher.subject || 'Faculty · JNV Varanasi'}</small>
                      </span>
                      <span className="chip">{count} shoutout{count === 1 ? '' : 's'} ↗</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {leaderboards.topSubjects.length > 0 && (
              <div className="house-breakdown">
                <h4>Top Favourite Subjects</h4>
                <div className="ins-subject-chips">
                  {leaderboards.topSubjects.map((sub) => (
                    <span className="ins-subj-pill" key={sub.name}>
                      <b>{sub.name}</b>
                      <small>{sub.count}</small>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
