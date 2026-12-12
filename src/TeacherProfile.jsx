import React, { useState, useEffect, useRef, useMemo } from 'react';
import { flushSync } from 'react-dom';
import ReadMoreText from './ReadMoreText.jsx';
import './StudentProfile.css';

const PROFILE_FONTS =
  'https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=Playfair+Display:ital,wght@0,600;1,500&family=Poppins:wght@300;400;500;600&display=swap';

const clean = (v) => (v === null || v === undefined ? '' : String(v).trim());

const FEMALE_TEACHER_NAMES = new Set([
  'pooja', 'priya', 'ananya', 'sunita', 'anita', 'neha', 'rekha', 'meena',
  'kavita', 'seema', 'geeta', 'mamta', 'archana', 'vandana', 'shashi', 'jyoti',
  'swati', 'nidhi', 'divya', 'kiran', 'pushpa', 'usha', 'babita', 'sapna',
  'arti', 'rani', 'suman', 'renu', 'alka', 'shobha', 'asha', 'preeti', 'kirti',
  'shalini', 'pallavi', 'shweta', 'ritu', 'sonam', 'deepa', 'rashmi',
]);

const formatTeacherHonorific = (teacher) => {
  const raw = clean(teacher?.name) || 'Mentor';
  const gender = clean(teacher?.gender).toLowerCase();
  const isFemale =
    gender === 'female' ||
    gender === 'f' ||
    /\b(ma'?am|mam|madam|mrs\.?|ms\.?|miss)\b/i.test(raw);

  const stripped = raw
    .replace(/^(mr\.?|mrs\.?|ms\.?|miss|dr\.?|prof\.?)\s+/i, '')
    .replace(/\s+\b(sir|ma'?am|mam|madam)\b\.?$/i, '')
    .trim();

  const parts = stripped.split(/\s+/).filter(Boolean);
  let baseName = parts[0] || stripped || 'Mentor';
  if (parts.length > 1 && /^[A-Za-z]\.?$/.test(parts[0])) {
    baseName = `${parts[0]} ${parts[1]}`;
  }

  const firstWord = (parts[0] || '').replace(/\./g, '').toLowerCase();
  const honorific = isFemale || FEMALE_TEACHER_NAMES.has(firstWord) ? "Ma'am" : 'Sir';

  return {
    shortName: `${baseName} ${honorific}`,
    fullName: raw,
  };
};

const NICK_SKIES = [
  { pts: [[6, 66], [30, 40], [54, 54], [82, 24], [106, 42], [134, 14]], big: [3, 5] },
  { pts: [[8, 28], [34, 62], [62, 34], [90, 66], [118, 26], [142, 52]], big: [2, 4] },
  { pts: [[6, 22], [30, 30], [54, 34], [78, 44], [84, 68], [118, 72], [124, 48], [78, 44]], big: [0, 5] },
  { pts: [[10, 70], [40, 38], [70, 66], [40, 38], [88, 20], [120, 34], [138, 10]], big: [1, 4] },
  { pts: [[8, 56], [28, 36], [52, 24], [80, 22], [108, 32], [130, 52]], big: [2, 4] },
];

const pickSky = (id) => {
  const key = String(id);
  let sum = 0;
  for (let i = 0; i < key.length; i += 1) sum += key.charCodeAt(i);
  return NICK_SKIES[sum % NICK_SKIES.length];
};

const sparklePath = (x, y, r = 6) => {
  const k = r * 0.3;
  return `M${x} ${y - r}L${x + k} ${y - k}L${x + r} ${y}L${x + k} ${y + k}L${x} ${y + r}L${x - k} ${y + k}L${x - r} ${y}L${x - k} ${y - k}Z`;
};

const getPhotoUrl = (p) => {
  const u = p?.image_url || p?.photo_url || p?.avatar_url || p?.photo || p?.image;
  return typeof u === 'string' && u.trim() !== '' ? u.trim() : null;
};

const getInitials = (name) => {
  const parts = clean(name).split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const parseInstagram = (raw) => {
  const s = clean(raw);
  if (!s || /^none$/i.test(s) || /^null$/i.test(s)) return null;
  const handle = s
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
    .replace(/^(www\.)?instagram\.com\//i, '')
    .replace(/^@+/, '')
    .replace(/\/+$/, '')
    .split('?')[0]
    .trim();
  if (!handle || /^none$/i.test(handle)) return null;
  return { handle: `@${handle}`, url: `https://instagram.com/${encodeURIComponent(handle)}` };
};

const extractYouTubeId = (raw) => {
  const s = clean(raw);
  if (!s) return null;
  const m = s.match(
    /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|v\/|shorts\/))([A-Za-z0-9_-]{11})/
  );
  if (m) return m[1];
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  return null;
};

const parseYtTime = (raw) => {
  const s = clean(raw);
  if (!s) return 0;
  if (/^\d+$/.test(s)) return parseInt(s, 10);
  const parts = s.split(':').map((p) => parseInt(p.trim(), 10));
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
};

const splitItems = (raw, allowSlash = false) => {
  const s = clean(raw).replace(/,+$/, '');
  if (!s) return [];
  const pattern = allowSlash ? /[,/](?![^()]*\))/ : /,(?![^()]*\))/;
  return s
    .split(pattern)
    .map((x) => x.trim())
    .filter(Boolean);
};

const fmtTime = (sec) => {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem < 10 ? '0' : ''}${rem}`;
};

// Match student favourite_teacher mentions to this teacher automatically
const buildMatchTokens = (teacherName) => {
  const base = clean(teacherName)
    .toLowerCase()
    .replace(/\b(sir|ma'?am|madam|mr\.?|mrs\.?|ms\.?|dr\.?)\b/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .trim();
  const tokens = base.split(/\s+/).filter((t) => t.length >= 3);
  const extras = [];
  if (base.includes('satyendra')) extras.push('sattu');
  if (base.includes('waseem')) extras.push('wasim');
  return Array.from(new Set([...tokens, ...extras]));
};

export default function TeacherProfile({
  teacher,
  index,
  total,
  theme,
  currentUser,
  isAdmin = false,
  students = [],
  likeCount = 0,
  isLiked = false,
  vibeCounts = { heart: 0, sparkle: 0, rocket: 0, noodle: 0 },
  nicknames = [],
  notes = [],
  onToggleLike,
  onSendVibe,
  onAddNickname,
  onDeleteNickname,
  onAddNote,
  onDeleteNote,
  onSendMessage,
  onToggleTheme,
  onOpenMyProfile,
  onOpenVault,
  onOpenExclusive,
  onOpenInbox,
  unreadInboxCount = 0,
  onOpenPeople,
  onOpenLogin,
  onLogout,
  onBack,
  onStep,
}) {
  const canvasRef = useRef(null);
  const avatarRef = useRef(null);
  const likeBtnRef = useRef(null);
  const termRef = useRef(null);
  const userMenuRef = useRef(null);
  const noteInputRef = useRef(null);
  const nickInputRef = useRef(null);
  const msgInputRef = useRef(null);
  const lastAvatarTapRef = useRef(0);
  const singleTapTimerRef = useRef(null);
  const vibeStepRef = useRef({ heart: 0, sparkle: 0, rocket: 0, noodle: 0 });

  const [progress, setProgress] = useState(0);
  const [imgFailed, setImgFailed] = useState(false);
  const [topPfpBad, setTopPfpBad] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [pfpOpen, setPfpOpen] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [typedMantra, setTypedMantra] = useState('');
  const [termVisible, setTermVisible] = useState(false);

  const [likePopping, setLikePopping] = useState(false);
  const [bigHeartKey, setBigHeartKey] = useState(0);

  const [vibeMessage, setVibeMessage] = useState('Forever grateful for your guidance 🙏');
  const [vibeMsgKey, setVibeMsgKey] = useState(0);
  const [poppedKey, setPoppedKey] = useState(null);

  const [composerOpen, setComposerOpen] = useState(false);
  const [composerMode, setComposerMode] = useState(null);
  const [nicknameInput, setNicknameInput] = useState('');
  const [savingNickname, setSavingNickname] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [composerFeedback, setComposerFeedback] = useState(null);
  const [noteText, setNoteText] = useState('');

  const targetKey = `teacher-${teacher.id}`;

  const ytVideoId = useMemo(() => extractYouTubeId(teacher.yt_link), [teacher.yt_link]);
  const startSec = useMemo(() => {
    const parsed = parseYtTime(teacher.yt_time);
    return parsed > 0 ? parsed : 0;
  }, [teacher.yt_time]);
  const defaultDur = Math.max(210, startSec + 60);

  const [isPlaying, setIsPlaying] = useState(false);
  const [songStatus, setSongStatus] = useState('');
  const [songPos, setSongPos] = useState(startSec);
  const [songDur, setSongDur] = useState(defaultDur);
  const ytPlayerRef = useRef(null);
  const ytReadyRef = useRef(false);
  const pendingPlayRef = useRef(false);
  const startedOnceRef = useRef(false);

  const vibeMessagesMap = useMemo(
    () => ({
      heart: [
        'Forever grateful for your guidance 🙏',
        'Thank you for shaping our journey 🙏',
        'A mentor we will always respect 🙏',
      ],
      sparkle: [
        'You lit the path for all of us 🌟',
        'The classroom was brighter because of you 🌟',
        'Every lesson left a mark 🌟',
      ],
      rocket: [
        'Your lessons will carry us far 🚀',
        'Thank you for pushing us to aim higher 🚀',
        'Carrying your wisdom into the future 🚀',
      ],
      noodle: [
        'Corridor wisdom & tea breaks forever ☕',
        'Unforgettable JNV days with you ☕',
        'Best memories from Batch 2025–27 ☕',
      ],
    }),
    []
  );

  // Auto-collect student shoutouts where students named this teacher as their favourite
  const studentShoutouts = useMemo(() => {
    const tokens = buildMatchTokens(teacher.name);
    if (!tokens.length) return [];
    return students
      .filter((s) => {
        const fav = clean(s.favourite_teacher).toLowerCase();
        if (!fav || fav.includes("don't have") || fav.includes('no one as such')) return false;
        return tokens.some((tok) => new RegExp(`\\b${tok}\\b`, 'i').test(fav));
      })
      .map((s) => ({
        id: s.id,
        studentName: s.name,
        house: clean(s.house),
        section: clean(s.section),
        reason: clean(s.favourite_teacher_reason),
      }));
  }, [students, teacher.name]);

  const teacherTitles = useMemo(
    () => nicknames.filter((n) => String(n.target_student_id) === targetKey),
    [nicknames, targetKey]
  );

  const TITLE_REASON_MAX = 200;
  const [titleReason, setTitleReason] = useState('');

  const titleStories = useMemo(
    () => teacherTitles.filter((n) => clean(n.reason)),
    [teacherTitles]
  );
  const titlePlain = useMemo(
    () => teacherTitles.filter((n) => !clean(n.reason)),
    [teacherTitles]
  );

  useEffect(() => {
    setTitleReason('');
  }, [targetKey]);

  const teacherTarifs = useMemo(
    () => notes.filter((n) => String(n.target_student_id) === targetKey),
    [notes, targetKey]
  );

  useEffect(() => {
    if (!document.querySelector(`link[href="${PROFILE_FONTS}"]`)) {
      const l = document.createElement('link');
      l.rel = 'stylesheet';
      l.href = PROFILE_FONTS;
      document.head.appendChild(l);
    }
  }, []);

  useEffect(() => {
    setTopPfpBad(false);
  }, [currentUser?.id, currentUser?.photo_url]);

  useEffect(() => {
    if (!userMenuOpen) return undefined;
    const onPointer = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [userMenuOpen]);

  const songLabel = clean(teacher.favourite_song) || (ytVideoId ? 'Favourite Track' : '');

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setImgFailed(false);
    setPfpOpen(false);
    setUserMenuOpen(false);
    setFlipped(false);
    setTypedMantra('');
    setTermVisible(false);
    setIsPlaying(false);
    setSongPos(startSec);
    setSongDur(defaultDur);
    setSongStatus(songLabel ? `Paused • ${songLabel}` : '');
    setBigHeartKey(0);
    setVibeMessage('Forever grateful for your guidance 🙏');
    setVibeMsgKey(0);
    vibeStepRef.current = { heart: 0, sparkle: 0, rocket: 0, noodle: 0 };
    setComposerOpen(false);
    setComposerMode(null);
    setNicknameInput('');
    setComposerFeedback(null);
    setNoteText('');
    pendingPlayRef.current = false;
    startedOnceRef.current = false;

    return () => {
      if (singleTapTimerRef.current) clearTimeout(singleTapTimerRef.current);
    };
  }, [targetKey, songLabel, startSec, defaultDur]);

  useEffect(() => {
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'Escape') {
        if (userMenuOpen) setUserMenuOpen(false);
        else if (pfpOpen) setPfpOpen(false);
        else onBack();
      } else if (!pfpOpen && !userMenuOpen && total > 1) {
        if (e.key === 'ArrowRight') onStep(1);
        if (e.key === 'ArrowLeft') onStep(-1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pfpOpen, userMenuOpen, onBack, onStep, total]);

  useEffect(() => {
    document.body.style.overflow = pfpOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [pfpOpen]);

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setProgress(Math.min(100, Math.max(0, (window.scrollY / max) * 100)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return undefined;
    const cx = cv.getContext('2d');
    let W = 0;
    let H = 0;
    let stars = [];
    let raf = 0;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const resize = () => {
      const d = window.devicePixelRatio || 1;
      W = cv.width = window.innerWidth * d;
      H = cv.height = window.innerHeight * d;
      stars = Array.from({ length: 70 }, () => ({
        x: Math.random() * W,
        y: Math.random() * H,
        r: (Math.random() * 1.4 + 0.4) * d,
        p: Math.random() * 6.283,
        s: Math.random() * 0.02 + 0.005,
      }));
    };

    const draw = (t) => {
      cx.clearRect(0, 0, W, H);
      const starRgb = theme === 'dark' ? '255,230,165' : '180,125,35';
      for (const s of stars) {
        const a = 0.25 + 0.75 * Math.abs(Math.sin(s.p + t * s.s * 0.06));
        cx.fillStyle = `rgba(${starRgb},${a * 0.85})`;
        cx.beginPath();
        cx.arc(s.x, s.y, s.r, 0, 6.283);
        cx.fill();
      }
      if (!reduced) raf = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    raf = requestAnimationFrame(draw);
    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(raf);
    };
  }, [theme]);

  useEffect(() => {
    const nodes = document.querySelectorAll('.sp-page .rv');
    if (!('IntersectionObserver' in window)) {
      nodes.forEach((el) => el.classList.add('in'));
      setTermVisible(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add('in');
            if (en.target === termRef.current) setTermVisible(true);
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    nodes.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [targetKey, teacherTitles.length, teacherTarifs.length, studentShoutouts.length]);

  const mantraText =
    clean(teacher.teaching_philosophy) || 'Guiding every Navodayan to believe in their potential';
  useEffect(() => {
    if (!termVisible) return undefined;
    let idx = 0;
    let timer = 0;
    const step = () => {
      if (idx <= mantraText.length) {
        setTypedMantra(mantraText.slice(0, idx++));
        timer = window.setTimeout(step, 55);
      }
    };
    step();
    return () => clearTimeout(timer);
  }, [termVisible, mantraText]);

  useEffect(() => {
    if (!ytVideoId) return undefined;

    const initPlayer = () => {
      const mountEl = document.getElementById('sp-yt-player');
      if (!window.YT || !window.YT.Player || !mountEl) return;

      ytPlayerRef.current = new window.YT.Player('sp-yt-player', {
        videoId: ytVideoId,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          fs: 0,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          start: startSec,
        },
        events: {
          onReady: () => {
            ytReadyRef.current = true;
            const d = ytPlayerRef.current.getDuration();
            if (d > 0) setSongDur(d);
            if (pendingPlayRef.current) {
              pendingPlayRef.current = false;
              startedOnceRef.current = true;
              ytPlayerRef.current.seekTo(startSec, true);
              ytPlayerRef.current.playVideo();
            }
          },
          onStateChange: (e) => {
            if (e.data === window.YT.PlayerState.PLAYING) {
              setIsPlaying(true);
              setSongStatus(`Playing • ${songLabel}`);
            } else if (e.data === window.YT.PlayerState.PAUSED) {
              setIsPlaying(false);
              setSongStatus(`Paused • ${songLabel}`);
            } else if (e.data === window.YT.PlayerState.BUFFERING) {
              setSongStatus(`Loading… • ${songLabel}`);
            } else if (e.data === window.YT.PlayerState.ENDED) {
              setIsPlaying(false);
              setSongPos(startSec);
              setSongStatus(`Paused • ${songLabel}`);
            }
          },
          onError: () => {
            setIsPlaying(false);
            setSongStatus('Stream blocked on embed');
          },
        },
      });
    };

    if (window.YT && window.YT.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = initPlayer;
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);
      }
    }

    return () => {
      try {
        ytPlayerRef.current?.destroy?.();
      } catch {}
      ytPlayerRef.current = null;
      ytReadyRef.current = false;
    };
  }, [ytVideoId, startSec, songLabel]);

  useEffect(() => {
    if (!isPlaying) return undefined;
    const id = window.setInterval(() => {
      if (ytVideoId && ytReadyRef.current && ytPlayerRef.current?.getCurrentTime) {
        setSongPos(ytPlayerRef.current.getCurrentTime());
        const d = ytPlayerRef.current.getDuration();
        if (d > 0) setSongDur(d);
      } else {
        setSongPos((prev) => (prev + 0.25 >= songDur ? 0 : prev + 0.25));
      }
    }, 250);
    return () => clearInterval(id);
  }, [isPlaying, ytVideoId, songDur]);

  const handleTogglePlay = () => {
    if (ytVideoId) {
      if (!ytReadyRef.current || !ytPlayerRef.current) {
        pendingPlayRef.current = !pendingPlayRef.current;
        setSongStatus(pendingPlayRef.current ? `Loading… • ${songLabel}` : `Paused • ${songLabel}`);
        return;
      }
      const st = ytPlayerRef.current.getPlayerState();
      if (st === window.YT.PlayerState.PLAYING) {
        ytPlayerRef.current.pauseVideo();
      } else {
        if (!startedOnceRef.current) {
          startedOnceRef.current = true;
          ytPlayerRef.current.seekTo(startSec, true);
        }
        ytPlayerRef.current.playVideo();
      }
      return;
    }

    setIsPlaying((prev) => {
      const next = !prev;
      setSongStatus(`${next ? 'Playing' : 'Paused'} • ${songLabel}`);
      return next;
    });
  };

  const handleTrackSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const target = ratio * songDur;
    setSongPos(target);
    if (ytVideoId && ytReadyRef.current && ytPlayerRef.current) {
      startedOnceRef.current = true;
      ytPlayerRef.current.seekTo(target, true);
      ytPlayerRef.current.playVideo();
    } else {
      setIsPlaying(true);
      setSongStatus(`Playing • ${songLabel}`);
    }
  };

  const spawnHeartBurst = () => {
    const el = likeBtnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx0 = rect.left + rect.width / 2;
    const cy0 = rect.top + rect.height / 2;
    const hearts = ['❤️', '💛', '🌟', '💖', '❤️'];

    for (let i = 0; i < 14; i++) {
      const p = document.createElement('span');
      p.className = 'sp-particle';
      p.textContent = hearts[i % hearts.length];
      p.style.left = `${cx0}px`;
      p.style.top = `${cy0}px`;
      p.style.fontSize = `${14 + Math.random() * 8}px`;
      document.body.appendChild(p);

      const angle = (i / 14) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const dist = 42 + Math.random() * 68;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 18;
      const rot = (Math.random() - 0.5) * 50;

      p.animate(
        [
          { transform: 'translate(-50%,-50%) scale(0.35) rotate(0deg)', opacity: 1 },
          {
            transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1.15) rotate(${rot}deg)`,
            opacity: 0,
          },
        ],
        { duration: 750 + Math.random() * 280, easing: 'cubic-bezier(.16,.84,.44,1)' }
      ).onfinish = () => p.remove();
    }
  };

  const handleLikeButtonClick = () => {
    if (!currentUser) return;
    const nextLiked = !isLiked;
    setLikePopping(true);
    window.setTimeout(() => setLikePopping(false), 280);
    if (nextLiked) spawnHeartBurst();
    onToggleLike?.(targetKey, false);
  };

  const triggerSingleAvatarTap = () => {
    const av = avatarRef.current;
    if (av) {
      for (let i = 0; i < 12; i++) {
        const s = document.createElement('span');
        s.className = 'sp-spark';
        s.textContent = ['🌟', '🎓', '✨'][i % 3];
        av.appendChild(s);
        const a = (i / 12) * 6.283;
        const d = 70 + Math.random() * 50;
        s.animate(
          [
            { transform: 'translate(-50%,-50%) scale(.4)', opacity: 1 },
            {
              transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d}px)) scale(1.2)`,
              opacity: 0,
            },
          ],
          { duration: 900, easing: 'ease-out' }
        ).onfinish = () => s.remove();
      }
    }
    if (photoUrl && !imgFailed) setPfpOpen(true);
  };

  const handleAvatarTap = () => {
    const now = Date.now();
    if (now - lastAvatarTapRef.current < 280) {
      if (singleTapTimerRef.current) {
        clearTimeout(singleTapTimerRef.current);
        singleTapTimerRef.current = null;
      }
      lastAvatarTapRef.current = 0;

      if (currentUser) {
        setBigHeartKey((k) => k + 1);
        setLikePopping(true);
        window.setTimeout(() => setLikePopping(false), 280);
        spawnHeartBurst();
        if (!isLiked) onToggleLike?.(targetKey, true);
      }
      return;
    }

    lastAvatarTapRef.current = now;
    if (singleTapTimerRef.current) clearTimeout(singleTapTimerRef.current);
    singleTapTimerRef.current = window.setTimeout(() => {
      singleTapTimerRef.current = null;
      triggerSingleAvatarTap();
    }, 260);
  };

  const handleVibeClick = (e, key, emoji) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx0 = rect.left + rect.width / 2;
    const cy0 = rect.top + rect.height / 2;
    const pool = [emoji, '✨', '🌟', '✦', emoji];

    for (let i = 0; i < 16; i++) {
      const p = document.createElement('span');
      p.className = 'sp-particle';
      p.textContent = pool[i % pool.length];
      p.style.left = `${cx0}px`;
      p.style.top = `${cy0}px`;
      document.body.appendChild(p);
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
      const dist = 90 + Math.random() * 150;
      const dx = Math.cos(angle) * dist + (Math.random() - 0.5) * 60;
      const dy = Math.sin(angle) * dist - 30;
      const rot = (Math.random() - 0.5) * 80;
      p.animate(
        [
          { transform: 'translate(-50%,-50%) scale(.4) rotate(0deg)', opacity: 1 },
          {
            transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1.25) rotate(${rot}deg)`,
            opacity: 0,
          },
        ],
        { duration: 950 + Math.random() * 450, easing: 'cubic-bezier(.16,.84,.44,1)' }
      ).onfinish = () => p.remove();
    }

    const list = vibeMessagesMap[key] || ['Forever grateful for your guidance 🙏'];
    const stepIdx = vibeStepRef.current[key] || 0;
    setVibeMessage(list[stepIdx % list.length]);
    vibeStepRef.current[key] = stepIdx + 1;
    setVibeMsgKey((k) => k + 1);

    setPoppedKey(key);
    window.setTimeout(() => setPoppedKey(null), 260);
    onSendVibe?.(targetKey, key);
  };

  const handleSelectComposerMode = (mode) => {
    setComposerFeedback(null);
    flushSync(() => {
      setComposerMode(mode);
    });
    if (mode === 'note') noteInputRef.current?.focus();
    else if (mode === 'nickname') nickInputRef.current?.focus();
    else if (mode === 'message') msgInputRef.current?.focus();
  };

  const handleSendMessageSubmit = async (e) => {
    e.preventDefault();
    const trimmed = messageText.trim();
    if (!currentUser || !trimmed || sendingMessage) return;

    setSendingMessage(true);
    setComposerFeedback(null);
    try {
      await onSendMessage?.(targetKey, trimmed);
      setMessageText('');
      setComposerFeedback({
        type: 'ok',
        text: `Private message sent to ${fullName}'s Inbox! 📩`,
      });
    } catch (err) {
      setComposerFeedback({
        type: 'err',
        text: err?.message || 'Could not send message.',
      });
    } finally {
      setSendingMessage(false);
    }
  };

  const handleNicknameSubmit = async (e) => {
    e.preventDefault();
    const trimmed = nicknameInput.trim();
    const reason = titleReason.replace(/\s+/g, ' ').trim().slice(0, TITLE_REASON_MAX);
    if (!currentUser || !trimmed || savingNickname) return;

    setSavingNickname(true);
    setComposerFeedback(null);
    try {
      await onAddNickname?.(targetKey, trimmed, reason);
      setNicknameInput('');
      setTitleReason('');
      setComposerFeedback({
        type: 'ok',
        text: reason
          ? 'Title and its story added to mentor wall! 🏅'
          : 'Title added to mentor wall! 🏅',
      });
    } catch (err) {
      setComposerFeedback({
        type: 'err',
        text: err?.message || 'Could not add title.',
      });
    } finally {
      setSavingNickname(false);
    }
  };

  const handleAddTarif = async (e) => {
    e.preventDefault();
    const trimmed = noteText.trim();
    if (!currentUser || !trimmed || savingNote) return;

    setSavingNote(true);
    setComposerFeedback(null);
    try {
      await onAddNote?.(targetKey, trimmed);
      setNoteText('');
      setComposerFeedback({ type: 'ok', text: 'Tarif posted for everyone to see! 💐' });
    } catch (err) {
      setComposerFeedback({
        type: 'err',
        text: err?.message || 'Could not post tarif.',
      });
    } finally {
      setSavingNote(false);
    }
  };

  const { shortName, fullName } = formatTeacherHonorific(teacher);
  const photoUrl = getPhotoUrl(teacher);
  const designation = clean(teacher.designation) || 'Faculty · JNV Varanasi';
  const subject = clean(teacher.subject) || 'Mentor';
  const house = clean(teacher.house) || 'JNV';
  const isViewingSelf = Boolean(currentUser && String(currentUser.id) === String(targetKey));
  const insta = parseInstagram(teacher.instagram);

  const pfpOrbitEmoji = clean(teacher['pfp emoji']) || '🎓';
  const quoteEmoji = clean(teacher.qt_emoji) || '🌟';

  const bioLines = clean(teacher.bio)
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const aboutBrief = clean(teacher.about_brief);
  const dialogue = clean(teacher.signature_dialogue);
  const philosophy = clean(teacher.teaching_philosophy);
  const topics = splitItems(teacher.favourite_topic, true);

  const favBook = clean(teacher.favourite_book);
  const favMovie = clean(teacher.favourite_movie);
  const favSong = clean(teacher.favourite_song);
  const favQuote = clean(teacher.favourite_quote).replace(/^[“"]|[”"]$/g, '');
  const hiddenTalent = clean(teacher.hidden_talent);

  const batchMemory = clean(teacher.memorable_batch_moment);
  const messageToBatch = clean(teacher.message_to_batch);

  const hasMentorship = Boolean(dialogue || philosophy || topics.length > 0);
  const hasFavTiles = Boolean(favBook || favMovie || favSong);
  const hasSongSection = Boolean(favSong || ytVideoId);
  const hasFavourites = hasFavTiles || hasSongSection || Boolean(favQuote || hiddenTalent);
  const hasMemories = Boolean(batchMemory || messageToBatch);

  let secCounter = 0;
  const nextSecNum = () => String(++secCounter).padStart(2, '0');

  const kicker = ['JNV Varanasi', subject !== 'Mentor' ? subject : designation].filter(Boolean).join(' · ');
  const fallbackYtUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${songLabel} song`)}`;
  const directYtUrl = clean(teacher.yt_link) || fallbackYtUrl;
  const topUserPfp = currentUser && !topPfpBad ? getPhotoUrl(currentUser) : null;

  return (
    <div className="sp-page sp-teacher-page" data-sp-theme={theme}>
      <i className="sp-pg" style={{ width: `${progress}%` }} />

      {/* Top Navigation Bar */}
      <div className="sp-top-bar">
        <button type="button" className="sp-pill-btn" onClick={onBack} aria-label="Back">
          ← Back
        </button>

        {total > 1 && (
          <div className="sp-switcher">
            <button
              type="button"
              className="sp-step-btn"
              onClick={() => onStep(-1)}
              aria-label="Previous teacher"
            >
              ‹
            </button>
            <span>
              {index + 1} / {total}
            </span>
            <button
              type="button"
              className="sp-step-btn"
              onClick={() => onStep(1)}
              aria-label="Next teacher"
            >
              ›
            </button>
          </div>
        )}

        <div className="sp-right-actions">
          <button
            type="button"
            className="sp-tg"
            onClick={onToggleTheme}
            aria-label="Switch day and night theme"
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            <span>{theme === 'dark' ? '☀️' : '🌙'}</span>
          </button>

          {currentUser ? (
            <div className="sp-user-wrap" ref={userMenuRef}>
              <button
                type="button"
                className={`sp-pfp-btn ${userMenuOpen ? 'open' : ''}`}
                onClick={() => setUserMenuOpen((o) => !o)}
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                aria-label={`${currentUser.name} account menu`}
                title={currentUser.name}
              >
                {topUserPfp ? (
                  <img
                    src={topUserPfp}
                    alt={currentUser.name}
                    onError={() => setTopPfpBad(true)}
                  />
                ) : (
                  <span>{currentUser.name.charAt(0).toUpperCase()}</span>
                )}
                <i className="sp-pfp-dot" aria-hidden="true" />
              </button>

              {userMenuOpen && (
                <div className="sp-dropdown" role="menu">
                  <div className="sp-dd-head">
                    <div className="sp-dd-av">
                      {topUserPfp ? (
                        <img src={topUserPfp} alt="" />
                      ) : (
                        <span>{currentUser.name.charAt(0).toUpperCase()}</span>
                      )}
                    </div>
                    <div className="sp-dd-info">
                      <strong>{currentUser.name}</strong>
                      <small>
                        {currentUser.isTeacher
                          ? currentUser.subject || 'Faculty · JNV Varanasi'
                          : [
                              currentUser.house ? `${currentUser.house} House` : '',
                              currentUser.section ? `XII ${currentUser.section}` : '',
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                      </small>
                    </div>
                  </div>

                  <div className="sp-dd-list">
                    <button
                      type="button"
                      role="menuitem"
                      className="sp-dd-item"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onOpenMyProfile?.();
                      }}
                    >
                      <span className="sp-dd-ico">✨</span>
                      <span className="sp-dd-txt">
                        <b>{currentUser.isTeacher ? 'My Mentor Page' : 'My Cosmic Profile'}</b>
                        <small>Open your yearbook page</small>
                      </span>
                      <span className="sp-dd-arr">›</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      className="sp-dd-item"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onOpenVault?.(currentUser.isTeacher ? 'edit' : '');
                      }}
                    >
                      <span className="sp-dd-ico">✍️</span>
                      <span className="sp-dd-txt">
                        <b>Write &amp; Edit Studio</b>
                        <small>
                          {currentUser.isTeacher
                            ? 'Edit your mentor card'
                            : 'Edit card, post story/art, confessions & feed'}
                        </small>
                      </span>
                      <span className="sp-dd-arr">›</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      className="sp-dd-item"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onOpenExclusive?.();
                      }}
                    >
                      <span className="sp-dd-ico">✨</span>
                      <span className="sp-dd-txt">
                        <b>Exclusive Insights</b>
                        <small>Batch Wrapped, Maggi index &amp; similarity</small>
                      </span>
                      <span className="sp-dd-arr">›</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      className="sp-dd-item"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onOpenInbox?.();
                      }}
                    >
                      <span className="sp-dd-ico">📩</span>
                      <span className="sp-dd-txt">
                        <b>Inbox{unreadInboxCount > 0 ? ` (${unreadInboxCount})` : ''}</b>
                        <small>Messages, likes, birthdays &amp; news</small>
                      </span>
                      <span className="sp-dd-arr">›</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      className="sp-dd-item"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onOpenPeople?.();
                      }}
                    >
                      <span className="sp-dd-ico">🎓</span>
                      <span className="sp-dd-txt">
                        <b>Teachers &amp; Classmates</b>
                        <small>Browse everyone in the batch</small>
                      </span>
                      <span className="sp-dd-arr">›</span>
                    </button>
                  </div>

                  <div className="sp-dd-foot">
                    <button
                      type="button"
                      role="menuitem"
                      className="sp-dd-item sp-dd-out"
                      onClick={() => {
                        setUserMenuOpen(false);
                        onLogout?.();
                      }}
                    >
                      <span className="sp-dd-ico">🚪</span>
                      <span className="sp-dd-txt">
                        <b>Log Out</b>
                        <small>Sign out of {currentUser.name.split(' ')[0]}</small>
                      </span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button type="button" className="sp-pill-btn sp-login-pill" onClick={onOpenLogin}>
              Login
            </button>
          )}
        </div>
      </div>

      <canvas ref={canvasRef} className="sp-sky" />
      <div className="sp-orb sp-o1" />
      <div className="sp-orb sp-o2" />

      <main className="sp-main">
        {/* Hero */}
        <header className="sp-hero">
          <div
            ref={avatarRef}
            className="sp-av"
            role="button"
            tabIndex={0}
            title={
              currentUser
                ? 'Tap to view photo · Double-tap to appreciate ❤️'
                : photoUrl && !imgFailed
                  ? 'Tap to view photo ✨'
                  : 'Tap for sparkles ✨'
            }
            aria-label={`Tap or double-tap ${fullName}'s avatar`}
            onClick={handleAvatarTap}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                triggerSingleAvatarTap();
              }
            }}
          >
            <div className="sp-orbit" aria-hidden="true">
              <span className="sp-orbit-em">{pfpOrbitEmoji}</span>
            </div>
            <div className="sp-ring" />
            <div className="sp-face">
              <span>{getInitials(fullName)}</span>
              {photoUrl && !imgFailed && (
                <img src={photoUrl} alt={fullName} onError={() => setImgFailed(true)} />
              )}
            </div>

            {bigHeartKey > 0 && (
              <div key={bigHeartKey} className="sp-big-heart" aria-hidden="true">
                <svg width="72" height="72" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
              </div>
            )}

            <div className="sp-hb">🎓</div>
          </div>

          <span className="sp-mentor-badge">★ Guiding Mentor · JNV Varanasi</span>
          <p className="sp-kick">{kicker}</p>
          <h1>{shortName}</h1>
          <p className="sp-teacher-fullname">{fullName}</p>

          {(insta || currentUser) && (
            <div className="sp-hero-actions">
              {insta && (
                <a className="sp-ig" href={insta.url} target="_blank" rel="noopener noreferrer">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r=".7" fill="currentColor" />
                  </svg>
                  {insta.handle}
                </a>
              )}

              {currentUser && (
                <button
                  ref={likeBtnRef}
                  type="button"
                  className={`sp-like-btn ${isLiked ? 'liked' : ''} ${likePopping ? 'pop' : ''}`}
                  onClick={handleLikeButtonClick}
                  aria-pressed={isLiked}
                  aria-label={isLiked ? `Unlike ${fullName}'s profile` : `Appreciate ${fullName}'s profile`}
                >
                  {isLiked ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  ) : (
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                  )}
                  <span>{likeCount}</span>
                </button>
              )}
            </div>
          )}

          <p className="sp-cue">scroll ↓</p>
        </header>

        {/* 01: Brief Description & Faculty Identity */}
        <section className="rv">
          <h2>
            <b>{nextSecNum()}</b>About {shortName}
          </h2>

          {(bioLines.length > 0 || aboutBrief) && (
            <div className="sp-card sp-bio">
              {bioLines.length > 0 && (
                <ReadMoreText text={bioLines[0]} maxWords={60} className="sp-hand" />
              )}
              {bioLines.slice(1).map((line, idx) => (
                <React.Fragment key={idx}>
                  <p className="sp-sep">✦</p>
                  <ReadMoreText text={line} maxWords={60} className="sp-serif" />
                </React.Fragment>
              ))}
              {aboutBrief && (
                <>
                  {bioLines.length > 0 && <p className="sp-sep">✦</p>}
                  <ReadMoreText text={aboutBrief} maxWords={60} className="sp-about-prose" />
                </>
              )}
            </div>
          )}

          <div className="sp-grid">
            <div className="sp-card sp-tile">
              <em>📚</em>
              <small>Subject</small>
              <strong>{subject}</strong>
            </div>
            <div className="sp-card sp-tile">
              <em>🎓</em>
              <small>Role</small>
              <strong>{designation.split('·')[0].trim() || 'Faculty'}</strong>
            </div>
            <div className="sp-card sp-tile">
              <em>🏔️</em>
              <small>House</small>
              <strong>{house}</strong>
            </div>
            <div className="sp-card sp-tile">
              <em>✨</em>
              <small>Batch</small>
              <strong>2025–27</strong>
            </div>
          </div>
        </section>

        {/* 02: Classroom & Mentorship */}
        {hasMentorship && (
          <section className="rv">
            <h2>
              <b>{nextSecNum()}</b>Classroom &amp; Mentorship
            </h2>

            {(dialogue || topics.length > 0) && (
              <div className="sp-card">
                {dialogue && (
                  <>
                    <span className="sp-lb">Iconic Classroom Dialogue</span>
                    <div className="sp-dialogue-box">“{dialogue}”</div>
                  </>
                )}
                {topics.length > 0 && (
                  <>
                    <span
                      className="sp-lb"
                      style={dialogue ? { marginTop: 16 } : undefined}
                    >
                      Favourite Topics to Teach
                    </span>
                    <div className="sp-chips">
                      {topics.map((t, i) => (
                        <span className="sp-chip sp-gold" key={i}>
                          📘 {t}
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}

            {philosophy && (
              <div className="sp-cosmic-card sp-goal-card">
                <svg className="sp-goal-bg" viewBox="0 0 140 120" fill="none" aria-hidden="true">
                  <circle
                    cx="105"
                    cy="42"
                    r="24"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                    opacity=".35"
                  />
                  <circle cx="105" cy="42" r="4.5" fill="currentColor" opacity=".35" />
                  <circle cx="76" cy="70" r="2.5" fill="currentColor" opacity=".3" />
                  <circle cx="44" cy="102" r="3.5" fill="currentColor" opacity=".3" />
                  <line
                    x1="44"
                    y1="102"
                    x2="105"
                    y2="42"
                    stroke="currentColor"
                    strokeWidth="1"
                    opacity=".28"
                  />
                </svg>
                <div className="sp-goal-top">
                  <span className="sp-goal-pill">
                    <i />
                    TEACHING MANTRA
                  </span>
                  <span className="sp-goal-code">&lt;mentor.inspire /&gt;</span>
                </div>
                <h3 className="sp-goal-title">{philosophy}</h3>
                <p className="sp-goal-desc">
                  Lessons that stay with Navodayans long after the final exam bell rings.
                </p>
              </div>
            )}
          </section>
        )}

        {/* Mentor Wisdom Terminal */}
        <div className="sp-term rv" ref={termRef}>
          <div className="sp-bar">
            <i style={{ background: '#ff5f57' }} />
            <i style={{ background: '#febc2e' }} />
            <i style={{ background: '#28c840' }} />
          </div>
          <pre>
            <span className="k">const</span> mentor = {'{\n'}
            {'  '}name: <span className="s">"{fullName}"</span>,{'\n'}
            {'  '}wisdom:{' '}
            <span className="s">
              "{typedMantra}
              <span className="sp-cur" />"
            </span>
            ,{'\n'}
            {'  '}campus: <span className="s">"JNV Varanasi · Batch 2025–27 ✨"</span>
            {'\n'}
            {'}'};
          </pre>
        </div>

        {/* 03: Beyond the Blackboard (Favourites & Hidden Talent) */}
        {hasFavourites && (
          <section className="rv">
            <h2>
              <b>{nextSecNum()}</b>Beyond the Blackboard
            </h2>

            {hasFavTiles && (
              <div
                className="sp-fav"
                style={{
                  gridTemplateColumns: `repeat(${[favBook, favMovie, favSong].filter(Boolean).length}, 1fr)`,
                }}
              >
                {favBook && (
                  <div className="sp-card sp-tile">
                    <em>📕</em>
                    <small>Book</small>
                    <strong>{favBook}</strong>
                  </div>
                )}
                {favMovie && (
                  <div className="sp-card sp-tile">
                    <em>🎞️</em>
                    <small>Movie</small>
                    <strong>{favMovie}</strong>
                  </div>
                )}
                {favSong && (
                  <div className="sp-card sp-tile">
                    <em>🎵</em>
                    <small>Song</small>
                    <strong>{favSong}</strong>
                  </div>
                )}
              </div>
            )}

            {hasSongSection && (
              <div className={`sp-cosmic-card sp-song-card ${isPlaying ? 'playing' : ''}`}>
                <div className="sp-song-main">
                  <div className="sp-song-art">
                    <div className="sp-song-art-in">✨</div>
                  </div>
                  <div className="sp-song-info">
                    <div className="sp-song-eyebrow">MENTOR’S CHOICE • FAV SONG</div>
                    <div className="sp-song-title">{songLabel}</div>
                    <div className="sp-song-sub">
                      {songStatus || `Paused • ${songLabel}`}
                      {' · '}
                      <a href={directYtUrl} target="_blank" rel="noopener noreferrer">
                        YouTube ↗
                      </a>
                    </div>
                  </div>
                  <div className="sp-song-ctrl">
                    <div className="sp-eq" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                      <span />
                    </div>
                    <button
                      className="sp-play-btn"
                      type="button"
                      onClick={handleTogglePlay}
                      aria-label={`Play or pause ${songLabel}`}
                    >
                      {isPlaying ? (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M7 5h3.5v14H7zm6.5 0H17v14h-3.5z" />
                        </svg>
                      ) : (
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M8 5.5v13l11-6.5z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>
                <div className="sp-song-bar-row">
                  <span className="sp-song-time">{fmtTime(songPos)}</span>
                  <div
                    className="sp-song-track"
                    role="slider"
                    aria-label="Song progress"
                    aria-valuenow={Math.round(songPos)}
                    tabIndex={0}
                    onClick={handleTrackSeek}
                  >
                    <div
                      className="sp-song-fill"
                      style={{
                        width: `${Math.min(100, Math.max(0, (songPos / Math.max(1, songDur)) * 100))}%`,
                      }}
                    />
                  </div>
                  <span className="sp-song-time tot">{fmtTime(songDur)}</span>
                </div>
                {ytVideoId && (
                  <div className="sp-yt-hidden">
                    <div id="sp-yt-player" />
                  </div>
                )}
              </div>
            )}

            {favQuote && (
              <div className="sp-card sp-bloom rv">
                <div className="sp-fl">{quoteEmoji}</div>
                <p>“{favQuote}”</p>
                <small>— words to live by</small>
              </div>
            )}

            {hiddenTalent && (
              <div
                className={`sp-flip ${flipped ? 'on' : ''}`}
                tabIndex={0}
                role="button"
                aria-label="Tap to reveal outside the classroom"
                onClick={() => setFlipped((f) => !f)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setFlipped((f) => !f);
                  }
                }}
              >
                <div className="sp-fi">
                  <div className="sp-fr">
                    🤫 Outside the classroom?
                    <small>tap to reveal</small>
                  </div>
                  <div className="sp-bk">{hiddenTalent}</div>
                </div>
              </div>
            )}
          </section>
        )}

        {/* 04: Memories & Message for Batch 2025–27 */}
        {hasMemories && (
          <section className="rv">
            <h2>
              <b>{nextSecNum()}</b>Words for Batch 2025–27
            </h2>
            <div className="sp-tl">
              {batchMemory && (
                <div className="sp-card sp-it">
                  <h3>Unforgettable Memory with Our Batch</h3>
                  <ReadMoreText text={batchMemory} maxWords={60} />
                </div>
              )}

              {messageToBatch && (
                <div className="sp-card sp-it">
                  <h3>Blessings &amp; Farewell Note</h3>
                  <ReadMoreText text={messageToBatch} maxWords={60} />
                </div>
              )}
            </div>
          </section>
        )}

        {/* Affectionate Titles given by Students */}
        {teacherTitles.length > 0 && (
          <section className="rv">
            <h2>
              <b>{nextSecNum()}</b>Titles Given by Students
            </h2>

            <div className="sp-nick-wrap">
              {titleStories.length > 0 && (
                <div className="sp-nick-stories">
                  {titleStories.map((n, i) => {
                    const sky = pickSky(n.id);
                    return (
                      <article className="sp-card sp-nick-item" key={n.id}>
                        <div className="sp-nick-head">
                          <h3 className="sp-nick-name">{n.nickname}</h3>
                          <svg className="sp-nick-sky" viewBox="0 0 150 90" aria-hidden="true">
                            <polyline points={sky.pts.map((p) => p.join(',')).join(' ')} />
                            {sky.pts.map(([x, y], k) =>
                              sky.big.includes(k) ? (
                                <path
                                  key={k}
                                  className="sp-nick-spark"
                                  d={sparklePath(x, y)}
                                  style={{ animationDelay: `${(i + k) * 0.8}s` }}
                                />
                              ) : (
                                <circle key={k} cx={x} cy={y} r="1.9" />
                              )
                            )}
                          </svg>
                        </div>

                        <span className="sp-nick-rule" aria-hidden="true" />
                        <p className="sp-nick-why">{clean(n.reason)}</p>

                        {isAdmin && (
                          <div className="sp-nick-admin">
                            <span>
                              {n.authorName ? (
                                <>
                                  Given by <b>{n.authorName}</b>
                                </>
                              ) : (
                                'Anonymous'
                              )}
                            </span>
                            <button
                              type="button"
                              className="sp-nick-del"
                              onClick={() => onDeleteNickname?.(n.id)}
                              aria-label={`Delete title ${n.nickname}`}
                              title="Remove title"
                            >
                              ×
                            </button>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              )}

              {titlePlain.length > 0 && (
                <div className="sp-card sp-nick-card">
                  <div className="sp-nick-list">
                    {titlePlain.map((n) => (
                      <span className="sp-nick-chip" key={n.id}>
                        <span>🏅 {n.nickname}</span>
                        {isAdmin && n.authorName && (
                          <small className="sp-nick-by">by {n.authorName}</small>
                        )}
                        {isAdmin && (
                          <button
                            type="button"
                            className="sp-nick-del"
                            onClick={() => onDeleteNickname?.(n.id)}
                            aria-label={`Delete title ${n.nickname}`}
                            title="Remove title"
                          >
                            ×
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Students Ki Taraf Se Tarif (Auto-collected + Live Student Tributes) */}
        <section className="rv">
          <h2>
            <b>{nextSecNum()}</b>Students Ki Taraf Se Tarif
          </h2>

          {studentShoutouts.length > 0 && (
            <div className="sp-card sp-tarif-highlight">
              <span className="sp-lb">🌟 Chosen as Favourite Mentor by</span>
              <div className="sp-chips" style={{ marginBottom: 10 }}>
                {studentShoutouts.map((s) => (
                  <span className="sp-chip sp-gold" key={s.id}>
                    🎓 {s.studentName}
                    {s.house ? ` (${s.house})` : ''}
                  </span>
                ))}
              </div>
              {studentShoutouts
                .filter((s) => s.reason && !/^(none|i don't know)$/i.test(s.reason))
                .map((s) => (
                  <div className="sp-tarif-quote" key={`q-${s.id}`}>
                    <ReadMoreText text={s.reason} maxWords={60} prefix="“" suffix="”" />
                    <small>— {s.studentName}</small>
                  </div>
                ))}
            </div>
          )}

          {!composerOpen ? (
            <div className="sp-pen-row" style={{ marginTop: studentShoutouts.length > 0 ? 14 : 0 }}>
              <button
                type="button"
                className="sp-pen-btn"
                onClick={() => {
                  setComposerOpen(true);
                  setComposerMode('note');
                  setComposerFeedback(null);
                }}
                aria-label="Write a tarif or title for this teacher"
                title="Write a tarif or title"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
              </button>
              {!isViewingSelf && (
                <button
                  type="button"
                  className="sp-pill-btn sp-msg-quick-btn"
                  onClick={() => {
                    setComposerOpen(true);
                    setComposerMode('message');
                    setComposerFeedback(null);
                  }}
                >
                  💬 Message {shortName}
                </button>
              )}
            </div>
          ) : currentUser ? (
            <div className="sp-card sp-note-form" style={{ marginTop: 12 }}>
              <div className="sp-composer-head">
                <span className="sp-lb" style={{ marginBottom: 0 }}>
                  Writing as {currentUser.qt_emoji || '✨'} {currentUser.name}
                </span>
                <button
                  type="button"
                  className="sp-composer-close"
                  onClick={() => {
                    setComposerOpen(false);
                    setComposerMode(null);
                    setComposerFeedback(null);
                  }}
                  aria-label="Close"
                >
                  ✕
                </button>
              </div>

              <div
                className={`sp-mode-tabs ${!isViewingSelf ? 'sp-mode-tabs-3' : ''}`}
                role="group"
                aria-label="Choose Tarif, Title, or Direct Message"
              >
                <button
                  type="button"
                  className={`sp-mode-btn ${composerMode === 'note' ? 'on' : ''}`}
                  onClick={() => handleSelectComposerMode('note')}
                >
                  Write Tarif 💐
                </button>
                <button
                  type="button"
                  className={`sp-mode-btn ${composerMode === 'nickname' ? 'on' : ''}`}
                  onClick={() => handleSelectComposerMode('nickname')}
                >
                  Give Title 🏅
                </button>
                {!isViewingSelf && (
                  <button
                    type="button"
                    className={`sp-mode-btn ${composerMode === 'message' ? 'on' : ''}`}
                    onClick={() => handleSelectComposerMode('message')}
                  >
                    💬 Message
                  </button>
                )}
              </div>

              {composerMode === 'note' && (
                <form className="sp-composer-body" onSubmit={handleAddTarif}>
                  <textarea
                    ref={noteInputRef}
                    rows={3}
                    autoFocus
                    className="sp-note-input"
                    placeholder={`Write your appreciation, favorite memory, or tarif for ${fullName}…`}
                    value={noteText}
                    onChange={(e) => {
                      setNoteText(e.target.value);
                      if (composerFeedback) setComposerFeedback(null);
                    }}
                  />
                  <button
                    type="submit"
                    className="sp-pill-btn sp-post-btn"
                    disabled={savingNote || !noteText.trim()}
                  >
                    {savingNote ? 'Posting…' : 'Post Tarif 💐'}
                  </button>
                </form>
              )}

              {composerMode === 'nickname' && (
                <form className="sp-composer-body" onSubmit={handleNicknameSubmit}>
                  <small className="sp-anon-hint">
                    Give an affectionate title (e.g. "Physics Wizard", "Best Mentor")
                  </small>

                  <div className="sp-field">
                    <div className="sp-field-row">
                      <label className="sp-field-lb" htmlFor="tp-title-name">
                        Title
                      </label>
                    </div>
                    <input
                      id="tp-title-name"
                      ref={nickInputRef}
                      type="text"
                      maxLength={40}
                      autoFocus
                      className="sp-note-input sp-nick-input"
                      placeholder={`Give ${fullName} a title…`}
                      value={nicknameInput}
                      onChange={(e) => {
                        setNicknameInput(e.target.value);
                        if (composerFeedback) setComposerFeedback(null);
                      }}
                    />
                  </div>

                  <div className="sp-field">
                    <div className="sp-field-row">
                      <label className="sp-field-lb" htmlFor="tp-title-reason">
                        Why this title? <em>optional</em>
                      </label>
                      <span
                        className={`sp-field-count ${
                          TITLE_REASON_MAX - titleReason.length <= 20 ? 'warn' : ''
                        }`}
                      >
                        {titleReason.length}/{TITLE_REASON_MAX}
                      </span>
                    </div>
                    <textarea
                      id="tp-title-reason"
                      rows={3}
                      maxLength={TITLE_REASON_MAX}
                      className="sp-note-input sp-nick-reason-input"
                      placeholder="Share the classroom memory or reason behind this title…"
                      value={titleReason}
                      onChange={(e) => {
                        setTitleReason(e.target.value);
                        if (composerFeedback) setComposerFeedback(null);
                      }}
                    />
                  </div>

                  <button
                    type="submit"
                    className="sp-pill-btn sp-post-btn"
                    disabled={savingNickname || !nicknameInput.trim()}
                  >
                    {savingNickname ? 'Posting…' : 'Post Title 🏅'}
                  </button>
                </form>
              )}

              {composerMode === 'message' && !isViewingSelf && (
                <form className="sp-composer-body" onSubmit={handleSendMessageSubmit}>
                  <small className="sp-anon-hint">
                    Private message — delivered straight to {fullName}’s Inbox
                  </small>
                  <textarea
                    ref={msgInputRef}
                    rows={3}
                    maxLength={1000}
                    autoFocus
                    className="sp-note-input"
                    placeholder={`Write a personal message for ${fullName}…`}
                    value={messageText}
                    onChange={(e) => {
                      setMessageText(e.target.value);
                      if (composerFeedback) setComposerFeedback(null);
                    }}
                  />
                  <button
                    type="submit"
                    className="sp-pill-btn sp-post-btn"
                    disabled={sendingMessage || !messageText.trim()}
                  >
                    {sendingMessage ? 'Sending…' : `Send to Inbox 📩`}
                  </button>
                </form>
              )}

              {composerFeedback && (
                <p
                  className={`sp-nick-msg ${composerFeedback.type === 'err' ? 'err' : 'ok'}`}
                  role="status"
                >
                  {composerFeedback.text}
                </p>
              )}
            </div>
          ) : (
            <div className="sp-card" style={{ textAlign: 'center', position: 'relative', marginTop: 12 }}>
              <button
                type="button"
                className="sp-composer-close"
                style={{ position: 'absolute', top: 12, right: 14 }}
                onClick={() => setComposerOpen(false)}
                aria-label="Close"
              >
                ✕
              </button>
              <small style={{ display: 'block', padding: '4px 18px' }}>
                Log in with your batch password to write a tarif or tribute for {fullName}
              </small>
              <button
                type="button"
                className="sp-pill-btn"
                style={{ marginTop: 10 }}
                onClick={onOpenLogin}
              >
                Login
              </button>
            </div>
          )}

          {teacherTarifs.map((n) => {
            const canDelete =
              currentUser &&
              (String(currentUser.id) === String(n.authorId) ||
                String(currentUser.id) === targetKey ||
                isAdmin);
            return (
              <div className="sp-card" key={n.id} style={{ marginTop: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="sp-lb" style={{ marginBottom: 4 }}>
                    {n.emoji} {n.author}
                  </span>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => onDeleteNote?.(n.id)}
                      aria-label="Delete tarif"
                      style={{
                        background: 'none',
                        border: 0,
                        color: 'var(--mut)',
                        cursor: 'pointer',
                        fontSize: 12,
                      }}
                    >
                      Delete
                    </button>
                  )}
                </div>
                <ReadMoreText
                  text={n.text}
                  maxWords={60}
                  style={{ margin: 0, whiteSpace: 'pre-line' }}
                />
              </div>
            );
          })}
        </section>

        {/* Send Respect & Gratitude Wall */}
        <section className="rv">
          <div className="sp-cosmic-card sp-vibes-card">
            <div className="sp-vibes-kick">{nextSecNum()} // GRATITUDE WALL</div>
            <h3 className="sp-vibes-title">Send Respect to {shortName}</h3>
            <p className="sp-vibes-sub">Tap to shower gratitude &amp; warm wishes from the batch</p>
            <div className="sp-vibes-grid">
              {[
                { k: 'heart', em: '🙏' },
                { k: 'sparkle', em: '🌟' },
                { k: 'rocket', em: '🚀' },
                { k: 'noodle', em: '☕' },
              ].map((btn) => (
                <button
                  key={btn.k}
                  className={`sp-vibe-btn ${poppedKey === btn.k ? 'pop' : ''}`}
                  type="button"
                  data-k={btn.k}
                  onClick={(e) => handleVibeClick(e, btn.k, btn.em)}
                >
                  <span className="sp-vibe-em">{btn.em}</span>
                  <span className="sp-vibe-num">{vibeCounts[btn.k] || 0}</span>
                </button>
              ))}
            </div>
            {vibeMessage && (
              <p key={vibeMsgKey} className="sp-vibe-msg">
                {vibeMessage}
              </p>
            )}
          </div>
        </section>

        {/* Footer */}
        <footer className="sp-footer">
          {insta && (
            <a
              className="sp-ig sp-ig-foot"
              href={insta.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${fullName} on Instagram`}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r=".7" fill="currentColor" />
              </svg>
              {insta.handle}
            </a>
          )}

          <div>
            With gratitude &amp; respect for {shortName}
            <br />
            JNV Varanasi · Batch 2025–27 ✨
          </div>

          <div className="sp-foot-nav">
            {total > 1 && (
              <button type="button" className="sp-pill-btn" onClick={() => onStep(-1)}>
                ← Prev
              </button>
            )}
            <button type="button" className="sp-pill-btn" onClick={onBack}>
              All People
            </button>
            {total > 1 && (
              <button type="button" className="sp-pill-btn" onClick={() => onStep(1)}>
                Next →
              </button>
            )}
          </div>
        </footer>
      </main>

      {/* Full-Size Lightbox Modal */}
      {photoUrl && !imgFailed && (
        <div
          className={`sp-pfp-modal ${pfpOpen ? 'open' : ''}`}
          role="dialog"
          aria-modal="true"
          aria-label={`Full size photo of ${fullName}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setPfpOpen(false);
          }}
        >
          <button
            className="sp-pfp-close"
            type="button"
            aria-label="Close full size photo"
            onClick={() => setPfpOpen(false)}
          >
            ✕
          </button>
          <div className="sp-pfp-box">
            <img className="sp-pfp-full" src={photoUrl} alt={`${fullName} full size`} />
            <p className="sp-pfp-cap">
              {fullName}
              {subject && subject !== 'Mentor' ? ` · ${subject}` : ` · ${designation}`}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
