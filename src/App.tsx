import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, 
  RotateCcw, 
  Info, 
  ShieldCheck, 
  AlertTriangle,
  X,
  Heart,
  Moon,
  Sparkles,
  Award
} from 'lucide-react';

// Weekday meanings and names helper
const weekdayMeanings = [
  "Sunday's child is blithe and merry.",
  "Monday's child is fair of face.",
  "Tuesday's child is full of grace.",
  "Wednesday's child is full of woe (and wisdom).",
  "Thursday's child has far to go.",
  "Friday's child is loving and giving.",
  "Saturday's child works hard for a living."
];

const weekdayNames = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday"
];

// Chinese Zodiac signs with matching emojis
const chineseZodiacSigns = [
  { name: "Monkey", emoji: "🐒" },
  { name: "Rooster", emoji: "🐓" },
  { name: "Dog", emoji: "🐕" },
  { name: "Pig", emoji: "🐖" },
  { name: "Rat", emoji: "🐀" },
  { name: "Ox", emoji: "🐂" },
  { name: "Tiger", emoji: "🐅" },
  { name: "Rabbit", emoji: "🐇" },
  { name: "Dragon", emoji: "🐉" },
  { name: "Snake", emoji: "🐍" },
  { name: "Horse", emoji: "🐎" },
  { name: "Goat", emoji: "🐐" }
];

// Life Path descriptions
const pathData: { [key: number]: { title: string; desc: string } } = {
  1: { title: "The Leader", desc: "Independent, creative, and pioneering. You are meant to lead and innovate." },
  2: { title: "The Peacemaker", desc: "Diplomatic, intuitive, and sensitive. You thrive in partnership and harmony." },
  3: { title: "The Creative", desc: "Expressive, social, and imaginative. You bring joy and communication to the world." },
  4: { title: "The Builder", desc: "Practical, disciplined, and grounded. You are the foundation of any project." },
  5: { title: "The Adventurer", desc: "Versatile, freedom-loving, and curious. You crave change and new experiences." },
  6: { title: "The Nurturer", desc: "Responsible, loving, and protective. You focus on community and family." },
  7: { title: "The Seeker", desc: "Analytical, spiritual, and studious. You seek the hidden truths of life." },
  8: { title: "The Powerhouse", desc: "Ambitious, efficient, and focused on material success and justice." },
  9: { title: "The Humanitarian", desc: "Compassionate, selfless, and generous. You seek to heal the world." }
};

// Help helper to get Zodiac info based on 0-indexed birth month and birth day
function getZodiac(month: number, day: number) {
  const zodiacSigns = [
    { name: 'Capricorn', start: { m: 11, d: 22 }, end: { m: 0, d: 19 }, icon: '🐐', desc: 'Structured & Disciplined' },
    { name: 'Aquarius', start: { m: 0, d: 20 }, end: { m: 1, d: 18 }, icon: '🔮', desc: 'Creative & Philosophical' },
    { name: 'Pisces', start: { m: 1, d: 19 }, end: { m: 2, d: 20 }, icon: '🐟', desc: 'Intuitive & Empathetic' },
    { name: 'Aries', start: { m: 2, d: 21 }, end: { m: 3, d: 19 }, icon: '🐏', desc: 'Dynamic & Courageous' },
    { name: 'Taurus', start: { m: 3, d: 20 }, end: { m: 4, d: 20 }, icon: '🐂', desc: 'Strong & Mindful' },
    { name: 'Gemini', start: { m: 4, d: 21 }, end: { m: 5, d: 20 }, icon: '♊', desc: 'Expressive & Adaptable' },
    { name: 'Cancer', start: { m: 5, d: 21 }, end: { m: 6, d: 22 }, icon: '🦀', desc: 'Caring & Intuitive' },
    { name: 'Leo', start: { m: 6, d: 23 }, end: { m: 7, d: 22 }, icon: '🦁', desc: 'Bold & Passionate' },
    { name: 'Virgo', start: { m: 7, d: 23 }, end: { m: 8, d: 22 }, icon: '🌾', desc: 'Analytical & Reliable' },
    { name: 'Libra', start: { m: 8, d: 23 }, end: { m: 9, d: 22 }, icon: '⚖️', desc: 'Harmonious & Artistic' },
    { name: 'Scorpio', start: { m: 9, d: 23 }, end: { m: 10, d: 21 }, icon: '🦂', desc: 'Dynamic & Resourceful' },
    { name: 'Sagittarius', start: { m: 10, d: 22 }, end: { m: 11, d: 21 }, icon: '🏹', desc: 'Energetic & Optimistic' }
  ];

  const match = zodiacSigns.find(sign => {
    if (sign.name === 'Capricorn') {
      return (month === 11 && day >= 22) || (month === 0 && day <= 19);
    }
    const startOk = (month === sign.start.m && day >= sign.start.d);
    const endOk = (month === sign.end.m && day <= sign.end.d);
    return startOk || endOk;
  });

  return match || zodiacSigns[10]; // default Scorpio
}

// Calculate the single digit Life Path reduction
function calculateLifePath(dateStr: string): number {
  if (!dateStr) return 1;
  let digits = dateStr.replace(/-/g, '');
  while (digits.length > 1) {
    digits = digits.split('').reduce((sum, val) => sum + parseInt(val, 10), 0).toString();
  }
  return parseInt(digits, 10) || 1;
}

interface UserStats {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  nextBirthdayDays: number;
  yearProgressPercent: number;
  estimatedHeartbeats: number;
  zodiac: { name: string; icon: string; desc: string };
  weekdayName: string;
  weekdayRhyme: string;
  chineseZodiacName: string;
  chineseZodiacEmoji: string;
  lifePath: number;
  lifePathTitle: string;
  lifePathDesc: string;
  lifeProgressPercent: number;
  marsAge: number;
}

export default function App() {
  const [dob, setDob] = useState<string>('1994-10-24');
  const [partnerDob, setPartnerDob] = useState<string>('1996-02-14');
  const [isPartnerActive, setIsPartnerActive] = useState<boolean>(false);
  
  const [result, setResult] = useState<UserStats | null>(null);
  const [partnerResult, setPartnerResult] = useState<UserStats | null>(null);
  const [compatibility, setCompatibility] = useState<{
    vibe: string;
    score: number;
    description: string;
  } | null>(null);
  
  const [errorCode, setErrorCode] = useState<'empty' | 'future' | 'partner_empty' | 'partner_future' | null>(null);
  const [isAboutOpen, setIsAboutOpen] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<string>('');

  // Live navbar clock setup
  useEffect(() => {
    setCurrentTime(new Date().toLocaleString());
    const interval = setInterval(() => {
      setCurrentTime(new Date().toLocaleString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Maximum local date today so users can't pick future dates easily
  const todayLocalString = new Date().toISOString().split('T')[0];

  // Helper calculating age details dynamically
  const calculateStatsForDate = (dobValue: string) => {
    if (!dobValue) return null;

    const parts = dobValue.split('-');
    const birthYear = parseInt(parts[0], 10);
    const birthMonth = parseInt(parts[1], 10) - 1; // 0-indexed
    const birthDay = parseInt(parts[2], 10);

    const today = new Date();
    const birthDate = new Date(birthYear, birthMonth, birthDay);

    if (birthDate > today) return null;

    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();
    const currentDay = today.getDate();

    let years = currentYear - birthYear;
    let months = currentMonth - birthMonth;
    let days = currentDay - birthDay;

    if (days < 0) {
      months--;
      // Get days in the previous month of the current month
      const prevMonthDate = new Date(currentYear, currentMonth, 0);
      days += prevMonthDate.getDate();
    }

    if (months < 0) {
      years--;
      months += 12;
    }

    // Calculating total days lived
    const diffTime = Math.abs(today.getTime() - birthDate.getTime());
    const totalDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    // Next birthday countdown
    let nextBirthday = new Date(today.getFullYear(), birthMonth, birthDay);
    if (nextBirthday < today) {
      nextBirthday.setFullYear(today.getFullYear() + 1);
    }
    const nextBdayDiff = nextBirthday.getTime() - today.getTime();
    const nextBirthdayDays = Math.ceil(nextBdayDiff / (1000 * 60 * 60 * 24));

    // Progress bar percent towards next birthday (days since last birthday / 365)
    const totalDaysInYear = 365.25;
    const daysSinceLastBirthday = totalDaysInYear - nextBirthdayDays;
    const yearProgressPercent = Math.min(100, Math.max(0, Math.floor((daysSinceLastBirthday / totalDaysInYear) * 100)));

    // Estimated Heartbeats (assumes average 75 bpm = 108,000 beats per day)
    const estimatedHeartbeats = Math.floor((diffTime / 1000 / 60) * 75);

    // Zodiac details
    const zodiac = getZodiac(birthMonth, birthDay);

    // Weekday Insight
    const localBirthDateForWeekday = new Date(birthYear, birthMonth, birthDay);
    const weekdayIdx = localBirthDateForWeekday.getDay();
    const weekdayName = weekdayNames[weekdayIdx];
    const weekdayRhyme = weekdayMeanings[weekdayIdx];

    // Chinese Zodiac
    const chZodiacIndex = birthYear % 12;
    const chZodiac = chineseZodiacSigns[chZodiacIndex];

    // Life Path
    const lifePath = calculateLifePath(dobValue);
    const lifePathInfo = pathData[lifePath] || { title: "The Seeker", desc: "The path of the seeker." };

    // Life Progress (Based on 90 years)
    const lifeProgressPercent = Number(Math.min(((years / 90) * 100), 100).toFixed(1));

    // Age on Mars: 1.88 Earth years per Martian orbit
    const marsAge = Number((years / 1.88).toFixed(1));

    return {
      years,
      months,
      days,
      totalDays,
      nextBirthdayDays,
      yearProgressPercent,
      estimatedHeartbeats,
      zodiac,
      weekdayName,
      weekdayRhyme,
      chineseZodiacName: chZodiac.name,
      chineseZodiacEmoji: chZodiac.emoji,
      lifePath,
      lifePathTitle: lifePathInfo.title,
      lifePathDesc: lifePathInfo.desc,
      lifeProgressPercent,
      marsAge
    };
  };

  const calculateCompatibility = (path1: number, path2: number) => {
    const diff = Math.abs(path1 - path2);
    let vibe = "Interesting Dynamic";
    let score = 70;

    if (path1 === path2) { vibe = "Mirror Souls"; score = 95; }
    else if (diff === 1 || diff === 2) { vibe = "Complimentary Energy"; score = 88; }
    else if ((path1 + path2) % 2 === 0) { vibe = "Stable Connection"; score = 82; }

    const description = `Your life paths ${path1} and ${path2} create a ${vibe.toLowerCase()} frequency. You likely balance each other out in ways others don't see.`;

    return { vibe, score, description };
  };

  // Perform calculation once on mount for the default value
  useEffect(() => {
    if (dob) {
      const stats = calculateStatsForDate(dob);
      if (stats) {
        setResult(stats);
      }
    }
  }, []);

  const handleCalculate = () => {
    if (!dob) {
      setErrorCode('empty');
      setResult(null);
      return;
    }

    const stats = calculateStatsForDate(dob);
    if (!stats) {
      setErrorCode('future');
      setResult(null);
      return;
    }

    if (isPartnerActive) {
      if (!partnerDob) {
        setErrorCode('partner_empty');
        setPartnerResult(null);
        setCompatibility(null);
        return;
      }
      const partnerStats = calculateStatsForDate(partnerDob);
      if (!partnerStats) {
        setErrorCode('partner_future');
        setPartnerResult(null);
        setCompatibility(null);
        return;
      }

      const comp = calculateCompatibility(stats.lifePath, partnerStats.lifePath);
      setErrorCode(null);
      setResult(stats);
      setPartnerResult(partnerStats);
      setCompatibility(comp);
    } else {
      setErrorCode(null);
      setResult(stats);
      setPartnerResult(null);
      setCompatibility(null);
    }
  };

  const handleReset = () => {
    setDob('');
    setPartnerDob('');
    setResult(null);
    setPartnerResult(null);
    setCompatibility(null);
    setErrorCode(null);
  };

  const formattedHeartbeats = result 
    ? result.estimatedHeartbeats >= 1e9 
      ? `${(result.estimatedHeartbeats / 1e9).toFixed(2)} Billion` 
      : `${(result.estimatedHeartbeats / 1000000).toFixed(1)} Million`
    : "1.12 Billion";

  return (
    <div id="app-root" className="min-h-screen bg-[#EEF2FF] flex flex-col font-sans text-slate-900 selection:bg-indigo-100 selection:text-indigo-900 overflow-x-hidden">
      
      {/* Navigation Bar */}
      <nav id="app-nav" className="h-20 bg-white border-b-4 border-indigo-100 flex items-center justify-between px-6 md:px-12 shrink-0 shadow-xs">
        <div className="flex items-center gap-10 lg:gap-14">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center rotate-3 shadow-md shadow-indigo-200">
              <div className="w-5 h-5 bg-white rounded-full"></div>
            </div>
            <span className="text-2xl font-black tracking-tighter text-indigo-900">
              Ages
            </span>
          </div>
          
          {/* Playful top shortcuts */}
          <div className="hidden md:flex gap-6 items-center font-bold text-slate-500 text-sm">
            <button 
              onClick={() => {
                setDob('1994-10-24');
                const stats = calculateStatsForDate('1994-10-24');
                if (stats) {
                  setResult(stats);
                  setErrorCode(null);
                }
              }} 
              className="text-indigo-600 border-b-4 border-indigo-600 pb-1 font-extrabold cursor-pointer transition-all"
            >
              Calculator
            </button>
            <button 
              onClick={() => {
                setIsPartnerActive(!isPartnerActive);
                setErrorCode(null);
              }}
              className={`font-black text-xs px-4 py-1.5 rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${isPartnerActive ? 'bg-pink-500 text-white shadow-xs border border-pink-600' : 'text-slate-600 bg-slate-100 hover:bg-slate-200 border border-slate-200'}`}
            >
              <span>{isPartnerActive ? "♥ Active Partner Tool" : "+ Add Partner"}</span>
            </button>
            <span className="hover:text-indigo-600 transition-colors cursor-not-allowed opacity-40 py-1" title="Feature locked under Pro version">
              Zodiac Analysis
            </span>
            <span className="hover:text-indigo-600 transition-colors cursor-not-allowed opacity-40 py-1" title="Feature locked under Pro version">
              Life Milestones
            </span>
            {currentTime && (
              <div id="liveClock" className="text-xs font-mono bg-slate-100 text-slate-700 px-3 py-1.5 rounded-full border border-slate-200/60 font-black tracking-tight flex items-center gap-1.5 shadow-2xs">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping"></span>
                {currentTime}
              </div>
            )}
          </div>
        </div>

        <div>
          <button 
            onClick={() => setIsAboutOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 md:px-6 md:py-2.5 rounded-full font-bold text-xs md:text-sm shadow-[0_4px_0_0_#1e1b4b] hover:translate-y-0.5 active:translate-y-1 hover:shadow-[0_2px_0_0_#1e1b4b] active:shadow-none transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Info className="w-3.5 h-3.5" />
            <span>How it works</span>
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-grow p-4 md:p-10 max-w-6xl w-full mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start my-auto">
        
        {/* Left Hand: Calculator Input Widget */}
        <div id="calculator-input-card" className="col-span-1 md:col-span-5 bg-white rounded-[40px] border-b-[12px] border-slate-200 shadow-xl p-8 md:p-10 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-indigo-500 to-indigo-600" />
          
          <h1 className="text-3xl md:text-4xl font-black text-slate-800 mb-2 leading-none">
            Calculate Your<br/>
            <span className="text-indigo-600">Chronology.</span>
          </h1>
          <p className="text-slate-500 mb-8 font-medium text-sm md:text-base">
            Discover precisely how many heartbeats and cosmic milestones you've shared with the world{isPartnerActive ? " alongside your partner!" : "."}
          </p>
          
          <div className="space-y-6">
            <div>
              <div className="flex justify-between items-center mb-2.5">
                <label htmlFor="dob-picker-input" className="block text-xs font-black uppercase tracking-widest text-slate-400 ml-1">
                  Your Birthdate
                </label>
                <button 
                  type="button" 
                  onClick={() => {
                    setIsPartnerActive(!isPartnerActive);
                    setErrorCode(null);
                  }}
                  className={`text-[10px] px-2.5 py-1 rounded-full font-black transition-all cursor-pointer flex items-center gap-1 ${isPartnerActive ? 'bg-pink-500 text-white shadow-xs' : 'bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200/80'}`}
                >
                  {isPartnerActive ? '♥ Partner Mode' : '+ Add Partner'}
                </button>
              </div>
              
              <div className="relative">
                <input 
                  type="date" 
                  id="dob-picker-input"
                  max={todayLocalString}
                  value={dob}
                  onChange={(e) => {
                    setDob(e.target.value);
                    if (e.target.value) setErrorCode(null);
                  }}
                  className="w-full bg-slate-100 border-2 border-slate-200 focus:border-indigo-500 rounded-2xl px-5 py-4 text-lg font-bold text-slate-700 outline-none transition-all focus:bg-white"
                />
                <div className="absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 bg-indigo-100 text-indigo-700 rounded-xl flex items-center justify-center pointer-events-none">
                  <Calendar className="w-5 h-5" />
                </div>
              </div>

              {/* Expandable Partner Date field */}
              <AnimatePresence>
                {isPartnerActive && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden mt-4 pt-1 space-y-2"
                  >
                    <label htmlFor="partner-dob-picker-input" className="block text-xs font-black uppercase tracking-widest text-pink-500 ml-1">
                      Partner's Birthdate
                    </label>
                    <div className="relative">
                      <input 
                        type="date" 
                        id="partner-dob-picker-input"
                        max={todayLocalString}
                        value={partnerDob}
                        onChange={(e) => {
                          setPartnerDob(e.target.value);
                          if (e.target.value) setErrorCode(null);
                        }}
                        className="w-full bg-pink-50/40 border-2 border-pink-100 focus:border-pink-500 rounded-2xl px-5 py-4 text-lg font-bold text-slate-700 outline-none transition-all focus:bg-white"
                      />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 bg-pink-100 text-pink-700 rounded-xl flex items-center justify-center pointer-events-none text-base">
                        ❤️
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Robust Error Notice overlay inside the card to look extremely neat */}
              <AnimatePresence mode="wait">
                {errorCode === 'empty' && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="mt-3 p-3 bg-red-50 text-red-700 border-2 border-red-100 rounded-xl text-xs font-bold flex items-center gap-2"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 text-red-500" />
                    <span>Please select a birth date first!</span>
                  </motion.div>
                )}
                {errorCode === 'future' && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="mt-3 p-3 bg-amber-50 text-amber-800 border-2 border-amber-100 rounded-xl text-xs font-bold flex items-center gap-2"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                    <span>Date of birth cannot be set in the future!</span>
                  </motion.div>
                )}
                {errorCode === 'partner_empty' && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="mt-3 p-3 bg-red-50 text-red-700 border-2 border-red-100 rounded-xl text-xs font-bold flex items-center gap-2"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 text-red-500" />
                    <span>Please select your partner's birthday first!</span>
                  </motion.div>
                )}
                {errorCode === 'partner_future' && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="mt-3 p-3 bg-amber-50 text-amber-800 border-2 border-amber-100 rounded-xl text-xs font-bold flex items-center gap-2"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                    <span>Partner's birthdate cannot be in the future!</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4 pt-1 font-bold">
              <button 
                onClick={handleCalculate}
                className="bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white h-20 rounded-2xl text-xs min-[380px]:text-sm sm:text-lg md:text-xs min-[900px]:text-sm lg:text-base xl:text-lg font-black tracking-wider shadow-[0_6px_0_0_#312e81] active:translate-y-1 hover:translate-y-[1px] hover:shadow-[0_5px_0_0_#312e81] active:shadow-none transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isPartnerActive ? "ANALYZE MAGIC" : "CALCULATE"}
              </button>
              <button 
                onClick={handleReset}
                className="bg-slate-800 hover:bg-slate-900 active:bg-black text-white h-20 rounded-2xl text-xs min-[380px]:text-sm sm:text-lg md:text-xs min-[900px]:text-sm lg:text-base xl:text-lg font-black tracking-wider shadow-[0_6px_0_0_#1e293b] active:translate-y-1 hover:translate-y-[1px] hover:shadow-[0_5px_0_0_#1e293b] active:shadow-none transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer"
              >
                RESET
              </button>
            </div>
          </div>

          <div className="mt-10 pt-8 border-t-2 border-slate-100">
            <div className="flex items-center gap-3 text-emerald-600 font-bold text-sm">
              <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
              <span>Precision Mode Active</span>
            </div>
          </div>
        </div>

        {/* Right Hand: Results & Statistics */}
        <div id="results-and-statistics" className="col-span-1 md:col-span-7 h-full">
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div 
                key="rendered-stats"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-6"
              >
                
                {/* Romantic Soul Compatibility Summary Card */}
                {isPartnerActive && compatibility && partnerResult && (
                  <motion.div 
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="col-span-1 sm:col-span-2 bg-gradient-to-br from-pink-500 via-rose-500 to-purple-600 rounded-[40px] p-8 text-white shadow-2xl relative overflow-hidden"
                  >
                    {/* Pulsing Backdrops */}
                    <div className="absolute right-0 bottom-0 translate-x-6 translate-y-6 text-white/[0.08] text-9xl font-black select-none pointer-events-none select-none">
                      ♥
                    </div>
                    <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-pink-400 rounded-full opacity-20 pointer-events-none blur-3xl animate-pulse"></div>

                    <div className="z-10 relative">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-3xl animate-bounce shadow-md">
                          ♥
                        </div>
                        <div>
                          <p className="text-pink-100 text-[10px] font-black uppercase tracking-widest leading-none">Soul Magic Analysis</p>
                          <h2 className="text-3xl font-black tracking-tight mt-1">{compatibility.vibe}</h2>
                        </div>
                      </div>

                      <p className="mt-5 text-sm md:text-base font-semibold text-pink-50 leading-relaxed max-w-xl">
                        {compatibility.description}
                      </p>

                      <div className="mt-6 pt-5 border-t border-white/20 flex flex-wrap items-center justify-between gap-4">
                        <div className="bg-white text-rose-600 px-6 py-3 rounded-full font-black text-sm shadow-md hover:scale-105 transition-transform">
                          Match Score: {compatibility.score}%
                        </div>
                        <div className="bg-black/20 text-pink-100 border border-white/10 px-4 py-2 rounded-2xl text-xs font-black">
                          Soul Path Alignment: #{result.lifePath} + #{partnerResult.lifePath}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Big Result Core Card */}
                <div className="col-span-1 sm:col-span-2 bg-indigo-900 rounded-[40px] p-8 text-white flex flex-col justify-between shadow-2xl relative overflow-hidden min-h-[260px]">
                  {/* Backdrop glowing details */}
                  <div className="absolute -right-10 -top-10 w-48 h-48 bg-indigo-500 rounded-full opacity-20 pointer-events-none"></div>
                  <div className="absolute right-20 bottom-10 w-12 h-12 bg-amber-400 rounded-full opacity-30 pointer-events-none animate-pulse"></div>
                  
                  <div className="z-10 w-full animate-in fade-in duration-500">
                    <p className="text-indigo-300 font-black uppercase tracking-wider text-xs">Chronological Age</p>
                    
                    {!isPartnerActive || !partnerResult ? (
                      <div className="flex items-baseline gap-3 mt-2">
                        <span className="text-5xl md:text-7xl font-black tracking-tighter leading-none">
                          {result.years}y {result.months}m {result.days}d
                        </span>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-4 mt-5 pt-1 divide-x divide-indigo-800">
                        <div>
                          <span className="text-[10px] text-indigo-300 font-extrabold uppercase tracking-widest block mb-1">YOU</span>
                          <span className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-white block">
                            {result.years}y {result.months}m {result.days}d
                          </span>
                        </div>
                        <div className="pl-4">
                          <span className="text-[10px] text-pink-300 font-extrabold uppercase tracking-widest block mb-1">PARTNER</span>
                          <span className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-pink-100 block">
                            {partnerResult.years}y {partnerResult.months}m {partnerResult.days}d
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end border-t border-indigo-800 pt-6 mt-6 gap-4 z-10 w-full">
                    {!isPartnerActive || !partnerResult ? (
                      <>
                        <div className="space-y-1.5 flex-grow">
                          <p className="text-indigo-300 text-[10px] font-black uppercase tracking-wider">
                            Progress to Year {result.years + 1}
                          </p>
                          <div className="w-full max-w-sm h-3.5 bg-indigo-950/60 rounded-full overflow-hidden p-0.5 border border-indigo-800">
                            <div 
                              className="h-full bg-amber-400 rounded-full transition-all duration-500" 
                              style={{ width: `${result.yearProgressPercent}%` }}
                            />
                          </div>
                        </div>
                        <div className="text-right sm:text-right font-black text-sm text-indigo-200">
                          Next Birthday in <span className="text-amber-300 text-lg">{result.nextBirthdayDays}</span> Days
                        </div>
                      </>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                        <div>
                          <p className="text-[10px] text-indigo-400 font-black uppercase">YOU PROGRESS TO YEAR {result.years+1}</p>
                          <div className="w-full h-2.5 bg-indigo-950 rounded-full overflow-hidden mt-1 p-0.5 border border-indigo-850">
                            <div className="h-full bg-amber-400 rounded-full" style={{ width: `${result.yearProgressPercent}%` }} />
                          </div>
                          <p className="text-[9px] text-indigo-300 mt-1 font-bold">Next: {result.nextBirthdayDays} days</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-pink-400 font-black uppercase">PARTNER PROGRESS TO YEAR {partnerResult.years+1}</p>
                          <div className="w-full h-2.5 bg-indigo-950 rounded-full overflow-hidden mt-1 p-0.5 border border-indigo-850">
                            <div className="h-full bg-pink-400 rounded-full" style={{ width: `${partnerResult.yearProgressPercent}%` }} />
                          </div>
                          <p className="text-[9px] text-pink-300 mt-1 font-bold">Next: {partnerResult.nextBirthdayDays} days</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Life Progress (90-Year Horizon) */}
                <div className="col-span-1 sm:col-span-2 bg-white rounded-[32px] p-6 border-b-8 border-slate-200 hover:border-indigo-400 shadow-md transition-all hover:-translate-y-1 duration-300">
                  <div className="flex justify-between mb-3 items-end">
                    <span className="text-slate-400 font-black uppercase text-xs tracking-widest">Life Progress (90-Year Horizon)</span>
                    {!isPartnerActive || !partnerResult ? (
                      <span className="text-2xl font-black text-indigo-600">{result.lifeProgressPercent}%</span>
                    ) : (
                      <span className="text-[11px] font-black text-slate-500">
                        You: <span className="text-indigo-600 font-black">{result.lifeProgressPercent}%</span> &bull; Partner: <span className="text-pink-600 font-black">{partnerResult.lifeProgressPercent}%</span>
                      </span>
                    )}
                  </div>
                  
                  {!isPartnerActive || !partnerResult ? (
                    <div className="w-full bg-slate-100 h-4 rounded-full overflow-hidden p-0.5 border border-slate-200">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${result.lifeProgressPercent}%` }}
                        transition={{ duration: 1.5, ease: "easeInOut" }}
                        className="bg-gradient-to-r from-indigo-500 to-violet-600 h-full rounded-full"
                      />
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div>
                        <span className="text-[10px] text-slate-400 font-black block mb-1">YOUR CHAPTER PROGRESS (90 YEAR HORIZON)</span>
                        <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden p-0.5 border border-slate-200">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${result.lifeProgressPercent}%` }}
                            transition={{ duration: 1.5, ease: "easeInOut" }}
                            className="bg-indigo-500 h-full rounded-full"
                          />
                        </div>
                      </div>
                      <div>
                        <span className="text-[10px] text-pink-400 font-black block mb-1">PARTNER'S CHAPTER PROGRESS</span>
                        <div className="w-full bg-pink-50/50 h-3 rounded-full overflow-hidden p-0.5 border border-pink-100">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${partnerResult.lifeProgressPercent}%` }}
                            transition={{ duration: 1.5, ease: "easeInOut" }}
                            className="bg-pink-500 h-full rounded-full"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                  <p className="text-[10px] text-slate-400 mt-2 font-semibold">
                    A visual representation of life chapters relative to a baseline 90-year expectation cycle.
                  </p>
                </div>

                {/* Day You Arrived Card */}
                <div className="bg-white rounded-[32px] p-6 border-b-8 border-slate-200 hover:border-violet-400 flex flex-col justify-between gap-4 shadow-md transition-all hover:-translate-y-1 duration-300">
                  <div className="w-12 h-12 bg-violet-100 rounded-xl flex items-center justify-center text-2xl shadow-xs">
                    📅
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">Birth Weekday</p>
                    {!isPartnerActive || !partnerResult ? (
                      <>
                        <p className="text-2xl font-black text-slate-800 tracking-tight leading-none mb-1">
                          {result.weekdayName}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-2 font-medium italic">
                          "{result.weekdayRhyme}"
                        </p>
                      </>
                    ) : (
                      <div className="space-y-3 mt-1">
                        <div>
                          <span className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block">YOU</span>
                          <span className="text-lg font-black text-slate-800 leading-tight block">{result.weekdayName}</span>
                          <span className="text-[10px] text-slate-500 font-medium italic block">"{result.weekdayRhyme}"</span>
                        </div>
                        <div className="border-t border-slate-100 pt-2.5">
                          <span className="text-[9px] text-pink-400 font-extrabold uppercase tracking-wider block">PARTNER</span>
                          <span className="text-lg font-black text-slate-800 leading-tight block">{partnerResult.weekdayName}</span>
                          <span className="text-[10px] text-slate-500 font-medium italic block">"{partnerResult.weekdayRhyme}"</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Chinese Zodiac Card */}
                <div className="bg-white rounded-[32px] p-6 border-b-8 border-slate-200 hover:border-amber-400 flex flex-col justify-between gap-4 shadow-md transition-all hover:-translate-y-1 duration-300">
                  <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center text-2xl shadow-xs">
                    {!isPartnerActive || !partnerResult ? result.chineseZodiacEmoji : "✨"}
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">Chinese Zodiac</p>
                    {!isPartnerActive || !partnerResult ? (
                      <>
                        <p className="text-2xl font-black text-slate-800 tracking-tight leading-none">
                          {result.chineseZodiacName}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-2 font-semibold">Ancient Eastern Lunar Astrology Sign</p>
                      </>
                    ) : (
                      <div className="space-y-3 mt-1">
                        <div>
                          <span className="text-[9px] text-slate-400 font-extrabold uppercase block">YOU</span>
                          <span className="text-lg font-black text-slate-800 leading-none block">
                            {result.chineseZodiacEmoji} {result.chineseZodiacName}
                          </span>
                        </div>
                        <div className="border-t border-slate-100 pt-2.5">
                          <span className="text-[9px] text-pink-400 font-extrabold uppercase block">PARTNER</span>
                          <span className="text-lg font-black text-slate-800 leading-none block">
                            {partnerResult.chineseZodiacEmoji} {partnerResult.chineseZodiacName}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Life Path Number Card */}
                <div className="col-span-1 sm:col-span-2 bg-gradient-to-br from-indigo-50/50 to-purple-50/50 rounded-[32px] p-6 border-b-8 border-slate-200 hover:border-indigo-400 flex flex-col justify-between gap-4 shadow-md transition-all hover:-translate-y-1 duration-300">
                  <div className="flex items-center justify-between">
                    <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center text-2xl shadow-xs">
                      🌟
                    </div>
                    {!isPartnerActive || !partnerResult ? (
                      <span className="bg-indigo-600 text-white text-xs px-3 py-1 rounded-full font-black">
                        Path #{result.lifePath}
                      </span>
                    ) : (
                      <div className="flex gap-2">
                        <span className="bg-indigo-600 text-white text-[10px] px-2.5 py-0.5 rounded-full font-black">
                          You: #{result.lifePath}
                        </span>
                        <span className="bg-pink-600 text-white text-[10px] px-2.5 py-0.5 rounded-full font-black">
                          Partner: #{partnerResult.lifePath}
                        </span>
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">Life Path Meaning</p>
                    {!isPartnerActive || !partnerResult ? (
                      <>
                        <p className="text-xl font-black text-slate-800 tracking-tight leading-none mb-1.5">
                          {result.lifePathTitle}
                        </p>
                        <p className="text-[12px] text-slate-600 leading-relaxed font-semibold italic">
                          "{result.lifePathDesc}"
                        </p>
                      </>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2 pt-1 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
                        <div className="pb-3 sm:pb-0">
                          <span className="text-[10px] text-indigo-500 font-black block">YOU</span>
                          <p className="text-base font-black text-slate-800 tracking-tight leading-none mb-1 mt-0.5">
                            {result.lifePathTitle}
                          </p>
                          <p className="text-[11px] text-slate-500 font-semibold italic leading-relaxed">
                            "{result.lifePathDesc}"
                          </p>
                        </div>
                        <div className="pt-3 sm:pt-0 sm:pl-4">
                          <span className="text-[10px] text-pink-500 font-black block">PARTNER</span>
                          <p className="text-base font-black text-slate-800 tracking-tight leading-none mb-1 mt-0.5">
                            {partnerResult.lifePathTitle}
                          </p>
                          <p className="text-[11px] text-slate-500 font-semibold italic leading-relaxed">
                            "{partnerResult.lifePathDesc}"
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Heartbeats Card Grid Block */}
                <div className="bg-white rounded-[32px] p-6 border-b-8 border-slate-200 hover:border-rose-400 flex flex-col justify-between gap-4 shadow-md transition-all hover:-translate-y-1 duration-300">
                  <div className="w-12 h-12 bg-rose-100 rounded-xl flex items-center justify-center text-2xl shadow-xs">
                    ❤️
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">Est. Heartbeats</p>
                    {!isPartnerActive || !partnerResult ? (
                      <>
                        <p className="text-2xl font-black text-slate-800 tracking-tight leading-none">
                          {result.estimatedHeartbeats.toLocaleString()}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-2 font-semibold">Calculated at an average 75 bpm</p>
                      </>
                    ) : (
                      <div className="space-y-3 mt-1">
                        <div>
                          <span className="text-[9px] text-slate-400 font-extrabold block">YOU</span>
                          <span className="text-lg font-black text-slate-800">
                            {result.estimatedHeartbeats.toLocaleString()}
                          </span>
                        </div>
                        <div className="border-t border-slate-100 pt-2.5">
                          <span className="text-[9px] text-pink-400 font-extrabold block">PARTNER</span>
                          <span className="text-lg font-black text-slate-800">
                            {partnerResult.estimatedHeartbeats.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Age on Mars Card */}
                <div className="bg-white rounded-[32px] p-6 border-b-8 border-slate-200 hover:border-red-400 flex flex-col justify-between gap-4 shadow-md transition-all hover:-translate-y-1 duration-300">
                  <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center text-2xl shadow-xs">
                    🚀
                  </div>
                  <div>
                    <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">Age on Mars</p>
                    {!isPartnerActive || !partnerResult ? (
                      <>
                        <p className="text-2xl font-black text-slate-800 tracking-tight leading-none">
                          {result.marsAge} Mars Years
                        </p>
                        <p className="text-[10px] text-slate-400 mt-2 font-semibold">Martial orbital cycles elapsed</p>
                      </>
                    ) : (
                      <div className="space-y-3 mt-1">
                        <div>
                          <span className="text-[9px] text-slate-400 font-extrabold block">YOU</span>
                          <span className="text-lg font-black text-slate-800">
                            {result.marsAge} Mars Years
                          </span>
                        </div>
                        <div className="border-t border-slate-100 pt-2.5">
                          <span className="text-[9px] text-pink-400 font-extrabold block">PARTNER</span>
                          <span className="text-lg font-black text-slate-800">
                            {partnerResult.marsAge} Mars Years
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Western Horoscope Card */}
                <div className="col-span-1 sm:col-span-2 bg-white rounded-[32px] p-6 border-b-8 border-slate-200 hover:border-emerald-400 flex flex-col justify-between gap-4 shadow-md transition-all hover:-translate-y-1 duration-300 relative overflow-hidden">
                  <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center text-2xl shadow-xs z-10">
                    🎂
                  </div>
                  <div className="z-10 w-full animate-in fade-in duration-500">
                    <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">Birthday Horoscope</p>
                    {!isPartnerActive || !partnerResult ? (
                      <>
                        <p className="text-2xl font-black text-slate-800 tracking-tight leading-none">
                          {result.zodiac.icon} {result.zodiac.name}
                        </p>
                        <p className="text-[11px] text-slate-500 mt-2 font-semibold">
                          {result.zodiac.desc} &bull; Next birthday is in {result.nextBirthdayDays} days
                        </p>
                      </>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2 pt-1 divide-y sm:divide-y-0 sm:divide-x divide-slate-155">
                        <div className="pb-3 sm:pb-0">
                          <span className="text-[10px] text-slate-400 font-black block">YOU</span>
                          <p className="text-lg font-black text-slate-800 tracking-tight mt-0.5">
                            {result.zodiac.icon} {result.zodiac.name}
                          </p>
                          <p className="text-[10px] text-slate-500 italic mt-1 leading-snug">
                            {result.zodiac.desc} &bull; Next in {result.nextBirthdayDays} days
                          </p>
                        </div>
                        <div className="pt-3 sm:pt-0 sm:pl-4">
                          <span className="text-[10px] text-pink-500 font-black block">PARTNER</span>
                          <p className="text-lg font-black text-slate-800 tracking-tight mt-0.5">
                            {partnerResult.zodiac.icon} {partnerResult.zodiac.name}
                          </p>
                          <p className="text-[10px] text-slate-500 italic mt-1 leading-snug">
                            {partnerResult.zodiac.desc} &bull; Next in {partnerResult.nextBirthdayDays} days
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Moon Card Grid Block */}
                <div className="col-span-1 sm:col-span-2 bg-white rounded-[32px] p-6 border-b-8 border-slate-200 hover:border-sky-400 flex flex-col justify-between gap-4 shadow-md transition-all hover:-translate-y-1 duration-300">
                  <div className="w-12 h-12 bg-sky-100 rounded-xl flex items-center justify-center text-2xl shadow-xs">
                    🌙
                  </div>
                  <div className="w-full">
                    <p className="text-slate-400 text-xs font-black uppercase tracking-widest mb-1">Total Days Lived</p>
                    {!isPartnerActive || !partnerResult ? (
                      <>
                        <p className="text-2xl font-black text-slate-800 tracking-tight leading-none">
                          {result.totalDays.toLocaleString()} Days
                        </p>
                        <p className="text-[10px] text-slate-400 mt-2 font-semibold">Every beautiful sunset witnessed since birth</p>
                      </>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2 pt-1 divide-y sm:divide-y-0 sm:divide-x divide-slate-150">
                        <div className="pb-3 sm:pb-0">
                          <span className="text-[10px] text-slate-400 font-extrabold block">YOU</span>
                          <p className="text-lg font-black text-slate-800 leading-none mt-0.5">
                            {result.totalDays.toLocaleString()} Days
                          </p>
                          <p className="text-[9px] text-slate-400 mt-1">Every beautiful sunset witnessed</p>
                        </div>
                        <div className="pt-3 sm:pt-0 sm:pl-4">
                          <span className="text-[10px] text-pink-500 font-extrabold block">PARTNER</span>
                          <p className="text-lg font-black text-slate-800 leading-none mt-0.5">
                            {partnerResult.totalDays.toLocaleString()} Days
                          </p>
                          <p className="text-[9px] text-slate-400 mt-1">Every beautiful sunset witnessed</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

              </motion.div>
            ) : (
              <motion.div 
                key="empty-stats-fallback"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-indigo-900/10 border-4 border-dashed border-indigo-200 rounded-[40px] p-8 md:p-12 text-center flex flex-col items-center justify-center min-h-[460px] text-slate-600"
              >
                <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-sm">
                  <Sparkles className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-black text-indigo-950 mb-2">Awaiting Timeline Calculation</h3>
                <p className="text-slate-500 max-w-sm mx-auto text-sm md:text-base font-medium">
                  Select your exact date of birth on the chronology card and press calculates to produce your dynamic life metrics!
                </p>
                <button 
                  onClick={() => {
                    setDob('1994-10-24');
                    const stats = calculateStatsForDate('1994-10-24');
                    if (stats) {
                      setResult(stats);
                      setErrorCode(null);
                    }
                  }} 
                  className="mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-2xl text-xs tracking-wider shadow-[0_4px_0_0_#1e1b4b] active:translate-y-0.5"
                >
                  LOAD SAMPLE OCTOBER 24, 1994 PREVIEW
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </main>

      {/* About Modal Overlay */}
      <AnimatePresence>
        {isAboutOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-indigo-950/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setIsAboutOpen(false)}
          >
            <motion.div 
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-[40px] border-b-[12px] border-slate-200 shadow-2xl max-w-lg w-full p-8 md:p-10 relative overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Top gradient highlight */}
              <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-indigo-500 to-indigo-600" />
              
              <div className="absolute top-0 right-0 p-6">
                <button 
                  onClick={() => setIsAboutOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center gap-3.5 mb-6">
                <div className="w-12 h-12 bg-indigo-100 text-indigo-700 rounded-2xl flex items-center justify-center font-bold text-xl shadow-xs">
                  🚀
                </div>
                <h3 className="text-2xl font-black text-slate-800 tracking-tight">About Ages</h3>
              </div>

              <div className="space-y-4 text-sm md:text-base text-slate-600 font-medium leading-relaxed">
                <p>
                  <strong>Ages</strong> calculates exact elapsed lifespans without timezone drifts or calendar synchronization errors.
                </p>
                <p>
                  Every year is represented precisely with actual astronomical dates, taking leap years and local calendar boundaries into dynamic calculation.
                </p>
                
                <div className="mt-6 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/50 flex gap-3 text-xs leading-relaxed">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-indigo-900 uppercase tracking-wide">Privacy Guaranteed</p>
                    <p className="text-slate-500 mt-1">
                      Your date of birth never leaves your browser. Calculators process computations locally on your engine. Zero cookies are stored.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100 flex justify-end">
                <button 
                  onClick={() => setIsAboutOpen(false)}
                  className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl text-sm transition-all shadow-[0_4px_0_0_#1e1b4b] active:translate-y-0.5 cursor-pointer"
                >
                  GOT IT
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Bar */}
      <footer className="h-20 bg-white border-t-2 border-slate-100 flex flex-col sm:flex-row items-center justify-between px-6 md:px-12 shrink-0 text-slate-400 font-bold text-[10px] md:text-xs py-4 sm:py-0 gap-2">
        <div className="flex gap-6">
          <span className="flex items-center gap-1.5 text-emerald-600 font-black">
            <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-500" />
            PRIVACY GUARANTEED
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-slate-300 self-center hidden sm:inline" />
          <span className="text-slate-400">ZERO COOKIES USED</span>
        </div>
        <div className="text-slate-400">
          &copy; 2026 AGES &bull; LOCAL CHROMATIC ENGINE
        </div>
      </footer>

    </div>
  );
}
