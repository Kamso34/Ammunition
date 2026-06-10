import { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Zap, ChevronDown } from 'lucide-react';
import { MOTIVATIONAL_QUOTES } from '../data/quotes';
import { playCymbal, playSuccessSound } from '../utils/audio';
import { useTheme } from '../hooks/useTheme';
import { UserState } from '../hooks/useAppState';

interface Props { user: UserState | null; onUpdateSettings: (s: Partial<UserState['timerSettings']>) => void; }
type SessionType = 'study' | 'break';

export default function PomodoroTimer({ user, onUpdateSettings }: Props) {
  const { theme } = useTheme(); const dk = theme === 'dark';
  const settings = user?.timerSettings || { studyMinutes: 25, breakMinutes: 5, extremeFocus: false, cymbalVolume: 0.7 };
  const [sessionType, setSessionType] = useState<SessionType>('study');
  const [timeLeft, setTimeLeft] = useState(settings.studyMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length));
  const currentQuote = MOTIVATIONAL_QUOTES[quoteIdx];
  const [showCelebration, setShowCelebration] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const cymbalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const quoteRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioPlayedRef = useRef(false);

  const totalSeconds = sessionType === 'study' ? settings.studyMinutes * 60 : settings.breakMinutes * 60;
  const progress = 1 - timeLeft / totalSeconds;
  const mins = Math.floor(timeLeft / 60), secs = timeLeft % 60;

  const handleComplete = useCallback(() => {
    setIsRunning(false); playSuccessSound();
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (cymbalRef.current) clearInterval(cymbalRef.current);
    if (quoteRef.current) clearInterval(quoteRef.current);
    if (sessionType === 'study') { setSessionsCompleted(p => p + 1); setShowCelebration(true); setTimeout(() => setShowCelebration(false), 4000); setSessionType('break'); setTimeLeft(settings.breakMinutes * 60); }
    else { setSessionType('study'); setTimeLeft(settings.studyMinutes * 60); }
  }, [sessionType, settings]);

  useEffect(() => { if (isRunning) { intervalRef.current = setInterval(() => { setTimeLeft(p => { if (p <= 1) { handleComplete(); return 0; } return p - 1; }); }, 1000); } return () => { if (intervalRef.current) clearInterval(intervalRef.current); }; }, [isRunning, handleComplete]);
  useEffect(() => { if (isRunning && settings.extremeFocus && sessionType === 'study') { audioPlayedRef.current = false; cymbalRef.current = setInterval(() => playCymbal(settings.cymbalVolume), 180000); if (!audioPlayedRef.current) { setTimeout(() => playCymbal(settings.cymbalVolume), 500); audioPlayedRef.current = true; } } return () => { if (cymbalRef.current) clearInterval(cymbalRef.current); }; }, [isRunning, settings.extremeFocus, settings.cymbalVolume, sessionType]);
  useEffect(() => { if (isRunning && sessionType === 'study') { quoteRef.current = setInterval(() => setQuoteIdx(p => (p + 1) % MOTIVATIONAL_QUOTES.length), 300000); } return () => { if (quoteRef.current) clearInterval(quoteRef.current); }; }, [isRunning, sessionType]);

  const circumference = 2 * Math.PI * 120;
  const strokeDashoffset = circumference * (1 - progress);
  const sessionColor = sessionType === 'study' ? '#3b82f6' : '#10b981';

  return (
    <div className="max-w-2xl mx-auto">
      <div className={`rounded-2xl p-6 ${dk ? 'bg-gray-800' : 'bg-white shadow-lg'}`}>
        <div className="flex items-center justify-between mb-6">
          <h2 className={`text-lg font-bold ${dk ? 'text-white' : 'text-gray-900'}`}>Focus Timer</h2>
          <div className="flex items-center gap-2">
            <span className={`text-xs font-medium px-3 py-1 rounded-full ${sessionType === 'study' ? (dk ? 'bg-blue-900/40 text-blue-400' : 'bg-blue-100 text-blue-700') : (dk ? 'bg-emerald-900/40 text-emerald-400' : 'bg-emerald-100 text-emerald-700')}`}>{sessionType === 'study' ? 'Study Session' : 'Break Time'}</span>
            <button onClick={() => setShowSettings(!showSettings)} className={`p-2 rounded-lg transition-colors ${dk ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}><ChevronDown size={16} className={`transition-transform ${showSettings ? 'rotate-180' : ''}`} /></button>
          </div>
        </div>
        {showSettings && (
          <div className={`mb-6 p-4 rounded-xl ${dk ? 'bg-gray-700/50' : 'bg-gray-50'}`}>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div><label className={`text-xs font-medium block mb-1 ${dk ? 'text-gray-400' : 'text-gray-600'}`}>Study (min)</label><input type="number" min={1} max={120} value={settings.studyMinutes} onChange={e => { const v = Math.max(1, Math.min(120, +e.target.value)); onUpdateSettings({ studyMinutes: v }); if (!isRunning && sessionType === 'study') setTimeLeft(v * 60); }} className={`w-full px-3 py-2 rounded-lg text-sm outline-none ${dk ? 'bg-gray-700 text-white border border-gray-600' : 'bg-white text-gray-900 border border-gray-200'}`} /></div>
              <div><label className={`text-xs font-medium block mb-1 ${dk ? 'text-gray-400' : 'text-gray-600'}`}>Break (min)</label><input type="number" min={1} max={60} value={settings.breakMinutes} onChange={e => { const v = Math.max(1, Math.min(60, +e.target.value)); onUpdateSettings({ breakMinutes: v }); if (!isRunning && sessionType === 'break') setTimeLeft(v * 60); }} className={`w-full px-3 py-2 rounded-lg text-sm outline-none ${dk ? 'bg-gray-700 text-white border border-gray-600' : 'bg-white text-gray-900 border border-gray-200'}`} /></div>
            </div>
            <div className={`flex items-center justify-between p-3 rounded-lg mb-3 ${settings.extremeFocus ? (dk ? 'bg-amber-900/30 border border-amber-700' : 'bg-amber-50 border border-amber-300') : (dk ? 'bg-gray-700' : 'bg-gray-100')}`}>
              <div className="flex items-center gap-2"><Zap size={16} className={settings.extremeFocus ? 'text-amber-500' : (dk ? 'text-gray-500' : 'text-gray-400')} /><span className={`text-sm font-medium ${settings.extremeFocus ? (dk ? 'text-amber-400' : 'text-amber-700') : (dk ? 'text-gray-300' : 'text-gray-600')}`}>Extreme Focus Mode</span></div>
              <button onClick={() => onUpdateSettings({ extremeFocus: !settings.extremeFocus })} className={`relative w-11 h-6 rounded-full transition-colors ${settings.extremeFocus ? 'bg-amber-500' : (dk ? 'bg-gray-600' : 'bg-gray-300')}`}><span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${settings.extremeFocus ? 'translate-x-5' : ''}`} /></button>
            </div>
            {settings.extremeFocus && (<div className="space-y-3"><div><label className={`text-xs font-medium block mb-1 ${dk ? 'text-gray-400' : 'text-gray-600'}`}>Cymbal Volume</label><div className="flex items-center gap-3"><VolumeX size={14} className={dk ? 'text-gray-500' : 'text-gray-400'} /><input type="range" min={0} max={1} step={0.05} value={settings.cymbalVolume} onChange={e => onUpdateSettings({ cymbalVolume: +e.target.value })} className="flex-1 accent-amber-500" /><Volume2 size={14} className={dk ? 'text-gray-500' : 'text-gray-400'} /></div></div><button onClick={() => playCymbal(settings.cymbalVolume)} className={`w-full py-2 rounded-lg text-sm font-medium transition-colors ${dk ? 'bg-amber-900/30 hover:bg-amber-900/50 text-amber-400 border border-amber-800' : 'bg-amber-100 hover:bg-amber-200 text-amber-700 border border-amber-300'}`}>Test Sound</button></div>)}
          </div>
        )}
        <div className="flex flex-col items-center mb-6">
          <div className="relative w-64 h-64">
            <svg className="w-64 h-64 -rotate-90" viewBox="0 0 256 256"><circle cx="128" cy="128" r="120" fill="none" stroke={dk ? '#1f2937' : '#e5e7eb'} strokeWidth="8" /><circle cx="128" cy="128" r="120" fill="none" stroke={sessionColor} strokeWidth="8" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} style={{ transition: 'stroke-dashoffset 0.5s ease' }} /></svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-5xl font-bold tabular-nums ${dk ? 'text-white' : 'text-gray-900'}`}>{String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}</span>
              <span className={`text-sm mt-1 ${dk ? 'text-gray-400' : 'text-gray-500'}`}>{sessionType === 'study' ? 'Focus Time' : 'Take a Break'}</span>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-center gap-4 mb-6">
          <button onClick={() => { setIsRunning(false); setSessionType('study'); setTimeLeft(settings.studyMinutes * 60); setShowCelebration(false); if (intervalRef.current) clearInterval(intervalRef.current); if (cymbalRef.current) clearInterval(cymbalRef.current); if (quoteRef.current) clearInterval(quoteRef.current); }} className={`p-3 rounded-xl transition-colors ${dk ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'}`}><RotateCcw size={20} /></button>
          <button onClick={() => setIsRunning(p => !p)} className="flex items-center gap-2 px-8 py-3 rounded-xl font-semibold text-white transition-all hover:scale-105" style={{ backgroundColor: sessionColor }}>{isRunning ? <Pause size={20} /> : <Play size={20} />}{isRunning ? 'Pause' : 'Start'}</button>
          <div className={`px-4 py-2 rounded-xl text-sm font-medium ${dk ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>{sessionsCompleted} done</div>
        </div>
        {isRunning && sessionType === 'study' && (<div className={`p-4 rounded-xl text-center transition-all ${dk ? 'bg-blue-900/20 border border-blue-800/50' : 'bg-blue-50 border border-blue-200'}`}><p className={`text-sm italic leading-relaxed ${dk ? 'text-blue-300' : 'text-blue-700'}`}>"{currentQuote}"</p></div>)}
      </div>
      {showCelebration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}>
          <div className={`max-w-sm w-full rounded-2xl p-8 text-center ${dk ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="text-6xl mb-4">&#127881;</div>
            <h3 className={`text-2xl font-bold mb-2 ${dk ? 'text-white' : 'text-gray-900'}`}>Session Complete!</h3>
            <p className={`mb-1 ${dk ? 'text-gray-300' : 'text-gray-600'}`}>Amazing work! You crushed that study session.</p>
            <p className={`text-sm mb-4 ${dk ? 'text-gray-400' : 'text-gray-500'}`}>Total sessions: {sessionsCompleted}</p>
            <p className={`text-sm italic ${dk ? 'text-blue-400' : 'text-blue-600'}`}>"{currentQuote}"</p>
            <button onClick={() => setShowCelebration(false)} className="mt-6 px-6 py-2.5 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-500 transition-colors">Continue</button>
          </div>
        </div>
      )}
    </div>
  );
}
