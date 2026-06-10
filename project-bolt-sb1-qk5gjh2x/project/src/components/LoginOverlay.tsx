import { useState } from 'react';
import { X, User, Mail, LogIn, Trash2, ChevronDown, Download, Upload } from 'lucide-react';
import { UserState, exportProgressToFile, importProgressFromFile } from '../hooks/useAppState';
import { useTheme } from '../hooks/useTheme';

interface Props { users: UserState[]; currentUserId: string | null; onAddUser: (n: string, e: string) => UserState; onSwitchUser: (id: string) => void; onLogout: () => void; onDeleteUser: (id: string) => void; onImportUsers: (u: UserState[]) => void; onClose: () => void; }

export default function LoginOverlay({ users, currentUserId, onAddUser, onSwitchUser, onLogout, onDeleteUser, onImportUsers, onClose }: Props) {
  const { theme } = useTheme(); const dk = theme === 'dark';
  const [name, setName] = useState(''), [email, setEmail] = useState(''), [showSwitcher, setShowSwitcher] = useState(false), [confirmDelete, setConfirmDelete] = useState<string | null>(null), [importMsg, setImportMsg] = useState<string | null>(null);
  const currentUser = users.find(u => u.id === currentUserId);

  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); if (!name.trim() || !email.trim()) return; onAddUser(name.trim(), email.trim()); setName(''); setEmail(''); };
  const handleBackup = () => { if (users.length === 0) return; exportProgressToFile(users); };
  const handleRestore = async () => { try { const imp = await importProgressFromFile(); onImportUsers(imp); setImportMsg(`Restored ${imp.length} profile(s)!`); } catch { setImportMsg('Restore failed. Invalid file.'); } setTimeout(() => setImportMsg(null), 3000); };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
      <div className={`w-full max-w-md rounded-2xl shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto ${dk ? 'bg-gray-800' : 'bg-white'}`}>
        <button onClick={onClose} className={`absolute top-4 right-4 p-1 rounded-lg ${dk ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-500'}`}><X size={20} /></button>
        <h2 className={`text-xl font-bold mb-1 ${dk ? 'text-white' : 'text-gray-900'}`}>Student Profile</h2>
        <p className={`text-sm mb-5 ${dk ? 'text-gray-400' : 'text-gray-500'}`}>Sign in or create a profile to save your progress</p>
        {currentUser && (
          <div className={`rounded-xl p-4 mb-4 ${dk ? 'bg-blue-900/30 border border-blue-800' : 'bg-blue-50 border border-blue-200'}`}>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${dk ? 'bg-blue-600' : 'bg-blue-500'}`}>{currentUser.name[0].toUpperCase()}</div>
              <div><p className={`font-semibold ${dk ? 'text-white' : 'text-gray-900'}`}>{currentUser.name}</p><p className={`text-sm ${dk ? 'text-gray-400' : 'text-gray-500'}`}>{currentUser.email}</p></div>
            </div>
          </div>
        )}
        {users.length > 1 && (
          <div className="mb-4">
            <button onClick={() => setShowSwitcher(!showSwitcher)} className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${dk ? 'bg-gray-700 hover:bg-gray-600 text-gray-200' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}>
              <span>Switch User ({users.length} profiles)</span><ChevronDown size={16} className={`transition-transform ${showSwitcher ? 'rotate-180' : ''}`} />
            </button>
            {showSwitcher && (
              <div className={`mt-2 rounded-xl overflow-hidden border ${dk ? 'border-gray-700' : 'border-gray-200'}`}>
                {users.map(u => (
                  <div key={u.id} className={`flex items-center justify-between px-4 py-2.5 text-sm ${u.id === currentUserId ? (dk ? 'bg-blue-900/20 text-blue-400' : 'bg-blue-50 text-blue-700') : (dk ? 'text-gray-300' : 'text-gray-700')}`}>
                    <button onClick={() => { onSwitchUser(u.id); setShowSwitcher(false); }} className="flex items-center gap-2 flex-1 text-left"><User size={14} /><span className={u.id === currentUserId ? 'font-semibold' : ''}>{u.name}</span>{u.id === currentUserId && <span className="text-xs opacity-70">(active)</span>}</button>
                    {confirmDelete === u.id ? <div className="flex items-center gap-1"><button onClick={() => { onDeleteUser(u.id); setConfirmDelete(null); }} className="text-red-500 text-xs font-medium">Confirm</button><button onClick={() => setConfirmDelete(null)} className="text-xs opacity-60">Cancel</button></div> : <button onClick={() => setConfirmDelete(u.id)} className={`p-1 rounded ${dk ? 'hover:bg-gray-700 text-gray-500' : 'hover:bg-gray-200 text-gray-400'}`}><Trash2 size={14} /></button>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {currentUser && <button onClick={onLogout} className={`w-full mb-4 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${dk ? 'bg-gray-700 hover:bg-gray-600 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-600'}`}>Sign Out</button>}
        <div className={`rounded-xl p-4 mb-4 ${dk ? 'bg-gray-700/40 border border-gray-600/50' : 'bg-gray-50 border border-gray-200'}`}>
          <h3 className={`text-sm font-bold mb-3 ${dk ? 'text-gray-200' : 'text-gray-700'}`}>Backup & Restore</h3>
          <div className="flex gap-2">
            <button onClick={handleBackup} disabled={users.length === 0} className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${dk ? 'bg-gray-600 hover:bg-gray-500 text-gray-200' : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-200'}`}><Download size={14} />Backup to File</button>
            <button onClick={handleRestore} className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${dk ? 'bg-gray-600 hover:bg-gray-500 text-gray-200' : 'bg-white hover:bg-gray-100 text-gray-700 border border-gray-200'}`}><Upload size={14} />Restore from File</button>
          </div>
          {importMsg && <p className={`text-xs mt-2 font-medium ${importMsg.includes('fail') ? 'text-red-400' : 'text-emerald-400'}`}>{importMsg}</p>}
        </div>
        <form onSubmit={handleSubmit}>
          <div className="space-y-3">
            <div className="relative"><User size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${dk ? 'text-gray-500' : 'text-gray-400'}`} /><input type="text" placeholder="Full name" value={name} onChange={e => setName(e.target.value)} className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm outline-none ${dk ? 'bg-gray-700 text-white placeholder-gray-500 border border-gray-600 focus:border-blue-500' : 'bg-gray-50 text-gray-900 placeholder-gray-400 border border-gray-200 focus:border-blue-400'}`} /></div>
            <div className="relative"><Mail size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${dk ? 'text-gray-500' : 'text-gray-400'}`} /><input type="email" placeholder="Email address" value={email} onChange={e => setEmail(e.target.value)} className={`w-full pl-10 pr-4 py-2.5 rounded-xl text-sm outline-none ${dk ? 'bg-gray-700 text-white placeholder-gray-500 border border-gray-600 focus:border-blue-500' : 'bg-gray-50 text-gray-900 placeholder-gray-400 border border-gray-200 focus:border-blue-400'}`} /></div>
          </div>
          <button type="submit" disabled={!name.trim() || !email.trim()} className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"><LogIn size={16} />{currentUser ? 'Create Another Profile' : 'Create Profile & Sign In'}</button>
        </form>
      </div>
    </div>
  );
}
