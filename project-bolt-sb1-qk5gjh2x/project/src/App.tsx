import { useState } from 'react';
import { Timer, BookOpen, Calendar, Sun, Moon, User, Menu, X, GraduationCap, Download, Upload } from 'lucide-react';
import { ThemeProvider, useTheme } from './hooks/useTheme';
import { useAppState, exportProgressToFile, importProgressFromFile } from './hooks/useAppState';
import PomodoroTimer from './components/PomodoroTimer';
import SyllabusTracker from './components/SyllabusTracker';
import TimetableGenerator from './components/TimetableGenerator';
import LoginOverlay from './components/LoginOverlay';

type Page = 'timer' | 'syllabus' | 'timetable';

function AppContent() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  const state = useAppState();
  const [page, setPage] = useState<Page>('syllabus');
  const [showLogin, setShowLogin] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);

  const navItems: { id: Page; label: string; icon: typeof Timer }[] = [
    { id: 'timer', label: 'Focus Timer', icon: Timer },
    { id: 'syllabus', label: 'Syllabus', icon: BookOpen },
    { id: 'timetable', label: 'Timetable', icon: Calendar },
  ];

  const handleBackup = () => {
    if (state.users.length === 0) return;
    exportProgressToFile(state.users);
    setBackupMsg('Backup downloaded!');
    setTimeout(() => setBackupMsg(null), 2500);
  };
  const handleRestore = async () => {
    try {
      const imported = await importProgressFromFile();
      state.importUsers(imported);
      setBackupMsg(`Restored ${imported.length} profile(s)!`);
    } catch {
      setBackupMsg('Restore failed. Invalid file.');
    }
    setTimeout(() => setBackupMsg(null), 3000);
  };

  const renderBackupButtons = (compact = false) => (
    <div className={compact ? `px-3 py-2 rounded-xl ${isDark ? 'bg-gray-700/30' : 'bg-gray-50'}` : ''}>
      {compact && <p className={`text-[10px] font-bold uppercase tracking-wider mb-2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>Data</p>}
      <div className="flex gap-1.5">
        <button onClick={handleBackup} disabled={state.users.length === 0}
          className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-40 ${isDark ? 'bg-gray-600 hover:bg-gray-500 text-gray-300' : 'bg-white hover:bg-gray-100 text-gray-600 border border-gray-200'}`}>
          <Download size={12} /> Backup
        </button>
        <button onClick={handleRestore}
          className={`flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-medium transition-colors ${isDark ? 'bg-gray-600 hover:bg-gray-500 text-gray-300' : 'bg-white hover:bg-gray-100 text-gray-600 border border-gray-200'}`}>
          <Upload size={12} /> Restore
        </button>
      </div>
      {backupMsg && <p className={`text-[10px] mt-1 font-medium text-center ${backupMsg.includes('fail') ? 'text-red-400' : 'text-emerald-400'}`}>{backupMsg}</p>}
    </div>
  );

  return (
    <div className={`min-h-screen flex ${isDark ? 'bg-slate-900' : 'bg-slate-50'}`}>
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:flex flex-col w-64 flex-shrink-0 h-screen sticky top-0 p-4 ${isDark ? 'bg-gray-800/50 border-r border-gray-700/50' : 'bg-white border-r border-gray-200'}`}>
        <div className="flex items-center gap-2.5 mb-8 px-2">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center"><GraduationCap size={20} className="text-white" /></div>
          <div><h1 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>ExamPrep</h1><p className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>WAEC & JAMB</p></div>
        </div>
        <nav className="flex-1 space-y-1">
          {navItems.map(item => (<button key={item.id} onClick={() => setPage(item.id)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${page === item.id ? (isDark ? 'bg-blue-600/20 text-blue-400' : 'bg-blue-50 text-blue-700') : (isDark ? 'text-gray-400 hover:bg-gray-700/50 hover:text-gray-200' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700')}`}><item.icon size={18} />{item.label}</button>))}
        </nav>
        <div className="space-y-2 mt-auto">
          {renderBackupButtons(true)}
          <button onClick={toggleTheme} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${isDark ? 'text-gray-400 hover:bg-gray-700/50 hover:text-gray-200' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'}`}>
            {isDark ? <Sun size={18} /> : <Moon size={18} />}{isDark ? 'Light Mode' : 'Dark Mode'}
          </button>
          <button onClick={() => setShowLogin(true)} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${state.currentUser ? (isDark ? 'bg-blue-900/20 text-blue-400' : 'bg-blue-50 text-blue-700') : (isDark ? 'text-gray-400 hover:bg-gray-700/50 hover:text-gray-200' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700')}`}>
            <User size={18} />{state.currentUser ? state.currentUser.name : 'Sign In'}
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-40">
        <div className={`flex items-center justify-between px-4 py-3 ${isDark ? 'bg-gray-800/95 backdrop-blur-sm border-b border-gray-700/50' : 'bg-white/95 backdrop-blur-sm border-b border-gray-200 shadow-sm'}`}>
          <button onClick={() => setSidebarOpen(true)} className={`p-1.5 rounded-lg ${isDark ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-600'}`}><Menu size={20} /></button>
          <div className="flex items-center gap-2"><GraduationCap size={20} className="text-blue-500" /><span className={`font-bold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>ExamPrep</span></div>
          <div className="flex items-center gap-1">
            <button onClick={toggleTheme} className={`p-1.5 rounded-lg ${isDark ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-600'}`}>{isDark ? <Sun size={18} /> : <Moon size={18} />}</button>
            <button onClick={() => setShowLogin(true)} className={`p-1.5 rounded-lg ${isDark ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-600'}`}><User size={18} /></button>
          </div>
        </div>
      </div>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className={`relative w-72 h-full p-4 ${isDark ? 'bg-gray-800' : 'bg-white'}`}>
            <button onClick={() => setSidebarOpen(false)} className={`absolute top-4 right-4 p-1 rounded-lg ${isDark ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}><X size={20} /></button>
            <div className="flex items-center gap-2.5 mb-8 px-2"><div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center"><GraduationCap size={20} className="text-white" /></div><div><h1 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>ExamPrep</h1><p className={`text-[10px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>WAEC & JAMB</p></div></div>
            <nav className="space-y-1">{navItems.map(item => (<button key={item.id} onClick={() => { setPage(item.id); setSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${page === item.id ? (isDark ? 'bg-blue-600/20 text-blue-400' : 'bg-blue-50 text-blue-700') : (isDark ? 'text-gray-400 hover:bg-gray-700/50' : 'text-gray-500 hover:bg-gray-50')}`}><item.icon size={18} />{item.label}</button>))}</nav>
            <div className="mt-6">{renderBackupButtons(true)}</div>
          </div>
        </div>
      )}

      {/* Main */}
      <main className="flex-1 min-h-screen lg:h-screen lg:overflow-y-auto pt-14 lg:pt-0 pb-20 lg:pb-0">
        <div className="max-w-5xl mx-auto p-4 lg:p-8">
          {state.currentUser && page === 'syllabus' && (
            <div className={`rounded-2xl p-5 mb-6 ${isDark ? 'bg-gradient-to-r from-blue-900/40 to-blue-800/20 border border-blue-800/30' : 'bg-gradient-to-r from-blue-50 to-blue-100/50 border border-blue-200'}`}>
              <p className={`text-sm ${isDark ? 'text-blue-300' : 'text-blue-600'}`}>Welcome back,</p>
              <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{state.currentUser.name}</h2>
              <p className={`text-xs mt-1 ${isDark ? 'text-blue-400/70' : 'text-blue-500'}`}>Keep pushing towards your exam goals!</p>
            </div>
          )}
          {!state.currentUser && (
            <div className={`rounded-2xl p-5 mb-6 text-center ${isDark ? 'bg-gray-800' : 'bg-white shadow'}`}>
              <GraduationCap size={32} className="text-blue-500 mx-auto mb-2" />
              <h2 className={`text-lg font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>WAEC & JAMB Exam Prep</h2>
              <p className={`text-sm mb-3 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Track your syllabus, manage study time, and ace your exams.</p>
              <button onClick={() => setShowLogin(true)} className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 transition-colors">Create Profile to Save Progress</button>
            </div>
          )}
          {page === 'timer' && <PomodoroTimer user={state.currentUser} onUpdateSettings={state.updateTimerSettings} />}
          {page === 'syllabus' && <SyllabusTracker user={state.currentUser} onToggleTopic={state.toggleTopic} onSetExamSubjects={state.setExamSubjects} />}
          {page === 'timetable' && <TimetableGenerator user={state.currentUser} onAddTimetable={state.addTimetable} onDeleteTimetable={state.deleteTimetable} />}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className={`lg:hidden fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around px-2 py-2 ${isDark ? 'bg-gray-800/95 backdrop-blur-sm border-t border-gray-700/50' : 'bg-white/95 backdrop-blur-sm border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]'}`}>
        {navItems.map(item => (<button key={item.id} onClick={() => setPage(item.id)} className={`flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-xl transition-all ${page === item.id ? (isDark ? 'text-blue-400' : 'text-blue-600') : (isDark ? 'text-gray-500' : 'text-gray-400')}`}><item.icon size={20} /><span className="text-[10px] font-medium">{item.label}</span></button>))}
      </nav>

      {showLogin && <LoginOverlay users={state.users} currentUserId={state.currentUserId} onAddUser={state.addUser} onSwitchUser={state.switchUser} onLogout={state.logout} onDeleteUser={state.deleteUser} onImportUsers={state.importUsers} onClose={() => setShowLogin(false)} />}
    </div>
  );
}

export default function App() { return <ThemeProvider><AppContent /></ThemeProvider>; }
