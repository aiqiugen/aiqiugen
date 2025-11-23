import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import TaskBoard from './components/TaskBoard';
import FocusTimer from './components/FocusTimer';
import Insights from './components/Insights';
import { Task, ViewState, FocusSession } from './types';
import { LayoutDashboard } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  
  // State with LocalStorage Initialization
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('timemaster_tasks');
    return saved ? JSON.parse(saved) : [];
  });

  const [sessions, setSessions] = useState<FocusSession[]>(() => {
    const saved = localStorage.getItem('timemaster_sessions');
    return saved ? JSON.parse(saved) : [];
  });

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem('timemaster_tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('timemaster_sessions', JSON.stringify(sessions));
  }, [sessions]);

  const addSession = (session: FocusSession) => {
    setSessions(prev => [session, ...prev]);
  };

  // Helper for dashboard summary
  const getDashboardStats = () => {
    const todo = tasks.filter(t => t.status !== 'Completed').length;
    const completedToday = tasks.filter(t => t.status === 'Completed' && new Date(t.createdAt).toDateString() === new Date().toDateString()).length;
    const focusMinutesToday = sessions
        .filter(s => new Date(s.startTime).toDateString() === new Date().toDateString())
        .reduce((acc, s) => acc + s.durationMinutes, 0);
    return { todo, completedToday, focusMinutesToday };
  };

  const stats = getDashboardStats();

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return (
          <div className="p-8 max-w-5xl mx-auto">
            <header className="mb-10">
              <h1 className="text-4xl font-bold text-white mb-2">Welcome Back</h1>
              <p className="text-slate-400 text-lg">Here's your productivity overview for today.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
               <div onClick={() => setCurrentView('tasks')} className="bg-indigo-600 rounded-2xl p-6 text-white cursor-pointer hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-900/20">
                  <p className="text-indigo-200 font-medium mb-1">Pending Tasks</p>
                  <p className="text-5xl font-bold">{stats.todo}</p>
               </div>
               <div onClick={() => setCurrentView('timer')} className="bg-emerald-600 rounded-2xl p-6 text-white cursor-pointer hover:bg-emerald-500 transition-colors shadow-lg shadow-emerald-900/20">
                  <p className="text-emerald-200 font-medium mb-1">Focus Minutes</p>
                  <p className="text-5xl font-bold">{stats.focusMinutesToday}</p>
               </div>
               <div onClick={() => setCurrentView('analytics')} className="bg-slate-700 rounded-2xl p-6 text-white cursor-pointer hover:bg-slate-600 transition-colors shadow-lg">
                  <p className="text-slate-300 font-medium mb-1">Completed Today</p>
                  <p className="text-5xl font-bold">{stats.completedToday}</p>
               </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
               <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-white">Recent Activity</h3>
                    <span className="text-sm text-slate-500">Last 5 sessions</span>
                  </div>
                  <div className="space-y-4">
                     {sessions.slice(0, 5).map(s => {
                        const task = tasks.find(t => t.id === s.taskId);
                        return (
                           <div key={s.id} className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
                              <span className="text-slate-200 truncate font-medium">{task?.title || 'Focus Session'}</span>
                              <span className="text-indigo-400 font-mono text-sm">{s.durationMinutes} min</span>
                           </div>
                        )
                     })}
                     {sessions.length === 0 && <p className="text-slate-500">No recent activity.</p>}
                  </div>
               </div>
               
                <div className="bg-gradient-to-br from-indigo-900 to-slate-900 rounded-2xl p-6 border border-indigo-500/20">
                   <h3 className="text-xl font-bold text-white mb-4">Quick Start</h3>
                   <p className="text-indigo-200 mb-6">Ready to get into flow state? Pick a high priority task and start the timer immediately.</p>
                   <button 
                    onClick={() => setCurrentView('timer')}
                    className="w-full py-4 bg-white text-indigo-900 rounded-xl font-bold hover:bg-indigo-50 transition-colors"
                   >
                     Start Focus Session
                   </button>
                </div>
            </div>
          </div>
        );
      case 'tasks':
        return <TaskBoard tasks={tasks} setTasks={setTasks} />;
      case 'timer':
        return <FocusTimer tasks={tasks} addSession={addSession} />;
      case 'analytics':
        return <Insights sessions={sessions} tasks={tasks} />;
      default:
        return <div>View not found</div>;
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-950 text-slate-200 font-sans selection:bg-indigo-500 selection:text-white">
      <Sidebar currentView={currentView} onChangeView={setCurrentView} />
      <main className="flex-1 overflow-y-auto relative">
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
