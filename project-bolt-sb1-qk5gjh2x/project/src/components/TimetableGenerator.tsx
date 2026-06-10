import { useState, useMemo } from 'react';
import { Calendar, Clock, Printer, Trash2, AlertCircle } from 'lucide-react';
import { WAEC_DATA, JAMB_DATA, ExamData } from '../data/subjects';
import { useTheme } from '../hooks/useTheme';
import { UserState, SavedTimetable, WeekSchedule, DaySchedule } from '../hooks/useAppState';

interface Props { user: UserState | null; onAddTimetable: (t: SavedTimetable) => void; onDeleteTimetable: (id: string) => void; }

export default function TimetableGenerator({ user, onAddTimetable, onDeleteTimetable }: Props) {
  const { theme } = useTheme(); const dk = theme === 'dark';
  const [examId, setExamId] = useState<'waec' | 'jamb'>('waec');
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>([]);
  const [hoursPerDay, setHoursPerDay] = useState(4);
  const [deadlineDate, setDeadlineDate] = useState('');
  const [generatedSchedule, setGeneratedSchedule] = useState<WeekSchedule | null>(null);
  const examData: ExamData = examId === 'waec' ? WAEC_DATA : JAMB_DATA;
  const allSubjects = examData.streams.flatMap(s => s.subjects);

  const countdown = useMemo(() => { if (!deadlineDate) return null; const diff = new Date(deadlineDate).getTime() - Date.now(); if (diff <= 0) return { days: 0, weeks: 0, months: 0, expired: true }; const d = Math.floor(diff / 864e5); return { days: d, weeks: Math.floor(d / 7), months: Math.floor(d / 30), expired: false }; }, [deadlineDate]);

  const generateTimetable = () => {
    if (selectedSubjectIds.length < 2 || !deadlineDate) return;
    const subjects = selectedSubjectIds.map(id => allSubjects.find(s => s.id === id)).filter(Boolean);
    const totalMinutes = hoursPerDay * 60, breakMin = 5, days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const demanding = ['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Further Mathematics', 'Financial Accounting', 'Economics', 'Use of English', 'English'];
    const demSubs = subjects.filter(s => demanding.includes(s!.name)), lightSubs = subjects.filter(s => !demSubs.includes(s));
    const schedule: WeekSchedule = { days: [] };
    for (let di = 0; di < 7; di++) {
      const ds: DaySchedule = { day: days[di], blocks: [] }; let rem = totalMinutes;
      const ord: typeof subjects = []; let dI = 0, lI = 0;
      while (dI < demSubs.length || lI < lightSubs.length) { if (dI < demSubs.length) { ord.push(demSubs[dI]); dI++; } if (lI < lightSubs.length) { ord.push(lightSubs[lI]); lI++; } }
      const shift = di % ord.length, rot = [...ord.slice(shift), ...ord.slice(0, shift)]; let si = 0;
      while (rem > 0 && si < rot.length) { const sub = rot[si]; if (!sub) break; const isD = demSubs.includes(sub); const sMin = Math.min(isD ? Math.max(45, Math.floor(totalMinutes / subjects.length)) : Math.max(30, Math.floor(totalMinutes / subjects.length)), rem); if (sMin <= 0) break; ds.blocks.push({ subjectId: sub.id, subjectName: sub.name, durationMinutes: sMin, type: 'study' }); rem -= sMin; if (rem > breakMin && si < rot.length - 1) { ds.blocks.push({ subjectId: '', subjectName: 'Break', durationMinutes: breakMin, type: 'break' }); rem -= breakMin; } si++; }
      if (rem > 15) { const rv = rot[di % rot.length]; if (rv) ds.blocks.push({ subjectId: rv.id, subjectName: rv.name + ' (Revision)', durationMinutes: rem, type: 'revision' }); }
      schedule.days.push(ds);
    }
    setGeneratedSchedule(schedule);
    onAddTimetable({ id: `tt_${Date.now()}`, name: `${examData.name} Study Plan`, examId, subjectIds: selectedSubjectIds, hoursPerDay, deadlineDate, createdAt: new Date().toISOString(), schedule });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className={`rounded-2xl p-6 mb-6 ${dk ? 'bg-gray-800' : 'bg-white shadow'}`}>
        <h2 className={`text-lg font-bold mb-5 ${dk ? 'text-white' : 'text-gray-900'}`}>Smart Timetable Generator</h2>
        <div className="mb-4"><label className={`text-xs font-medium block mb-1.5 ${dk ? 'text-gray-400' : 'text-gray-600'}`}>Exam</label><div className={`flex rounded-xl p-1 ${dk ? 'bg-gray-700' : 'bg-gray-100'}`}>{(['waec', 'jamb'] as const).map(e => (<button key={e} onClick={() => { setExamId(e); setSelectedSubjectIds([]); }} className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${examId === e ? (dk ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white') : (dk ? 'text-gray-400' : 'text-gray-500')}`}>{e === 'waec' ? 'WAEC' : 'JAMB'}</button>))}</div></div>
        <div className="mb-4"><label className={`text-xs font-medium block mb-1.5 ${dk ? 'text-gray-400' : 'text-gray-600'}`}>Subjects ({selectedSubjectIds.length} selected)</label><div className="flex flex-wrap gap-2">{allSubjects.map(s => { const isSel = selectedSubjectIds.includes(s.id); return (<button key={s.id} onClick={() => { if (isSel) setSelectedSubjectIds(p => p.filter(x => x !== s.id)); else if (selectedSubjectIds.length < 9) setSelectedSubjectIds(p => [...p, s.id]); }} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${isSel ? 'bg-blue-600 text-white' : (dk ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')}`}>{s.name}</button>); })}</div></div>
        <div className="mb-4"><label className={`text-xs font-medium block mb-1.5 ${dk ? 'text-gray-400' : 'text-gray-600'}`}><Clock size={14} className="inline mr-1" />Study hours per day: {hoursPerDay}</label><input type="range" min={1} max={12} value={hoursPerDay} onChange={e => setHoursPerDay(+e.target.value)} className="w-full accent-blue-500" /><div className={`flex justify-between text-xs mt-1 ${dk ? 'text-gray-500' : 'text-gray-400'}`}><span>1 hr</span><span>6 hrs</span><span>12 hrs</span></div></div>
        <div className="mb-4"><label className={`text-xs font-medium block mb-1.5 ${dk ? 'text-gray-400' : 'text-gray-600'}`}><Calendar size={14} className="inline mr-1" />Examination Deadline</label><input type="date" value={deadlineDate} onChange={e => setDeadlineDate(e.target.value)} min={new Date().toISOString().split('T')[0]} className={`w-full px-4 py-2.5 rounded-xl text-sm outline-none ${dk ? 'bg-gray-700 text-white border border-gray-600' : 'bg-gray-50 text-gray-900 border border-gray-200'}`} /></div>
        {countdown && !countdown.expired && (<div className={`flex items-center gap-4 p-4 rounded-xl mb-4 ${dk ? 'bg-blue-900/20 border border-blue-800' : 'bg-blue-50 border border-blue-200'}`}><AlertCircle size={18} className="text-blue-500 flex-shrink-0" /><div><p className={`text-sm font-semibold ${dk ? 'text-blue-300' : 'text-blue-700'}`}>Time Remaining</p><p className={`text-xs ${dk ? 'text-blue-400' : 'text-blue-600'}`}>{countdown.months} months, {countdown.weeks} weeks, {countdown.days} days</p></div></div>)}
        {countdown?.expired && (<div className={`flex items-center gap-3 p-4 rounded-xl mb-4 ${dk ? 'bg-red-900/20 border border-red-800' : 'bg-red-50 border border-red-200'}`}><AlertCircle size={18} className="text-red-500" /><p className={`text-sm font-medium ${dk ? 'text-red-400' : 'text-red-600'}`}>This deadline has passed!</p></div>)}
        <button onClick={generateTimetable} disabled={selectedSubjectIds.length < 2 || !deadlineDate} className="w-full py-3 rounded-xl font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">Generate Timetable</button>
      </div>
      {generatedSchedule && (<div className="print-area"><div className="flex items-center justify-between mb-4"><h3 className={`text-lg font-bold ${dk ? 'text-white' : 'text-gray-900'}`}>Your Weekly Study Plan</h3><button onClick={() => window.print()} className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${dk ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'}`}><Printer size={14} />Print</button></div><div className="space-y-4">{generatedSchedule.days.map((day, di) => (<div key={di} className={`rounded-xl p-4 ${dk ? 'bg-gray-800' : 'bg-white shadow'}`}><h4 className={`font-semibold text-sm mb-3 ${dk ? 'text-white' : 'text-gray-900'}`}>{day.day}</h4><div className="space-y-1.5">{day.blocks.map((b, bi) => { const sm = day.blocks.slice(0, bi).reduce((a, x) => a + x.durationMinutes, 0); const sh = Math.floor(sm / 60) + 8; const st = `${String(sh).padStart(2, '0')}:${String(sm % 60).padStart(2, '0')}`; return (<div key={bi} className={`flex items-center gap-3 px-3 py-2 rounded-lg ${b.type === 'break' ? (dk ? 'bg-gray-700/50' : 'bg-gray-50') : b.type === 'revision' ? (dk ? 'bg-amber-900/20' : 'bg-amber-50') : (dk ? 'bg-blue-900/20' : 'bg-blue-50')}`}><span className={`text-xs font-mono w-12 flex-shrink-0 ${dk ? 'text-gray-500' : 'text-gray-400'}`}>{st}</span><div className={`h-2 rounded-full flex-shrink-0 ${b.type === 'break' ? 'bg-gray-400 w-2' : b.type === 'revision' ? 'bg-amber-500 w-3' : 'bg-blue-500 w-3'}`} /><span className={`text-sm flex-1 ${b.type === 'break' ? (dk ? 'text-gray-500 italic' : 'text-gray-400 italic') : (dk ? 'text-gray-200' : 'text-gray-700')}`}>{b.subjectName}</span><span className={`text-xs flex-shrink-0 ${dk ? 'text-gray-500' : 'text-gray-400'}`}>{b.durationMinutes}m</span></div>); })}</div></div>))}</div></div>)}
      {user && user.timetables.length > 0 && (<div className="mt-8"><h3 className={`text-sm font-bold mb-3 ${dk ? 'text-gray-400' : 'text-gray-500'}`}>Saved Timetables</h3><div className="space-y-2">{user.timetables.map(tt => (<div key={tt.id} className={`flex items-center justify-between px-4 py-3 rounded-xl ${dk ? 'bg-gray-800' : 'bg-white shadow'}`}><div><p className={`text-sm font-medium ${dk ? 'text-white' : 'text-gray-900'}`}>{tt.name}</p><p className={`text-xs ${dk ? 'text-gray-500' : 'text-gray-400'}`}>{tt.subjectIds.length} subjects &middot; {tt.hoursPerDay}h/day &middot; Deadline: {tt.deadlineDate}</p></div><div className="flex gap-2"><button onClick={() => setGeneratedSchedule(tt.schedule)} className={`px-3 py-1.5 rounded-lg text-xs font-medium ${dk ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'}`}>View</button><button onClick={() => onDeleteTimetable(tt.id)} className={`p-1.5 rounded-lg ${dk ? 'hover:bg-gray-700 text-gray-500' : 'hover:bg-gray-100 text-gray-400'}`}><Trash2 size={14} /></button></div></div>))}</div></div>)}
    </div>
  );
}
