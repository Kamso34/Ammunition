import { useState, useEffect, useCallback } from 'react';

export interface UserState {
  id: string; name: string; email: string;
  selectedSubjects: { examId: string; subjectIds: string[] }[];
  checkedTopics: Record<string, string[]>;
  timerSettings: { studyMinutes: number; breakMinutes: number; extremeFocus: boolean; cymbalVolume: number; };
  timetables: SavedTimetable[];
}
export interface SavedTimetable { id: string; name: string; examId: string; subjectIds: string[]; hoursPerDay: number; deadlineDate: string; createdAt: string; schedule: WeekSchedule; }
export interface WeekSchedule { days: DaySchedule[]; }
export interface DaySchedule { day: string; blocks: StudyBlock[]; }
export interface StudyBlock { subjectId: string; subjectName: string; durationMinutes: number; type: 'study' | 'break' | 'revision'; }

const STORAGE_KEY = 'waec_jamb_app_state';
function getStoredUsers(): UserState[] { try { const r = localStorage.getItem(STORAGE_KEY); if (r) return JSON.parse(r); } catch {} return []; }
function saveUsers(users: UserState[]) { localStorage.setItem(STORAGE_KEY, JSON.stringify(users)); }

export function exportProgressToFile(users: UserState[]): void {
  const data = JSON.stringify({ version: 1, users, exportedAt: new Date().toISOString() }, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `examprep-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function importProgressFromFile(): Promise<UserState[]> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = '.json';
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) { reject(new Error('No file selected')); return; }
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        if (!data.users || !Array.isArray(data.users)) { reject(new Error('Invalid backup file')); return; }
        resolve(data.users as UserState[]);
      } catch (err) { reject(err); }
    };
    input.click();
  });
}

export function useAppState() {
  const [users, setUsers] = useState<UserState[]>(getStoredUsers);
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => { try { return localStorage.getItem(`${STORAGE_KEY}_currentUser`) || null; } catch { return null; } });
  useEffect(() => { saveUsers(users); }, [users]);
  useEffect(() => { if (currentUserId) localStorage.setItem(`${STORAGE_KEY}_currentUser`, currentUserId); else localStorage.removeItem(`${STORAGE_KEY}_currentUser`); }, [currentUserId]);
  const currentUser = users.find(u => u.id === currentUserId) || null;
  const addUser = useCallback((name: string, email: string) => {
    const id = `user_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const n: UserState = { id, name, email, selectedSubjects: [], checkedTopics: {}, timerSettings: { studyMinutes: 25, breakMinutes: 5, extremeFocus: false, cymbalVolume: 0.7 }, timetables: [] };
    setUsers(p => [...p, n]); setCurrentUserId(id); return n;
  }, []);
  const switchUser = useCallback((userId: string) => setCurrentUserId(userId), []);
  const logout = useCallback(() => setCurrentUserId(null), []);
  const deleteUser = useCallback((userId: string) => { setUsers(p => p.filter(u => u.id !== userId)); if (currentUserId === userId) setCurrentUserId(null); }, [currentUserId]);
  const updateUser = useCallback((u: Partial<UserState>) => { if (!currentUserId) return; setUsers(p => p.map(x => x.id === currentUserId ? { ...x, ...u } : x)); }, [currentUserId]);
  const toggleTopic = useCallback((subjectId: string, topicId: string) => { if (!currentUserId) return; setUsers(p => p.map(u => { if (u.id !== currentUserId) return u; const e = u.checkedTopics[subjectId] || []; return { ...u, checkedTopics: { ...u.checkedTopics, [subjectId]: e.includes(topicId) ? e.filter(t => t !== topicId) : [...e, topicId] } }; })); }, [currentUserId]);
  const setExamSubjects = useCallback((examId: string, subjectIds: string[]) => { if (!currentUserId) return; setUsers(p => p.map(u => { if (u.id !== currentUserId) return u; return { ...u, selectedSubjects: [...u.selectedSubjects.filter(s => s.examId !== examId), { examId, subjectIds }] }; })); }, [currentUserId]);
  const updateTimerSettings = useCallback((s: Partial<UserState['timerSettings']>) => { if (!currentUserId) return; setUsers(p => p.map(u => u.id !== currentUserId ? u : { ...u, timerSettings: { ...u.timerSettings, ...s } })); }, [currentUserId]);
  const addTimetable = useCallback((t: SavedTimetable) => { if (!currentUserId) return; setUsers(p => p.map(u => u.id !== currentUserId ? u : { ...u, timetables: [...u.timetables, t] })); }, [currentUserId]);
  const deleteTimetable = useCallback((id: string) => { if (!currentUserId) return; setUsers(p => p.map(u => u.id !== currentUserId ? u : { ...u, timetables: u.timetables.filter(t => t.id !== id) })); }, [currentUserId]);
  const importUsers = useCallback((imported: UserState[]) => { setUsers(p => { const existingIds = new Set(p.map(u => u.id)); const merged = [...p]; for (const iu of imported) { if (existingIds.has(iu.id)) { const idx = merged.findIndex(u => u.id === iu.id); merged[idx] = { ...merged[idx], ...iu, checkedTopics: { ...merged[idx].checkedTopics, ...iu.checkedTopics } }; } } return [...merged, ...imported.filter(u => !existingIds.has(u.id))]; }); }, []);
  return { users, currentUser, currentUserId, addUser, switchUser, logout, deleteUser, updateUser, toggleTopic, setExamSubjects, updateTimerSettings, addTimetable, deleteTimetable, importUsers };
}
