import React, { useState } from 'react';
import { Plus, Trash2, CheckCircle, Circle, MoreVertical, Sparkles, Loader2 } from 'lucide-react';
import { Task, TaskPriority, TaskStatus } from '../types';
import { optimizeSchedule } from '../services/geminiService';

interface TaskBoardProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
}

const TaskBoard: React.FC<TaskBoardProps> = ({ tasks, setTasks }) => {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isOptimizing, setIsOptimizing] = useState(false);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newTask: Task = {
      id: crypto.randomUUID(),
      title: newTaskTitle,
      priority: TaskPriority.MEDIUM,
      status: TaskStatus.TODO,
      createdAt: Date.now(),
      estimatedMinutes: 30,
    };

    setTasks([newTask, ...tasks]);
    setNewTaskTitle('');
  };

  const toggleTaskStatus = (id: string) => {
    setTasks(tasks.map(t => 
      t.id === id 
        ? { ...t, status: t.status === TaskStatus.COMPLETED ? TaskStatus.TODO : TaskStatus.COMPLETED } 
        : t
    ));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const handleOptimize = async () => {
    setIsOptimizing(true);
    try {
      const plan = await optimizeSchedule(tasks);
      
      const optimizedTasks = [...tasks];
      plan.tasks.forEach(suggestion => {
        const taskIndex = optimizedTasks.findIndex(t => t.id === suggestion.originalId);
        if (taskIndex !== -1) {
          optimizedTasks[taskIndex] = {
            ...optimizedTasks[taskIndex],
            priority: suggestion.suggestedPriority,
            estimatedMinutes: suggestion.estimatedMinutes,
            // We could store the AI reasoning in the task if we expanded the type, for now we just apply changes
          };
        }
      });
      
      // Sort: High -> Medium -> Low
      const priorityWeight = { [TaskPriority.HIGH]: 3, [TaskPriority.MEDIUM]: 2, [TaskPriority.LOW]: 1 };
      optimizedTasks.sort((a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]);

      setTasks(optimizedTasks);
      alert(`AI Summary: ${plan.summary}`);
    } catch (error) {
      alert("Failed to optimize schedule. Try again later.");
    } finally {
      setIsOptimizing(false);
    }
  };

  const getPriorityColor = (p: TaskPriority) => {
    switch (p) {
      case TaskPriority.HIGH: return 'text-rose-400 bg-rose-400/10 border-rose-400/20';
      case TaskPriority.MEDIUM: return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      case TaskPriority.LOW: return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">My Tasks</h2>
          <p className="text-slate-400">Manage your daily goals effectively.</p>
        </div>
        <button 
          onClick={handleOptimize}
          disabled={isOptimizing}
          className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-500 disabled:bg-violet-800 text-white rounded-lg transition-colors font-medium shadow-lg shadow-violet-900/20"
        >
          {isOptimizing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          AI Optimize
        </button>
      </div>

      <form onSubmit={handleAddTask} className="mb-8 relative">
        <input
          type="text"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder="Add a new task (e.g., 'Draft project report')..."
          className="w-full bg-slate-900 border border-slate-700 text-white rounded-xl py-4 px-6 pr-32 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent placeholder-slate-500 shadow-sm"
        />
        <button 
          type="submit"
          className="absolute right-2 top-2 bottom-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 rounded-lg font-medium transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add
        </button>
      </form>

      <div className="space-y-3">
        {tasks.length === 0 && (
          <div className="text-center py-12 text-slate-500">
            <p>No tasks yet. Start by adding one above!</p>
          </div>
        )}
        
        {tasks.map((task) => (
          <div 
            key={task.id} 
            className={`group flex items-center gap-4 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/50 p-4 rounded-xl transition-all ${task.status === TaskStatus.COMPLETED ? 'opacity-60' : ''}`}
          >
            <button onClick={() => toggleTaskStatus(task.id)} className="shrink-0 text-slate-400 hover:text-emerald-400 transition-colors">
              {task.status === TaskStatus.COMPLETED ? 
                <CheckCircle className="w-6 h-6 text-emerald-500" /> : 
                <Circle className="w-6 h-6" />
              }
            </button>
            
            <div className="flex-1 min-w-0">
              <h3 className={`font-medium text-lg truncate ${task.status === TaskStatus.COMPLETED ? 'text-slate-500 line-through' : 'text-slate-200'}`}>
                {task.title}
              </h3>
              <div className="flex items-center gap-3 mt-1 text-xs">
                <span className={`px-2 py-0.5 rounded border ${getPriorityColor(task.priority)}`}>
                  {task.priority}
                </span>
                <span className="text-slate-500 flex items-center gap-1">
                  ~{task.estimatedMinutes}m
                </span>
              </div>
            </div>

            <button 
              onClick={() => deleteTask(task.id)}
              className="opacity-0 group-hover:opacity-100 p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-400/10 rounded-lg transition-all"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default TaskBoard;
