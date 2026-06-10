import { useState, useMemo } from 'react';
import { ChevronDown, ChevronRight, Check, BookOpen, Target, Award } from 'lucide-react';
import { WAEC_DATA, JAMB_DATA, ExamData, Subject, Topic } from '../data/subjects';
import { useTheme } from '../hooks/useTheme';
import { UserState } from '../hooks/useAppState';

interface Props { user: UserState | null; onToggleTopic: (subjectId: string, topicId: string) => void; onSetExamSubjects: (examId: string, subjectIds: string[]) => void; }

export default function SyllabusTracker({ user, onToggleTopic, onSetExamSubjects }: Props) {
  const { theme } = useTheme(); const dk = theme === 'dark';
  const [activeExam, setActiveExam] = useState<'waec' | 'jamb'>('waec');
  const [expandedStream, setExpandedStream] = useState<string | null>(null);
  const [expandedSubject, setExpandedSubject] = useState<string | null>(null);
  const [showSubjectSelector, setShowSubjectSelector] = useState(false);
  const examData: ExamData = activeExam === 'waec' ? WAEC_DATA : JAMB_DATA;
  const userExamSelections = user?.selectedSubjects.find(s => s.examId === activeExam)?.subjectIds || [];

  const overallProgress = useMemo(() => { if (!user || userExamSelections.length === 0) return 0; let t = 0, c = 0; for (const sid of userExamSelections) { const s = examData.streams.flatMap(st => st.subjects).find(s => s.id === sid); if (!s) continue; t += s.topics.length; c += (user.checkedTopics[sid] || []).length; } return t === 0 ? 0 : Math.round((c / t) * 100); }, [user, userExamSelections, examData]);
  const getSubjectProgress = (s: Subject) => { if (!user) return 0; const c = (user.checkedTopics[s.id] || []).length; return s.topics.length === 0 ? 0 : Math.round((c / s.topics.length) * 100); };
  const isTopicChecked = (sid: string, tid: string) => user?.checkedTopics[sid]?.includes(tid) || false;
  const toggleSubjectSelection = (sid: string) => { const cur = [...userExamSelections]; if (cur.includes(sid)) onSetExamSubjects(activeExam, cur.filter(s => s !== sid)); else { if (cur.length >= examData.maxSubjects) return; onSetExamSubjects(activeExam, [...cur, sid]); } };

  return (
    <div className="max-w-4xl mx-auto">
      <div className={`flex rounded-xl p-1 mb-6 ${dk ? 'bg-gray-800' : 'bg-gray-100'}`}>
        {(['waec', 'jamb'] as const).map(exam => (<button key={exam} onClick={() => { setActiveExam(exam); setExpandedStream(null); setExpandedSubject(null); }} className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${activeExam === exam ? (dk ? 'bg-blue-600 text-white shadow-lg' : 'bg-blue-500 text-white shadow') : (dk ? 'text-gray-400 hover:text-gray-200' : 'text-gray-500 hover:text-gray-700')}`}>{exam === 'waec' ? 'WAEC' : 'JAMB (UTME)'}</button>))}
      </div>
      <div className={`rounded-2xl p-5 mb-6 ${dk ? 'bg-gray-800' : 'bg-white shadow'}`}>
        <div className="flex items-center justify-between mb-3"><div className="flex items-center gap-2"><Award size={18} className="text-blue-500" /><span className={`font-semibold ${dk ? 'text-white' : 'text-gray-900'}`}>Overall Progress</span></div><span className={`text-2xl font-bold ${overallProgress > 50 ? 'text-blue-500' : (dk ? 'text-gray-300' : 'text-gray-600')}`}>{overallProgress}%</span></div>
        <div className={`h-3 rounded-full overflow-hidden ${dk ? 'bg-gray-700' : 'bg-gray-200'}`}><div className="h-full rounded-full bg-blue-500 transition-all duration-500" style={{ width: `${overallProgress}%` }} /></div>
        <p className={`text-xs mt-2 ${dk ? 'text-gray-400' : 'text-gray-500'}`}>{userExamSelections.length} of {examData.maxSubjects} subjects selected</p>
      </div>
      <button onClick={() => setShowSubjectSelector(!showSubjectSelector)} className={`w-full flex items-center justify-between px-5 py-3 rounded-xl mb-4 transition-colors ${dk ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:bg-gray-50 shadow'}`}>
        <div className="flex items-center gap-2"><Target size={18} className="text-blue-500" /><span className={`text-sm font-semibold ${dk ? 'text-white' : 'text-gray-900'}`}>Select Your {examData.name} Subjects ({examData.minSubjects}-{examData.maxSubjects})</span></div>
        <ChevronDown size={16} className={`transition-transform ${showSubjectSelector ? 'rotate-180' : ''} ${dk ? 'text-gray-400' : 'text-gray-500'}`} />
      </button>
      {showSubjectSelector && (
        <div className={`rounded-2xl p-5 mb-6 ${dk ? 'bg-gray-800' : 'bg-white shadow'}`}>
          {examData.streams.map(stream => (<div key={stream.id} className="mb-4 last:mb-0"><h4 className={`text-xs font-bold uppercase tracking-wider mb-2 ${dk ? 'text-gray-500' : 'text-gray-400'}`}>{stream.name}</h4><div className="flex flex-wrap gap-2">{stream.subjects.map(subject => { const isSelected = userExamSelections.includes(subject.id); return (<button key={subject.id} onClick={() => toggleSubjectSelection(subject.id)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${isSelected ? 'bg-blue-600 text-white' : (dk ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200')}`}>{subject.name}</button>); })}</div></div>))}
          {userExamSelections.length < examData.minSubjects && <p className={`text-xs mt-3 ${dk ? 'text-amber-400' : 'text-amber-600'}`}>Select at least {examData.minSubjects} subjects for {examData.name}</p>}
        </div>
      )}
      {userExamSelections.length > 0 && (
        <div className="space-y-3 mb-6"><h3 className={`text-sm font-bold ${dk ? 'text-gray-400' : 'text-gray-500'}`}>Your Subjects</h3>
          {userExamSelections.map(sid => { const subject = examData.streams.flatMap(s => s.subjects).find(s => s.id === sid); if (!subject) return null; const progress = getSubjectProgress(subject); const cc = (user?.checkedTopics[subject.id] || []).length; return (<div key={sid} className={`rounded-xl p-4 ${dk ? 'bg-gray-800' : 'bg-white shadow'}`}><div className="flex items-center justify-between mb-2"><div className="flex items-center gap-2"><BookOpen size={16} className="text-blue-500" /><span className={`font-semibold text-sm ${dk ? 'text-white' : 'text-gray-900'}`}>{subject.name}</span></div><span className={`text-xs font-bold ${progress === 100 ? 'text-emerald-500' : (dk ? 'text-gray-400' : 'text-gray-500')}`}>{progress}%</span></div><div className={`h-2 rounded-full overflow-hidden ${dk ? 'bg-gray-700' : 'bg-gray-200'}`}><div className={`h-full rounded-full transition-all duration-500 ${progress === 100 ? 'bg-emerald-500' : 'bg-blue-500'}`} style={{ width: `${progress}%` }} /></div><p className={`text-xs mt-1 ${dk ? 'text-gray-500' : 'text-gray-400'}`}>{cc}/{subject.topics.length} topics covered</p></div>); })}
        </div>
      )}
      <div className="space-y-3"><h3 className={`text-sm font-bold ${dk ? 'text-gray-400' : 'text-gray-500'}`}>Browse Syllabus</h3>
        {examData.streams.map(stream => (
          <div key={stream.id} className={`rounded-xl overflow-hidden ${dk ? 'bg-gray-800' : 'bg-white shadow'}`}>
            <button onClick={() => setExpandedStream(expandedStream === stream.id ? null : stream.id)} className={`w-full flex items-center justify-between px-5 py-3.5 transition-colors ${dk ? 'hover:bg-gray-700/50' : 'hover:bg-gray-50'}`}>
              <div className="flex items-center gap-2">{expandedStream === stream.id ? <ChevronDown size={16} className="text-blue-500" /> : <ChevronRight size={16} className={dk ? 'text-gray-500' : 'text-gray-400'} />}<span className={`font-semibold text-sm ${dk ? 'text-white' : 'text-gray-900'}`}>{stream.name}</span><span className={`text-xs ${dk ? 'text-gray-500' : 'text-gray-400'}`}>({stream.subjects.length} subjects)</span></div>
            </button>
            {expandedStream === stream.id && (
              <div className={`px-4 pb-4 space-y-2 ${dk ? 'border-t border-gray-700' : 'border-t border-gray-100'}`}>
                {stream.subjects.map(subject => (
                  <div key={subject.id} className={`rounded-lg overflow-hidden ${dk ? 'bg-gray-700/30' : 'bg-gray-50'}`}>
                    <button onClick={() => setExpandedSubject(expandedSubject === subject.id ? null : subject.id)} className={`w-full flex items-center justify-between px-4 py-3 text-left transition-colors ${dk ? 'hover:bg-gray-700/50' : 'hover:bg-gray-100'}`}>
                      <div className="flex items-center gap-2 flex-1 min-w-0">{expandedSubject === subject.id ? <ChevronDown size={14} className="text-blue-500 flex-shrink-0" /> : <ChevronRight size={14} className={dk ? 'text-gray-500' : 'text-gray-400 flex-shrink-0'} />}<span className={`text-sm font-medium truncate ${dk ? 'text-gray-200' : 'text-gray-800'}`}>{subject.name}</span></div>
                      <span className={`text-xs ml-2 flex-shrink-0 ${dk ? 'text-gray-400' : 'text-gray-500'}`}>{subject.topics.length} topics</span>
                    </button>
                    {expandedSubject === subject.id && (<div className="px-4 pb-3 space-y-1.5">{subject.topics.map(topic => (<TopicRow key={topic.id} topic={topic} isChecked={isTopicChecked(subject.id, topic.id)} onToggle={() => onToggleTopic(subject.id, topic.id)} isDark={dk} />))}</div>)}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function TopicRow({ topic, isChecked, onToggle, isDark }: { topic: Topic; isChecked: boolean; onToggle: () => void; isDark: boolean }) {
  const [showSub, setShowSub] = useState(false);
  return (<div><div onClick={onToggle} className={`flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-colors ${isChecked ? (isDark ? 'bg-emerald-900/20' : 'bg-emerald-50') : (isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100')}`}>
    <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-colors ${isChecked ? 'bg-emerald-500 border-emerald-500' : (isDark ? 'border-gray-600' : 'border-gray-300')}`}>{isChecked && <Check size={12} className="text-white" />}</div>
    <span className={`text-sm flex-1 ${isChecked ? (isDark ? 'text-emerald-400 line-through' : 'text-emerald-700 line-through') : (isDark ? 'text-gray-300' : 'text-gray-700')}`}>{topic.name}</span>
    {topic.subtopics && topic.subtopics.length > 0 && <button onClick={e => { e.stopPropagation(); setShowSub(!showSub); }} className={`text-xs px-2 py-0.5 rounded ${isDark ? 'bg-gray-700 text-gray-400 hover:bg-gray-600' : 'bg-gray-200 text-gray-500 hover:bg-gray-300'}`}>{topic.subtopics.length} items</button>}
  </div>{showSub && topic.subtopics && (<div className="ml-8 mt-1 space-y-0.5">{topic.subtopics.map((st, i) => <p key={i} className={`text-xs py-1 px-2 rounded ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{st}</p>)}</div>)}</div>);
}
