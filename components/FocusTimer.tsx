import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, Square, SkipForward, Clock } from 'lucide-react';
import { Task, FocusSession, TaskStatus } from '../types';

interface FocusTimerProps {
  tasks: Task[];
  addSession: (session: FocusSession) => void;
}

const FocusTimer: React.FC<FocusTimerProps> = ({ tasks, addSession }) => {
  const DEFAULT_TIME = 25 * 60; // 25 minutes
  const [timeLeft, setTimeLeft] = useState(DEFAULT_TIME);
  const [isActive, setIsActive] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [mode, setMode] = useState<'FOCUS' | 'BREAK'>('FOCUS');
  
  // To track duration for the session log
  const sessionStartTimeRef = useRef<number | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      handleComplete();
    }

    return () => {
      if (interval) clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, timeLeft]);

  const toggleTimer = () => {
    if (!isActive) {
      // Start
      if (!sessionStartTimeRef.current) {
        sessionStartTimeRef.current = Date.now();
      }
      setIsActive(true);
    } else {
      // Pause
      setIsActive(false);
    }
  };

  const handleStop = () => {
    if (isActive || sessionStartTimeRef.current) {
        logSession();
    }
    setIsActive(false);
    setTimeLeft(mode === 'FOCUS' ? DEFAULT_TIME : 5 * 60);
    sessionStartTimeRef.current = null;
  };

  const handleComplete = () => {
    logSession();
    const audio = new Audio('https://actions.google.com/sounds/v1/alarms/beep_short.ogg');
    audio.play().catch(e => console.log("Audio play failed", e));
    
    // Switch modes
    if (mode === 'FOCUS') {
      setMode('BREAK');
      setTimeLeft(5 * 60); // 5 min break
    } else {
      setMode('FOCUS');
      setTimeLeft(DEFAULT_TIME);
    }
  };

  const logSession = () => {
    if (!sessionStartTimeRef.current) return;
    
    const endTime = Date.now();
    const durationSeconds = (endTime - sessionStartTimeRef.current) / 1000;
    
    if (durationSeconds > 60 && mode === 'FOCUS') { // Only log if > 1 min and in focus mode
      addSession({
        id: crypto.randomUUID(),
        taskId: selectedTaskId,
        startTime: sessionStartTimeRef.current,
        endTime: endTime,
        durationMinutes: Math.round(durationSeconds / 60),
        label: mode
      });
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = mode === 'FOCUS' 
    ? ((DEFAULT_TIME - timeLeft) / DEFAULT_TIME) * 100
    : ((300 - timeLeft) / 300) * 100;

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-100px)] p-6">
      <div className="relative w-80 h-80 md:w-96 md:h-96 flex items-center justify-center mb-12">
        {/* Outer Ring */}
        <div className="absolute inset-0 rounded-full border-8 border-slate-800"></div>
        {/* Progress Ring (SVG) */}
        <svg className="absolute inset-0 w-full h-full transform -rotate-90 drop-shadow-2xl">
          <circle
            cx="50%"
            cy="50%"
            r="46%"
            strokeWidth="16"
            stroke={mode === 'FOCUS' ? '#6366f1' : '#10b981'}
            fill="transparent"
            strokeDasharray="289" // Approx circumference
            strokeDashoffset={289 - (289 * progress) / 100}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-linear"
          />
        </svg>
        
        <div className="flex flex-col items-center z-10">
          <div className="text-7xl md:text-8xl font-bold font-mono tracking-tighter text-white mb-2">
            {formatTime(timeLeft)}
          </div>
          <span className={`text-sm font-semibold tracking-widest uppercase ${mode === 'FOCUS' ? 'text-indigo-400' : 'text-emerald-400'}`}>
            {mode === 'FOCUS' ? 'Focus Mode' : 'Break Time'}
          </span>
        </div>
      </div>

      <div className="w-full max-w-md space-y-8">
        {/* Task Selection */}
        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
            <label className="block text-xs uppercase text-slate-500 font-bold mb-2">Working On</label>
            <select
                value={selectedTaskId || ''}
                onChange={(e) => setSelectedTaskId(e.target.value || null)}
                className="w-full bg-slate-900 text-white p-3 rounded-lg border border-slate-700 focus:ring-2 focus:ring-indigo-500 outline-none"
            >
                <option value="">General Focus (No specific task)</option>
                {tasks.filter(t => t.status !== TaskStatus.COMPLETED).map(t => (
                    <option key={t.id} value={t.id}>{t.title}</option>
                ))}
            </select>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-6">
            {isActive ? (
                 <button 
                 onClick={toggleTimer}
                 className="w-16 h-16 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-900 flex items-center justify-center transition-all shadow-lg shadow-amber-900/20"
               >
                 <Pause className="w-8 h-8 fill-current" />
               </button>
            ) : (
                <button 
                onClick={toggleTimer}
                className="w-16 h-16 rounded-full bg-indigo-500 hover:bg-indigo-400 text-white flex items-center justify-center transition-all shadow-lg shadow-indigo-900/20"
              >
                <Play className="w-8 h-8 fill-current ml-1" />
              </button>
            )}

            <button 
                onClick={handleStop}
                className="w-12 h-12 rounded-full bg-slate-700 hover:bg-slate-600 text-white flex items-center justify-center transition-all"
            >
                <Square className="w-5 h-5 fill-current" />
            </button>
            
             <button 
                onClick={handleComplete}
                className="w-12 h-12 rounded-full bg-slate-700 hover:bg-slate-600 text-white flex items-center justify-center transition-all"
                title="Skip/Finish"
            >
                <SkipForward className="w-5 h-5 fill-current" />
            </button>
        </div>
      </div>
    </div>
  );
};

export default FocusTimer;
