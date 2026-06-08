import React, { useState, useEffect, useRef } from 'react';
import { 
  CheckSquare, 
  Square, 
  Trash2, 
  History, 
  Plus, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  X, 
  Search, 
  RotateCcw, 
  Sparkles,
  Layers,
  Flame,
  Filter
} from 'lucide-react';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [history, setHistory] = useState([]);
  const [taskText, setTaskText] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [category, setCategory] = useState('Work');
  const [historyFilter, setHistoryFilter] = useState('All');
  const [historySearch, setHistorySearch] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const savedTodos = localStorage.getItem('zendo_todos');
    const savedHistory = localStorage.getItem('zendo_history');
    if (savedTodos) setTodos(JSON.parse(savedTodos));
    if (savedHistory) setHistory(JSON.parse(savedHistory));
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('zendo_todos', JSON.stringify(todos));
      localStorage.setItem('zendo_history', JSON.stringify(history));
    }
  }, [todos, history, isLoaded]);

  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const getFormattedTime = () => {
    return new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getFormattedDate = () => {
    return new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const handleAddTodo = (e) => {
    e.preventDefault();
    if (!taskText.trim()) {
      showToast('Task details cannot be empty!', 'error');
      return;
    }

    const newTodo = {
      id: 'task_' + Date.now(),
      text: taskText.trim(),
      priority,
      category,
      completed: false,
      createdAt: `${getFormattedDate()} at ${getFormattedTime()}`
    };

    const newHistoryItem = {
      id: 'hist_' + Date.now(),
      taskId: newTodo.id,
      taskText: newTodo.text,
      category: newTodo.category,
      action: 'Created',
      date: getFormattedDate(),
      timestamp: getFormattedTime()
    };

    setTodos([newTodo, ...todos]);
    setHistory([newHistoryItem, ...history]);
    setTaskText('');
    showToast(`"${newTodo.text}" created successfully.`);
  };

  const handleToggleTodo = (id) => {
    // Find the item first to safely calculate the toggle state
    const todo = todos.find((t) => t.id === id);
    if (!todo) return;

    const updatedState = !todo.completed;
    
    // Log to audit history
    const newHistoryItem = {
      id: 'hist_' + Date.now(),
      taskId: todo.id,
      taskText: todo.text,
      category: todo.category,
      action: updatedState ? 'Completed' : 'Reverted (Not Done)',
      date: getFormattedDate(),
      timestamp: getFormattedTime()
    };
    
    // Perform state updates separately as peers (avoid nesting setstate triggers)
    setTodos((prevTodos) =>
      prevTodos.map((t) => (t.id === id ? { ...t, completed: updatedState } : t))
    );
    setHistory((prevHist) => [newHistoryItem, ...prevHist]);
    
    showToast(
      updatedState 
        ? `Completed: "${todo.text}"` 
        : `Marked "${todo.text}" as unfinished.`
    );
  };

  const handleDeleteTodo = (id) => {
    const todoToDelete = todos.find((todo) => todo.id === id);
    if (!todoToDelete) return;

    const newHistoryItem = {
      id: 'hist_' + Date.now(),
      taskId: todoToDelete.id,
      taskText: todoToDelete.text,
      category: todoToDelete.category,
      action: 'Deleted',
      date: getFormattedDate(),
      timestamp: getFormattedTime()
    };

    setTodos((prevTodos) => prevTodos.filter((todo) => todo.id !== id));
    setHistory((prevHist) => [newHistoryItem, ...prevHist]);
    showToast(`Removed "${todoToDelete.text}".`, 'error');
  };

  const handleClearHistory = () => {
    setHistory([]);
    showToast('Activity ledger cleared.', 'info');
  };

  const totalTasks = todos.length;
  const completedTasks = todos.filter((todo) => todo.completed).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const filteredHistory = history.filter((item) => {
    const matchesFilter = historyFilter === 'All' || item.action === historyFilter;
    const matchesSearch = item.taskText.toLowerCase().includes(historySearch.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getGroupedHistory = () => {
    const groups = {};
    filteredHistory.forEach((item) => {
      const dateKey = item.date || (item.timestamp && item.timestamp.includes(' - ') ? item.timestamp.split(' - ')[0] : getFormattedDate());
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(item);
    });
    return groups;
  };

  const groupedHistory = getGroupedHistory();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 md:p-8 selection:bg-indigo-500 selection:text-white">
      
      {/* Toast Notification Deck */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center justify-between p-4 rounded-xl shadow-2xl border transition-all duration-300 transform translate-y-0 ${
              toast.type === 'error'
                ? 'bg-rose-950/90 border-rose-800 text-rose-200'
                : toast.type === 'info'
                ? 'bg-cyan-950/90 border-cyan-800 text-cyan-200'
                : 'bg-emerald-950/90 border-emerald-800 text-emerald-200'
            }`}
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 flex-shrink-0" />
              <p className="text-xs font-semibold">{toast.message}</p>
            </div>
            <button
              onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
              className="text-slate-400 hover:text-white ml-3"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto">
        
        {/* Header section */}
        <header className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-800 pb-6 mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-xl text-white shadow-lg shadow-indigo-500/20">
                <CheckSquare className="w-6 h-6" />
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-indigo-400 bg-clip-text text-transparent">
                ZenDo
              </h1>
              <span className="text-xs px-2 py-0.5 bg-indigo-950 border border-indigo-800/80 rounded-full font-bold text-indigo-400">
                v2.0
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1.5 flex items-center gap-2">
              <Clock className="w-3 h-3 text-indigo-400" />
              Realtime Task Audit Trail & Activity Ledger
            </p>
          </div>
          
          <div className="flex items-center gap-3 bg-slate-900 border border-slate-800/80 px-4 py-2 rounded-2xl">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <div className="text-right">
              <p className="text-[10px] uppercase text-slate-500 tracking-wider font-bold">Today's Date</p>
              <p className="text-xs font-semibold text-slate-200">{getFormattedDate()}</p>
            </div>
          </div>
        </header>

        {}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-slate-900/60 border border-slate-800/60 p-5 rounded-2xl relative overflow-hidden backdrop-blur-md">
            <span className="absolute -right-3 -bottom-3 text-slate-800/40 opacity-20 pointer-events-none"><CheckSquare className="w-24 h-24" /></span>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Boards</p>
            <h3 className="text-3xl font-black mt-2 text-white">{todos.filter(t => !t.completed).length}</h3>
            <p className="text-[10px] text-slate-500 mt-1">Pending action points</p>
          </div>

          <div className="bg-slate-900/60 border border-slate-800/60 p-5 rounded-2xl relative overflow-hidden backdrop-blur-md">
            <span className="absolute -right-3 -bottom-3 text-slate-800/40 opacity-20 pointer-events-none"><CheckCircle2 className="w-24 h-24" /></span>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Completed</p>
            <h3 className="text-3xl font-black mt-2 text-emerald-400">{completedTasks}</h3>
            <p className="text-[10px] text-slate-500 mt-1">All accomplishments</p>
          </div>

          <div className="bg-slate-900/60 border border-slate-800/60 p-5 rounded-2xl relative overflow-hidden backdrop-blur-md">
            <span className="absolute -right-3 -bottom-3 text-slate-800/40 opacity-20 pointer-events-none"><Flame className="w-24 h-24" /></span>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Efficiency</p>
            <div className="flex items-baseline gap-2 mt-2">
              <h3 className="text-3xl font-black text-indigo-400">{completionRate}%</h3>
              <span className="text-[10px] font-semibold text-slate-400">rate</span>
            </div>
            <div className="w-full bg-slate-800 h-1 rounded-full mt-2 overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-500 to-violet-400 h-full transition-all duration-500" style={{ width: `${completionRate}%` }}></div>
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800/60 p-5 rounded-2xl relative overflow-hidden backdrop-blur-md">
            <span className="absolute -right-3 -bottom-3 text-slate-800/40 opacity-20 pointer-events-none"><History className="w-24 h-24" /></span>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Logged Actions</p>
            <h3 className="text-3xl font-black mt-2 text-indigo-300">{history.length}</h3>
            <p className="text-[10px] text-slate-500 mt-1">Total audit checkpoints</p>
          </div>
        </section>

        {/* Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {}
          <div className="lg:col-span-7 flex flex-col gap-6">
            
            {/* Add Task Container */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 backdrop-blur-md">
              <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-300 mb-4 flex items-center gap-2">
                <Plus className="w-4 h-4 text-indigo-500" />
                Initialize New Todo
              </h3>
              
              <form onSubmit={handleAddTodo} className="space-y-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={taskText}
                    onChange={(e) => setTaskText(e.target.value)}
                    placeholder="What requires focus today?"
                    className="flex-grow bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent transition-all"
                  />
                  <button
                    type="submit"
                    className="bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white px-5 py-3 rounded-xl font-bold text-sm shadow-lg shadow-indigo-600/20 transition-all flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Create</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase font-black text-slate-500 tracking-wider mb-2">Priority Mode</label>
                    <div className="grid grid-cols-3 gap-1 bg-slate-950/80 border border-slate-800 p-1 rounded-xl">
                      {['Low', 'Medium', 'High'].map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPriority(p)}
                          className={`text-xs py-1.5 rounded-lg font-semibold transition-all ${
                            priority === p 
                              ? 'bg-indigo-600 text-white' 
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-black text-slate-500 tracking-wider mb-2">Category Section</label>
                    <div className="grid grid-cols-3 gap-1 bg-slate-950/80 border border-slate-800 p-1 rounded-xl">
                      {['Work', 'Personal', 'Other'].map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setCategory(c)}
                          className={`text-xs py-1.5 rounded-lg font-semibold transition-all ${
                            category === c 
                              ? 'bg-violet-600 text-white' 
                              : 'text-slate-400 hover:text-white'
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </form>
            </div>

            {/* Tasks Board List */}
            <div className="bg-slate-900/20 border border-slate-800/50 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-300 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-indigo-400" />
                  Your Active Board
                </h3>
                <span className="text-xs bg-slate-800 px-3 py-1 rounded-full text-slate-300 font-semibold">
                  {todos.length} {todos.length === 1 ? 'task' : 'tasks'} remaining
                </span>
              </div>

              {todos.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-4 border border-dashed border-slate-800 rounded-2xl text-center bg-slate-900/10">
                  <div className="p-4 bg-slate-900 border border-slate-800 rounded-full text-slate-500 mb-3">
                    <CheckSquare className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-300">Total peace of mind</h4>
                  <p className="text-xs text-slate-500 max-w-xs mt-1">There are no outstanding responsibilities. Write your goal above and generate actions!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {todos.map((todo) => (
                    <div
                      key={todo.id}
                      className={`group flex items-center justify-between p-4 rounded-xl border transition-all duration-300 ${
                        todo.completed 
                          ? 'bg-slate-950/40 border-slate-900/80 opacity-60' 
                          : 'bg-slate-900/40 hover:bg-slate-900/70 border-slate-800/80 shadow-md'
                      }`}
                    >
                      <div className="flex items-center gap-4 flex-grow min-w-0">
                        <button
                          onClick={() => handleToggleTodo(todo.id)}
                          className="text-slate-400 hover:text-indigo-400 transition-colors flex-shrink-0"
                        >
                          {todo.completed ? (
                            <CheckCircle2 className="w-5 h-5 text-indigo-400" />
                          ) : (
                            <Square className="w-5 h-5" />
                          )}
                        </button>

                        <div className="min-w-0">
                          <p className={`text-sm font-medium leading-relaxed truncate ${todo.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                            {todo.text}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                              todo.priority === 'High' 
                                ? 'bg-rose-950 text-rose-300 border border-rose-800/40' 
                                : todo.priority === 'Medium'
                                ? 'bg-amber-950 text-amber-300 border border-amber-800/40'
                                : 'bg-slate-900 text-slate-300 border border-slate-850'
                            }`}>
                              {todo.priority} Priority
                            </span>
                            
                            <span className="text-[9px] px-1.5 py-0.5 bg-slate-900 text-slate-400 border border-slate-850 rounded-full font-medium">
                              {todo.category}
                            </span>

                            <span className="text-[9px] text-slate-500 hidden sm:inline">
                              Created {todo.createdAt}
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteTodo(todo.id)}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-rose-500 hover:bg-rose-950/40 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 ml-4 flex-shrink-0"
                        title="Delete Task"
                      >
                        <Trash2 className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Audit History Ledger grouped by day (Col-span 5) */}
          {}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 backdrop-blur-md">
              <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-slate-800 rounded-lg text-indigo-400">
                    <History className="w-4 h-4" />
                  </span>
                  <h3 className="text-sm font-extrabold uppercase tracking-widest text-slate-200">
                    Audit Log Ledger
                  </h3>
                </div>
                {history.length > 0 && (
                  <button
                    onClick={handleClearHistory}
                    className="text-[10px] uppercase font-extrabold tracking-wider text-rose-400 hover:text-rose-300 transition-colors flex items-center gap-1 bg-rose-950/20 border border-rose-900/30 px-2 py-1 rounded-md"
                  >
                    <X className="w-3 h-3" />
                    Clear
                  </button>
                )}
              </div>

              <div className="space-y-3 mb-4">
                <div className="relative">
                  <Search className="w-4.5 h-4.5 absolute left-3 top-2.5 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search history records..."
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-300 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-600 transition-all"
                  />
                </div>

                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase mr-1 flex items-center gap-1">
                    <Filter className="w-3 h-3" /> Actions:
                  </span>
                  {['All', 'Created', 'Completed', 'Reverted (Not Done)', 'Deleted'].map((actionOpt) => (
                    <button
                      key={actionOpt}
                      onClick={() => setHistoryFilter(actionOpt)}
                      className={`text-[9px] px-2.5 py-1 rounded-md border font-bold transition-all whitespace-nowrap ${
                        historyFilter === actionOpt 
                          ? 'bg-indigo-600/20 border-indigo-500/80 text-indigo-300' 
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-300'
                      }`}
                    >
                      {actionOpt}
                    </button>
                  ))}
                </div>
              </div>

              {}
              <div className="space-y-6 max-h-[460px] overflow-y-auto pr-1">
                {Object.keys(groupedHistory).length === 0 ? (
                  <div className="text-center py-10 px-4 border border-dashed border-slate-800 rounded-2xl bg-slate-950/40">
                    <History className="w-6 h-6 text-slate-600 mx-auto mb-2" />
                    <p className="text-xs text-slate-400 font-bold">No history logged</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">Change task status or create notes to test audits.</p>
                  </div>
                ) : (
                  Object.keys(groupedHistory).sort((a, b) => new Date(b) - new Date(a)).map((dateGroupKey) => (
                    <div key={dateGroupKey} className="space-y-2">
                      <div className="flex items-center justify-between bg-slate-900/80 sticky top-0 py-1.5 px-3 rounded-lg border border-slate-800/80">
                        <span className="text-xs font-black text-indigo-400 tracking-wide uppercase">
                          {dateGroupKey === getFormattedDate() ? "Today" : dateGroupKey}
                        </span>
                        <span className="text-[9px] font-bold bg-slate-950 px-2 py-0.5 text-slate-400 rounded-full border border-slate-800">
                          {groupedHistory[dateGroupKey].length} log{groupedHistory[dateGroupKey].length === 1 ? '' : 's'}
                        </span>
                      </div>

                      <div className="space-y-1.5 pl-1">
                        {groupedHistory[dateGroupKey].map((item) => {
                          const isCompleted = item.action === 'Completed';
                          const isNotDone = item.action === 'Reverted (Not Done)' || item.action === 'Deleted';
                          
                          // Custom left colored lines (Completed -> Blue, Incomplete/Deleted -> Red)
                          const auditLineClass = isCompleted 
                            ? 'border-l-4 border-blue-500 bg-blue-950/20' 
                            : isNotDone 
                            ? 'border-l-4 border-rose-500 bg-rose-950/20' 
                            : 'border-l-4 border-slate-700 bg-slate-900/40';

                          const displayTime = item.date ? item.timestamp : (item.timestamp && item.timestamp.includes(' - ') ? item.timestamp.split(' - ')[1] : item.timestamp);

                          return (
                            <div
                              key={item.id}
                              className={`p-3 border-y border-r border-slate-800/30 rounded-r-xl flex items-start gap-3 text-xs shadow-sm hover:border-slate-700 transition-all ${auditLineClass}`}
                            >
                              <span className={`mt-0.5 p-1 rounded-md flex-shrink-0 ${
                                item.action === 'Created' 
                                  ? 'bg-indigo-950/60 text-indigo-400' 
                                  : isCompleted
                                  ? 'bg-blue-950/60 text-blue-400'
                                  : 'bg-rose-950/60 text-rose-400'
                              }`}>
                                {item.action === 'Completed' ? (
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                ) : item.action === 'Deleted' ? (
                                  <Trash2 className="w-3.5 h-3.5" />
                                ) : item.action === 'Created' ? (
                                  <Plus className="w-3.5 h-3.5" />
                                ) : (
                                  <RotateCcw className="w-3.5 h-3.5" />
                                )}
                              </span>

                              <div className="min-w-0 flex-grow">
                                <div className="flex items-center justify-between mb-0.5">
                                  <span className={`text-[10px] font-bold uppercase tracking-wide ${
                                    item.action === 'Created' 
                                      ? 'text-indigo-400' 
                                      : isCompleted
                                      ? 'text-blue-400'
                                      : 'text-rose-400'
                                  }`}>
                                    {item.action}
                                  </span>
                                  <span className="text-[9px] text-slate-500 font-medium">
                                    {displayTime}
                                  </span>
                                </div>
                                <p className="text-slate-300 font-medium break-words">
                                  {item.text || item.taskText}
                                </p>
                                {item.category && (
                                  <span className="inline-block mt-1 text-[8px] uppercase tracking-wider bg-slate-900 border border-slate-800/40 text-slate-400 px-1 py-0.5 rounded">
                                    {item.category}
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}