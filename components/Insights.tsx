import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { FocusSession, Task } from '../types';
import { getProductivityCoachAdvice } from '../services/geminiService';
import { Sparkles, TrendingUp, Award, Clock } from 'lucide-react';

interface InsightsProps {
  sessions: FocusSession[];
  tasks: Task[];
}

const Insights: React.FC<InsightsProps> = ({ sessions, tasks }) => {
  const [advice, setAdvice] = useState<string>('');
  const [loadingAdvice, setLoadingAdvice] = useState(false);

  // Calculate stats
  const totalFocusMinutes = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  const completedTasks = tasks.filter(t => t.status === 'Completed');
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks.length / totalTasks) * 100) : 0;

  // Prepare Chart Data (Last 7 days approx - strictly speaking we should group by date)
  // Simplified for demo: Group by Session Label or generic "Focus"
  const chartData = [
    { name: 'Focus', value: totalFocusMinutes },
    { name: 'Break', value: Math.round(totalFocusMinutes * 0.2) }, // Fake break data for visual if needed, or real logs
  ];

  // Let's make chart data show Focus Minutes per Task ID (Top 5)
  const taskFocusMap: Record<string, number> = {};
  sessions.forEach(s => {
    const key = s.taskId ? tasks.find(t => t.id === s.taskId)?.title || 'Unknown Task' : 'General Focus';
    taskFocusMap[key] = (taskFocusMap[key] || 0) + s.durationMinutes;
  });
  
  const focusChartData = Object.keys(taskFocusMap).map(k => ({
    name: k.length > 10 ? k.substring(0, 10) + '...' : k,
    minutes: taskFocusMap[k]
  })).sort((a,b) => b.minutes - a.minutes).slice(0, 5);


  useEffect(() => {
    const fetchAdvice = async () => {
      setLoadingAdvice(true);
      const msg = await getProductivityCoachAdvice(completedTasks, sessions);
      setAdvice(msg);
      setLoadingAdvice(false);
    };
    
    // Only fetch if we have some data
    if (sessions.length > 0 || completedTasks.length > 0) {
        fetchAdvice();
    }
  }, [sessions.length, completedTasks.length]);

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <h2 className="text-3xl font-bold text-white mb-6">Productivity Insights</h2>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
          <div className="flex items-center gap-3 text-indigo-400 mb-2">
            <Clock className="w-5 h-5" />
            <h3 className="font-semibold text-sm uppercase tracking-wider">Total Focus Time</h3>
          </div>
          <p className="text-4xl font-bold text-white">
            {Math.floor(totalFocusMinutes / 60)}<span className="text-lg text-slate-500 font-normal">h</span> {totalFocusMinutes % 60}<span className="text-lg text-slate-500 font-normal">m</span>
          </p>
        </div>

        <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
          <div className="flex items-center gap-3 text-emerald-400 mb-2">
            <Award className="w-5 h-5" />
            <h3 className="font-semibold text-sm uppercase tracking-wider">Tasks Completed</h3>
          </div>
          <p className="text-4xl font-bold text-white">
            {completedTasks.length} <span className="text-lg text-slate-500 font-normal">/ {totalTasks}</span>
          </p>
        </div>

        <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
          <div className="flex items-center gap-3 text-rose-400 mb-2">
            <TrendingUp className="w-5 h-5" />
            <h3 className="font-semibold text-sm uppercase tracking-wider">Completion Rate</h3>
          </div>
          <p className="text-4xl font-bold text-white">
            {completionRate}%
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart */}
        <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 flex flex-col">
            <h3 className="text-lg font-semibold text-white mb-6">Focus Distribution</h3>
            <div className="h-64 w-full">
                {focusChartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={focusChartData}>
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                        <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                            cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                        />
                        <Bar dataKey="minutes" fill="#6366f1" radius={[4, 4, 0, 0]}>
                            {focusChartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={['#6366f1', '#8b5cf6', '#d946ef', '#ec4899', '#f43f5e'][index % 5]} />
                            ))}
                        </Bar>
                    </BarChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="h-full flex items-center justify-center text-slate-500">
                        No focus data recorded yet.
                    </div>
                )}
            </div>
        </div>

        {/* AI Insight Card */}
        <div className="bg-gradient-to-br from-violet-900/50 to-slate-800 p-6 rounded-2xl border border-violet-500/30 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
                <Sparkles className="w-32 h-32 text-white" />
            </div>
            
            <div className="flex items-center gap-3 mb-4">
                <div className="bg-violet-500 p-2 rounded-lg">
                    <Sparkles className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-lg font-bold text-white">AI Coach Insights</h3>
            </div>
            
            <div className="prose prose-invert">
                {loadingAdvice ? (
                    <div className="flex items-center gap-2 text-slate-300 animate-pulse">
                        Generating insights...
                    </div>
                ) : (
                    <p className="text-slate-200 text-lg leading-relaxed italic">
                        "{advice || "Complete some tasks and track your time to unlock AI insights."}"
                    </p>
                )}
            </div>

            <div className="mt-6 pt-6 border-t border-white/10 flex justify-between items-center text-sm text-slate-400">
                <span>Based on your recent activity</span>
                <span>Powered by Gemini 2.5</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Insights;
