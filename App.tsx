
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { User, Task, Difficulty, Rank, ShopItem, Stats } from './types';
import { getRankByLevel, calculateMaxExp, REWARDS, SHOP_ITEMS, getTitleByLevel } from './constants';

// --- Ícones de Atributos ---
const Icons = {
  FOR: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M6 4h2v16H6V4zm10 0h2v16h-2V4zM8 12h8" /></svg>,
  AGI: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M13 2L3 14h9v8l10-12h-9l1-8z" /></svg>,
  INT: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83 2.83" /></svg>,
  TEN: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>,
  VON: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2c0 0-5 5-5 8s2.24 5 5 5 5-2 5-5-5-8-5-8z" /></svg>,
  VIT: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14m-7-7h14" /></svg>
};

const getRankVisuals = (diff: Difficulty) => {
  const styles: Record<Difficulty, { borderClass: string, text: string, accent: string, btn: string }> = {
    [Difficulty.E]: { borderClass: 'border-rank-e', text: 'text-gray-400', accent: '#9ca3af', btn: 'border-gray-500 text-gray-400 hover:bg-gray-500/10' },
    [Difficulty.D]: { borderClass: 'border-rank-d', text: 'text-cyan-400', accent: '#00e5ff', btn: 'border-cyan-500 text-cyan-400 hover:bg-cyan-500/10' },
    [Difficulty.C]: { borderClass: 'border-rank-c', text: 'text-green-400', accent: '#22c55e', btn: 'border-green-500 text-green-400 hover:bg-green-500/10' },
    [Difficulty.B]: { borderClass: 'border-rank-b', text: 'text-amber-400', accent: '#f59e0b', btn: 'border-amber-500 text-amber-500 hover:bg-amber-500/10' },
    [Difficulty.A]: { borderClass: 'border-rank-a', text: 'text-amber-100', accent: '#ffd700', btn: 'border-amber-400 text-amber-400 hover:bg-amber-400/10 shadow-[0_0_15px_rgba(255,215,0,0.2)]' },
    [Difficulty.S]: { borderClass: 'border-rank-s', text: 'text-white', accent: '#ffffff', btn: 'border-white text-white hover:bg-white/10 shadow-[0_0_20px_rgba(255,255,255,0.4)]' },
  };
  return styles[diff];
};

const RadarChart: React.FC<{ stats: Stats; size: number }> = ({ stats, size }) => {
  const center = size / 2;
  const radius = size * 0.4;
  const maxVal = Math.max(...(Object.values(stats) as number[]), 50);
  const pointsData = [
    { label: 'FOR', val: stats.str }, { label: 'AGI', val: stats.agi }, { label: 'VIT', val: stats.vit },
    { label: 'INT', val: stats.int }, { label: 'TEN', val: stats.ten }, { label: 'VON', val: stats.wil },
  ];
  const getCoordinates = (index: number, value: number) => {
    const angle = (Math.PI / 3) * index - Math.PI / 2;
    const r = (value / maxVal) * radius;
    return { x: center + r * Math.cos(angle), y: center + r * Math.sin(angle) };
  };
  const polyPoints = pointsData.map((p, i) => { const coords = getCoordinates(i, p.val); return `${coords.x},${coords.y}`; }).join(' ');
  const gridPoints = (factor: number) => pointsData.map((_, i) => { const angle = (Math.PI / 3) * i - Math.PI / 2; const r = radius * factor; return `${center + r * Math.cos(angle)},${center + r * Math.sin(angle)}`; }).join(' ');
  return (
    <div className="relative flex justify-center items-center">
      <svg width={size} height={size} className="drop-shadow-[0_0_15px_rgba(0,229,255,0.4)]">
        {[0.2, 0.4, 0.6, 0.8, 1].map((f) => (<polygon key={f} points={gridPoints(f)} fill="none" stroke="rgba(0, 229, 255, 0.1)" strokeWidth="1" />))}
        {pointsData.map((_, i) => { const angle = (Math.PI / 3) * i - Math.PI / 2; return <line key={i} x1={center} y1={center} x2={center + radius * Math.cos(angle)} y2={center + radius * Math.sin(angle)} stroke="rgba(0, 229, 255, 0.1)" strokeWidth="1" />; })}
        <polygon points={polyPoints} fill="rgba(0, 229, 255, 0.25)" stroke="#00e5ff" strokeWidth="2" />
        {pointsData.map((p, i) => { const angle = (Math.PI / 3) * i - Math.PI / 2; const labelR = radius + 25; return <text key={i} x={center + labelR * Math.cos(angle)} y={center + labelR * Math.sin(angle)} fill="#00e5ff" fontSize="10" fontFamily="Orbitron" textAnchor="middle" alignmentBaseline="middle" className="font-bold">{p.label}</text>; })}
      </svg>
    </div>
  );
};

const SystemWindow: React.FC<{ title: string; children: React.ReactNode; className?: string; color?: string }> = ({ title, children, className, color = "cyan" }) => {
  const colorMap: Record<string, string> = { cyan: "border-[#00e5ff] shadow-[0_0_15px_rgba(0,229,255,0.2)]", red: "border-[#ff4444] shadow-[0_0_15px_rgba(255,68,68,0.2)]", green: "border-[#22c55e] shadow-[0_0_15px_rgba(34,197,94,0.2)]", purple: "border-[#a855f7] shadow-[0_0_15px_rgba(168,85,247,0.2)]", amber: "border-[#f59e0b] shadow-[0_0_15px_rgba(245,158,11,0.2)]" };
  const textColorMap: Record<string, string> = { cyan: "text-[#00e5ff]", red: "text-[#ff4444]", green: "text-[#22c55e]", purple: "text-[#a855f7]", amber: "text-[#f59e0b]" };
  const headerBgMap: Record<string, string> = { cyan: "bg-cyan-500/10 border-cyan-500/30", red: "bg-red-500/10 border-red-500/30", green: "bg-green-500/10 border-green-500/30", purple: "bg-purple-500/10 border-purple-500/30", amber: "bg-amber-500/10 border-amber-500/30" };
  return (
    <div className={`system-window relative overflow-hidden animate-in fade-in zoom-in duration-300 border-2 ${colorMap[color]} ${className}`}>
      <div className={`${headerBgMap[color]} border-b px-3 py-1 flex justify-between items-center`}>
        <span className={`text-[10px] font-orbitron ${textColorMap[color]} tracking-widest uppercase font-black`}>{title}</span>
        <div className="flex gap-1"><div className="w-1.5 h-1.5 bg-white/20"></div><div className="w-1.5 h-1.5 bg-white/20"></div></div>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
};

const Notification: React.FC<{ message: string; sub?: string; color?: string }> = ({ message, sub, color = "cyan" }) => {
  const borderColorMap: Record<string, string> = { cyan: "border-cyan-500", red: "border-red-500", green: "border-green-500", purple: "border-purple-500", amber: "border-amber-500" };
  const textColorMap: Record<string, string> = { cyan: "text-cyan-400", red: "text-red-400", green: "text-green-400", purple: "text-purple-400", amber: "text-amber-400" };
  return (
    <div className="fixed top-4 left-4 z-[300] w-[70%] max-w-[260px] animate-in slide-in-from-left-8 duration-300">
      <div className={`bg-black/95 border-2 ${borderColorMap[color]} p-3 shadow-[0_0_25px_rgba(0,0,0,0.8)] backdrop-blur-md`}>
        <h4 className={`font-orbitron ${textColorMap[color]} text-[8px] tracking-tighter mb-0.5 uppercase font-black`}>[ Alerta do Sistema ]</h4>
        <p className="text-white text-[10px] font-bold uppercase tracking-tight leading-tight">{message}</p>
        {sub && <p className="text-gray-400 text-[8px] mt-1 italic leading-tight">{sub}</p>}
      </div>
    </div>
  );
};

const HomeView: React.FC<{ user: User; tasks: Task[]; completeTask: (id: string) => void }> = ({ user, tasks, completeTask }) => {
  const activeTasks = tasks.filter(t => !t.completed);
  const title = getTitleByLevel(user.level);
  const prevMaxExp = calculateMaxExp(user.level - 1);
  const currentLevelProgress = ((user.exp - prevMaxExp) / (user.maxExp - prevMaxExp)) * 100;
  return (
    <div className="p-4 space-y-6 animate-in fade-in duration-700 pb-20">
      <div className="flex items-center gap-5 pt-2 px-2">
        <div className="relative shrink-0">
          <div className="w-20 h-20 border-2 border-cyan-500/50 rounded-full flex flex-col items-center justify-center bg-cyan-900/10 shadow-[0_0_15px_rgba(0,229,255,0.15)] overflow-hidden">
             <svg className="w-12 h-12 text-cyan-500/30" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" /></svg>
          </div>
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-purple-600 px-2.5 py-0.5 border border-purple-400 rounded-sm text-[7px] font-black font-orbitron text-white whitespace-nowrap uppercase tracking-tighter shadow-lg">RANK {user.rank}</div>
        </div>
        <div className="flex-1 space-y-1 min-w-0">
          <div className="flex justify-between items-start">
            <h1 className="text-lg font-orbitron font-black text-white italic tracking-tight truncate pr-2">{user.name.toUpperCase()}</h1>
            <div className="flex flex-col items-end">
               <span className="text-[7px] font-orbitron text-cyan-500 font-black uppercase tracking-tighter">LEVEL</span>
               <span className="text-2xl font-orbitron font-black text-white italic leading-none">{user.level}</span>
            </div>
          </div>
          <div className="h-0.5 bg-gradient-to-r from-cyan-500/50 to-transparent w-full"></div>
          <p className="text-[10px] font-orbitron text-cyan-400 font-bold tracking-tight uppercase truncate">{title}</p>
          <div className="flex gap-4 pt-1">
             <div className="text-center"><p className="text-[9px] font-orbitron text-white font-bold leading-none">{user.tasksCompleted}</p><p className="text-[6px] font-orbitron text-gray-500 uppercase">Finalizadas</p></div>
             <div className="text-center"><p className="text-[9px] font-orbitron text-amber-500 font-bold leading-none">{user.gold}</p><p className="text-[6px] font-orbitron text-gray-500 uppercase">Ouro</p></div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <SystemWindow title="STATUS VITAL" color="red" className="flex-1"><div className="space-y-1.5"><div className="flex justify-between text-[9px] font-orbitron text-red-400 font-black"><span>HP</span><span>{user.hp}%</span></div><div className="h-1.5 bg-gray-900 rounded-full border border-red-900/50 overflow-hidden"><div className="h-full bg-gradient-to-r from-red-700 to-red-500 transition-all duration-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]" style={{ width: `${user.hp}%` }}></div></div></div></SystemWindow>
        <SystemWindow title="PROGRESSO" color="purple" className="flex-1"><div className="space-y-1.5"><div className="flex justify-between text-[9px] font-orbitron text-purple-400 font-black"><span>EXP</span><span>{user.exp} / {user.maxExp}</span></div><div className="h-1.5 bg-gray-900 rounded-full border border-purple-900/50 overflow-hidden"><div className="h-full bg-gradient-to-r from-purple-700 to-purple-400 transition-all duration-500 shadow-[0_0_8px_rgba(168,85,247,0.4)]" style={{ width: `${currentLevelProgress}%` }}></div></div></div></SystemWindow>
      </div>
      <div className="space-y-4">
        <div className="flex justify-between items-center border-b border-gray-900/50 pb-2 px-1"><h2 className="text-[10px] font-orbitron text-gray-400 tracking-widest uppercase font-black">Missões Ativas</h2><Link to="/missions" className="text-[8px] font-orbitron text-cyan-500 uppercase font-black hover:text-cyan-300">Ver Todas</Link></div>
        {activeTasks.length === 0 ? (<div className="text-center py-8 opacity-20 border border-dashed border-gray-800 rounded-lg"><p className="font-orbitron text-[8px] tracking-widest font-black uppercase italic">Nenhum alvo detectado no radar.</p></div>) : (
          <div className="space-y-4">{activeTasks.map(t => {
              const vis = getRankVisuals(t.difficulty);
              const actualExp = Math.round((REWARDS[t.difficulty].exp * t.totalMinutes) / 60);
              const actualGold = Math.round(actualExp * 0.75);
              return (<div key={t.id} className={`relative overflow-hidden transition-all duration-300 rounded-lg ${vis.borderClass}`}><div className="p-3"><div className="flex justify-between items-start mb-1"><span className={`text-[8px] font-orbitron font-black px-1.5 py-0.5 rounded-sm bg-black/60 border border-white/5 ${vis.text}`}>[{t.difficulty}]</span><span className="text-[7px] font-orbitron text-gray-500 uppercase font-bold">{t.duration}</span></div><h3 className="text-xs font-orbitron font-black text-white uppercase mt-1 truncate">{t.title}</h3><div className="flex justify-between items-center mt-3"><span className="text-[7px] font-orbitron text-amber-500 font-bold">RECOMPENSA: +{actualGold} G | +{actualExp} EXP</span><button onClick={() => completeTask(t.id)} className={`px-4 py-1.5 border rounded-sm font-orbitron text-[8px] font-black uppercase tracking-[0.2em] transition-all ${vis.btn}`}>ABATER</button></div></div></div>);
            })}</div>
        )}
      </div>
      <Link to="/missions" className="block w-full py-4 arise-btn text-center text-white font-orbitron text-xs font-black tracking-[0.3em] shadow-xl uppercase">Gerenciar Log de Caçada</Link>
    </div>
  );
};

const App: React.FC = () => {
  const [user, setUser] = useState<User>(() => {
    const saved = localStorage.getItem('solo_v8_user');
    return saved ? JSON.parse(saved) : { name: '', level: 1, exp: 0, maxExp: calculateMaxExp(1), hp: 100, maxHp: 100, gold: 0, rank: Rank.E, onboarded: false, tasksCompleted: 0, stats: { str: 10, agi: 10, vit: 10, int: 10, ten: 10, wil: 10 }, currentLevelStatsLog: [] };
  });
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('solo_v8_tasks');
    return saved ? JSON.parse(saved) : [];
  });
  const [notification, setNotification] = useState<{ m: string; s?: string; c?: string } | null>(null);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [levelUpGains, setLevelUpGains] = useState<Partial<Stats>>({});
  const [isNewQuestOpen, setIsNewQuestOpen] = useState(false);
  const [selectedRank, setSelectedRank] = useState<Difficulty>(Difficulty.E);
  const [selectedStats, setSelectedStats] = useState<(keyof Stats)[]>([]);
  
  // Sequência de Entrada
  const [isSplashActive, setIsSplashActive] = useState(false);
  const [splashStep, setSplashStep] = useState(0);
  const [showWelcome, setShowWelcome] = useState(false);
  const splashMessages = [
    "CARREGANDO ALMA DO CAÇADOR...",
    "CONECTANDO AO SISTEMA...",
    "FINALIZANDO SINCRONIZAÇÃO..."
  ];

  useEffect(() => {
    if (isSplashActive) {
      const stepInterval = 5000 / splashMessages.length;
      const interval = setInterval(() => {
        setSplashStep(prev => {
          if (prev >= splashMessages.length - 1) {
            clearInterval(interval);
            return prev;
          }
          return prev + 1;
        });
      }, stepInterval);

      const welcomeTimer = setTimeout(() => {
        setShowWelcome(true);
      }, 5000);

      const finalTimer = setTimeout(() => {
        setIsSplashActive(false);
        setShowWelcome(false);
      }, 7500); // 5s carregando + 2.5s bem vindo

      return () => {
        clearInterval(interval);
        clearTimeout(welcomeTimer);
        clearTimeout(finalTimer);
      };
    }
  }, [isSplashActive]);

  useEffect(() => { localStorage.setItem('solo_v8_user', JSON.stringify(user)); }, [user]);
  useEffect(() => { localStorage.setItem('solo_v8_tasks', JSON.stringify(tasks)); }, [tasks]);

  const notify = (m: string, s?: string, c: string = "cyan") => { setNotification({ m, s, c }); setTimeout(() => setNotification(null), 2000); };
  const addTask = (t: Omit<Task, 'id' | 'completed' | 'failed' | 'createdAt'>) => { const newTask: Task = { ...t, id: Math.random().toString(36).substr(2, 9), completed: false, failed: false, createdAt: Date.now() }; setTasks(prev => [newTask, ...prev]); setIsNewQuestOpen(false); setSelectedStats([]); notify("MISSÃO CADASTRADA", "O sistema aguarda sua ação.", "cyan"); };
  const completeTask = (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (!task || task.completed) return;
    const hourlyReward = REWARDS[task.difficulty] || REWARDS[Difficulty.E];
    const rewardExp = Math.round((hourlyReward.exp * task.totalMinutes) / 60);
    const rewardGold = Math.round(rewardExp * 0.75);
    let newExp = user.exp + rewardExp;
    let newUser = { ...user };
    newUser.currentLevelStatsLog = [...newUser.currentLevelStatsLog, ...task.selectedStats];
    if (newExp >= user.maxExp) {
      newUser.level += 1; newUser.exp = newExp; newUser.maxExp = calculateMaxExp(newUser.level); newUser.hp = Math.min(newUser.hp + 20, 100); newUser.rank = getRankByLevel(newUser.level);
      const totalPoints = 10; const log = newUser.currentLevelStatsLog; const counts: Record<keyof Stats, number> = { str: 0, agi: 0, vit: 0, int: 0, ten: 0, wil: 0 }; const gains: Partial<Stats> = {}; log.forEach(stat => { counts[stat]++; }); const totalAppearances = log.length;
      if (totalAppearances > 0) {
        let distributed = 0; const keys = (Object.keys(counts) as (keyof Stats)[]).filter(k => counts[k] > 0);
        keys.forEach((key, index) => { if (index === keys.length - 1) { const gain = (totalPoints - distributed); newUser.stats[key] += gain; gains[key] = gain; } else { const gain = Math.round((counts[key] / totalAppearances) * totalPoints); newUser.stats[key] += gain; gains[key] = gain; distributed += gain; } });
      }
      newUser.currentLevelStatsLog = []; setLevelUpGains(gains); setShowLevelUp(true);
    } else { newUser.exp = newExp; notify("MISSÃO CONCLUÍDA", `EXP +${rewardExp} | GOLD +${rewardGold}`, "green"); }
    newUser.gold += rewardGold; newUser.tasksCompleted += 1; setUser(newUser); setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: true } : t));
  };
  const deleteTask = (id: string) => { const task = tasks.find(t => t.id === id); if (task && !task.completed) { const penalty = REWARDS[task.difficulty]?.penalty || 10; setUser(u => ({ ...u, hp: Math.max(u.hp - penalty, 0) })); notify("MISSÃO ABANDONADA", `Penalidade de HP: -${penalty}`, "red"); } setTasks(prev => prev.filter(t => t.id !== id)); };
  const toggleStatSelection = (stat: keyof Stats) => { if (selectedStats.includes(stat)) { setSelectedStats(prev => prev.filter(s => s !== stat)); } else if (selectedStats.length < 2) { setSelectedStats(prev => [...prev, stat]); } };

  if (isSplashActive) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center p-8 z-[2000] overflow-hidden">
        {!showWelcome ? (
          <>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full text-center h-20 flex items-center justify-center">
              <p key={splashStep} className="font-orbitron text-xs text-cyan-400 font-black tracking-[0.4em] uppercase animate-in fade-in duration-500 whitespace-nowrap">
                {splashMessages[splashStep]}
              </p>
            </div>
            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 w-full max-w-xs px-4">
                <div className="w-full h-1 bg-gray-900 rounded-full overflow-hidden border border-white/5">
                    <div className="h-full bg-cyan-500 transition-all duration-700" style={{ width: `${Math.min(((splashStep + 1) / splashMessages.length) * 100, 100)}%` }}></div>
                </div>
                <p className="text-center font-orbitron text-[8px] text-gray-600 mt-2 uppercase tracking-[0.2em] font-black">Sincronização em curso</p>
            </div>
          </>
        ) : (
          <div className="incredible-fade-in flex flex-col items-center justify-center text-center relative w-full h-full">
             {/* Elementos Decorativos Neon */}
             <div className="neon-line-h top-[35%] left-0"></div>
             <div className="neon-line-h bottom-[35%] left-0"></div>
             <div className="neon-line-v left-[10%] top-0"></div>
             <div className="neon-line-v right-[10%] top-0"></div>
             
             <div className="z-10 bg-black/40 p-10 backdrop-blur-sm rounded-lg border border-[#00ff00]/20">
               <h1 className="glitch-text text-3xl font-orbitron font-black text-[#00ff00] italic tracking-tight uppercase neon-pulse-green" data-text="SEJA BEM-VINDO">
                SEJA BEM-VINDO
               </h1>
               <div className="h-1 w-full bg-gradient-to-r from-transparent via-[#00ff00] to-transparent shadow-[0_0_20px_#00ff00] mt-4 mb-2 animate-pulse"></div>
               <p className="text-2xl font-orbitron font-black text-white tracking-widest uppercase italic pt-2 drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
                  {user.name.toUpperCase()}
               </p>
             </div>

             {/* Moldura de Canto Neon */}
             <div className="absolute top-10 left-10 w-12 h-12 border-t-4 border-l-4 border-[#00ff00] shadow-[-5px_-5px_15px_#00ff00]"></div>
             <div className="absolute top-10 right-10 w-12 h-12 border-t-4 border-r-4 border-[#00ff00] shadow-[5px_-5px_15px_#00ff00]"></div>
             <div className="absolute bottom-10 left-10 w-12 h-12 border-b-4 border-l-4 border-[#00ff00] shadow-[-5px_5px_15px_#00ff00]"></div>
             <div className="absolute bottom-10 right-10 w-12 h-12 border-b-4 border-r-4 border-[#00ff00] shadow-[5px_5px_15px_#00ff00]"></div>
          </div>
        )}
      </div>
    );
  }

  if (!user.onboarded) {
    return (
      <div className="fixed inset-0 bg-black flex flex-col items-center justify-center p-8 text-center">
        <div className="space-y-10 animate-in zoom-in duration-1000 max-w-xs w-full">
          <div className="space-y-4">
            <h2 className="text-cyan-400 font-orbitron tracking-[0.6em] text-[10px] animate-pulse">SISTEMA SOLO LEVELING</h2>
            <h1 className="text-3xl font-orbitron text-white font-black italic tracking-tighter">O JOGADOR DESPERTOU</h1>
          </div>
          <div className="relative group">
            <input type="text" placeholder="NOME DO CAÇADOR" className="w-full bg-transparent border-b-2 border-cyan-500 py-3 text-center text-white outline-none font-orbitron placeholder:text-gray-900 text-xl uppercase tracking-widest focus:border-cyan-400 transition-all" onChange={(e) => setUser(u => ({ ...u, name: e.target.value }))} />
          </div>
          <button disabled={!user.name} onClick={() => { setUser(u => ({ ...u, onboarded: true })); setIsSplashActive(true); }} className="arise-btn w-full py-5 text-white font-orbitron font-black tracking-[0.3em] text-sm shadow-[0_0_40px_rgba(168,85,247,0.3)] disabled:opacity-20 uppercase">Assinar Contrato</button>
        </div>
      </div>
    );
  }

  return (
    <HashRouter>
      <div className="flex flex-col min-h-screen max-w-md mx-auto relative bg-[#050505] shadow-2xl overflow-hidden border-x border-gray-900/50">
        <header className="sticky top-0 z-50 p-4 bg-black/85 backdrop-blur-xl border-b border-red-500/30 shadow-[0_4px_20px_rgba(0,0,0,0.6)]">
          <div className="flex justify-between items-center">
             <div className="flex flex-col"><span className="text-[9px] font-orbitron text-red-500 font-black tracking-widest leading-none mb-1 shadow-red-500/50 shadow-sm uppercase">Dungeon Hunter v8</span><span className="text-[7px] font-orbitron text-gray-500 uppercase tracking-tighter">Vital Stats: {user.name}</span></div>
             <div className="text-right"><span className="text-amber-500 font-orbitron text-xs block font-black leading-none drop-shadow-sm">{user.gold} G</span><span className="text-[7px] font-orbitron text-purple-400 uppercase font-black">LVL {user.level} | RANK {user.rank}</span></div>
          </div>
          <div className="h-1 bg-gray-950 mt-2.5 overflow-hidden rounded-full border border-white/5"><div className={`h-full bg-red-600 transition-all duration-700 shadow-[0_0_10px_rgba(220,38,38,0.4)]`} style={{ width: `${user.hp}%` }}></div></div>
        </header>
        {notification && <Notification message={notification.m} sub={notification.s} color={notification.c} />}
        <main className="flex-1 overflow-y-auto pb-32">
          <Routes>
            <Route path="/" element={<HomeView user={user} tasks={tasks} completeTask={completeTask} />} />
            <Route path="/missions" element={<div className="p-4 space-y-5 animate-in slide-in-from-right duration-500"><div className="flex justify-between items-center mb-1 border-b border-gray-900/50 pb-2"><h2 className="text-[10px] font-orbitron text-gray-400 tracking-widest uppercase font-black">Registro de Missões</h2><button onClick={() => setIsNewQuestOpen(true)} className="w-8 h-8 border border-cyan-500 text-cyan-400 bg-cyan-950/20 rounded-full flex items-center justify-center text-xl font-bold hover:scale-110 active:scale-95 transition-transform">+</button></div>{tasks.length === 0 ? (<div className="text-center py-24 opacity-30"><p className="font-orbitron text-[9px] tracking-widest font-black uppercase italic">Nenhum registro de missão encontrado.</p></div>) : (tasks.map(t => { const vis = getRankVisuals(t.difficulty); const actualExp = Math.round((REWARDS[t.difficulty].exp * t.totalMinutes) / 60); const actualGold = Math.round(actualExp * 0.75); return (<div key={t.id} className={`relative overflow-hidden transition-all duration-300 rounded-md ${vis.borderClass} ${t.completed ? 'opacity-40 grayscale-[0.5]' : ''}`}><div className="p-4 flex flex-col gap-2.5"><div className="flex justify-between items-center gap-2"><div className="flex items-center gap-3 min-w-0"><span className={`text-[9px] font-orbitron font-black px-1.5 py-0.5 rounded-sm bg-black/40 border border-white/10 shrink-0 ${vis.text}`}>[{t.difficulty}]</span><h3 className={`font-orbitron text-[14px] font-black uppercase tracking-tight truncate ${t.completed ? 'text-green-500' : 'text-white'}`}>{t.title}</h3></div><button onClick={() => deleteTask(t.id)} className="text-[9px] text-gray-700 hover:text-red-500 font-orbitron uppercase font-black shrink-0 transition-colors">Remover</button></div>{t.description && (<p className="text-[10px] text-gray-400 font-medium leading-relaxed px-1 italic border-l-2 border-white/5 ml-1">{t.description}</p>)}<div className="flex justify-between items-center mt-1"><div className="flex gap-4 items-center"><div className="flex flex-col"><span className="text-[8px] font-orbitron text-gray-600 uppercase font-black leading-none mb-1">Duração</span><span className="text-[11px] text-white font-bold leading-none">{t.duration}</span></div><div className="flex flex-col"><span className="text-[8px] font-orbitron text-gray-600 uppercase font-black leading-none mb-1">Prêmio</span><span className={`text-[11px] font-black leading-none ${vis.text}`}>+{actualExp} EXP / {actualGold} G</span></div></div>{!t.completed && (<button onClick={() => completeTask(t.id)} className={`px-6 py-2.5 border rounded-sm font-orbitron text-[10px] font-black uppercase tracking-[0.15em] transition-all shadow-md ${vis.btn}`}>ABATER</button>)}</div><div className="flex gap-1 mt-1">{t.selectedStats.map(s => (<span key={s} className="text-[7px] font-orbitron text-cyan-500/80 uppercase font-bold px-1 border border-cyan-500/20 rounded-sm">{s === 'str' ? 'FOR' : s === 'agi' ? 'AGI' : s === 'vit' ? 'VIT' : s === 'int' ? 'INT' : s === 'ten' ? 'TEN' : 'VON'}</span>))}</div></div></div>); }))}</div>} />
            <Route path="/profile" element={<div className="p-4 space-y-6 animate-in slide-in-from-left duration-500 pb-20"><h2 className="text-[11px] font-orbitron text-cyan-400 tracking-[0.5em] uppercase text-center font-black">[ Painel de Status ]</h2><div className="flex flex-col items-center py-6 bg-black/60 rounded-2xl border border-cyan-900/40 shadow-inner"><RadarChart stats={user.stats} size={280} /></div><div className="grid grid-cols-2 gap-3"><StatBox label="FORÇA (FOR)" value={user.stats.str} color="red" icon={Icons.FOR} /><StatBox label="AGILIDADE (AGI)" value={user.stats.agi} color="green" icon={Icons.AGI} /><StatBox label="INTELIGÊNCIA (INT)" value={user.stats.int} color="purple" icon={Icons.INT} /><StatBox label="TENACIDADE (TEN)" value={user.stats.ten} color="blue" icon={Icons.TEN} /><StatBox label="VONTADE (VON)" value={user.stats.wil} color="amber" icon={Icons.VON} /><StatBox label="VITALIDADE (VIT)" value={user.stats.vit} color="cyan" icon={Icons.VIT} /></div></div>} />
            <Route path="/shop" element={<div className="p-4 space-y-5 animate-in zoom-in duration-500"><h2 className="text-[11px] font-orbitron text-amber-500 tracking-[0.5em] uppercase text-center font-black">[ Inventário do Sistema ]</h2>{SHOP_ITEMS.map(item => (<div key={item.id} className="system-window p-5 flex justify-between items-center bg-amber-950/5 hover:border-amber-500 transition-all group cursor-pointer active:scale-95"><div className="flex-1 pr-4"><h4 className="font-orbitron text-white text-xs font-black group-hover:text-amber-400 transition-colors uppercase tracking-tight">{item.name}</h4><p className="text-[9px] text-gray-500 mt-1 font-medium leading-tight">{item.description}</p></div><button disabled={user.gold < item.price} onClick={() => { if (user.gold >= item.price) { const newUser = { ...user, gold: user.gold - item.price }; if (item.type === 'HP') newUser.hp = Math.min(newUser.hp + item.value, 100); if (item.type === 'STAT_POINT' && item.statType) newUser.stats[item.statType] += item.value; setUser(newUser); notify("COMPRA REALIZADA", item.name, "amber"); } }} className="px-4 py-2.5 border-2 border-amber-600 text-amber-500 font-orbitron text-[10px] font-black disabled:opacity-10 hover:bg-amber-600 hover:text-black transition-all shadow-[0_0_10px_rgba(245,158,11,0.2)] uppercase">{item.price} G</button></div>))}</div>}/>
          </Routes>
        </main>
        <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-md mx-auto bg-black/95 backdrop-blur-3xl border-t border-gray-900 grid grid-cols-4 p-2.5 z-50 shadow-[0_-10px_40px_rgba(0,0,0,0.9)]" style={{maxWidth: '28rem'}}><NavLink to="/" label="NEXO" /><NavLink to="/missions" label="LOG" /><NavLink to="/profile" label="STATUS" /><NavLink to="/shop" label="LOJA" /></nav>
        {showLevelUp && (<div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-cyan-950/70 backdrop-blur-3xl animate-in zoom-in duration-500" onClick={() => setShowLevelUp(false)}><div className="text-center p-12 bg-black/90 border-y-4 border-cyan-500 w-full shadow-[0_0_100px_rgba(0,229,255,0.4)]"><h1 className="text-6xl font-orbitron font-black text-white italic tracking-tighter drop-shadow-[0_0_30px_#00e5ff] animate-bounce">LEVEL UP</h1><div className="h-1.5 w-64 bg-cyan-500 mx-auto mt-6 shadow-[0_0_20px_#00e5ff]"></div><p className="font-orbitron text-cyan-400 tracking-[0.4em] mt-8 text-2xl font-black uppercase shadow-sm">Nível {user.level}</p><div className="mt-8 space-y-2 max-w-[240px] mx-auto"><h4 className="text-[10px] font-orbitron text-gray-500 uppercase tracking-widest font-black mb-3">[ Atributos Adquiridos ]</h4><div className="grid grid-cols-2 gap-x-6 gap-y-2 text-[12px] font-orbitron uppercase font-black text-white italic">{levelUpGains.str && <p className="text-red-400">FOR +{levelUpGains.str}</p>}{levelUpGains.agi && <p className="text-green-400">AGI +{levelUpGains.agi}</p>}{levelUpGains.vit && <p className="text-cyan-400">VIT +{levelUpGains.vit}</p>}{levelUpGains.int && <p className="text-purple-400">INT +{levelUpGains.int}</p>}{levelUpGains.ten && <p className="text-blue-400">TEN +{levelUpGains.ten}</p>}{levelUpGains.wil && <p className="text-amber-400">VON +{levelUpGains.wil}</p>}</div></div><p className="text-[10px] text-white/50 mt-16 font-orbitron tracking-[0.2em] uppercase animate-pulse">Toque para prosseguir</p></div></div>)}
        {isNewQuestOpen && (<div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/95 backdrop-blur-md animate-in fade-in duration-300"><SystemWindow title="FORJAR NOVA MISSÃO" className="w-full max-w-xs shadow-[0_0_50px_rgba(0,229,255,0.3)]"><div className="space-y-4"><div className="space-y-1"><label className="text-[8px] font-orbitron text-gray-500 uppercase font-black tracking-widest">Alvo da Missão</label><input id="nt" placeholder="TÍTULO DA TAREFA" className="w-full bg-black border border-cyan-900/50 p-3 text-white outline-none font-orbitron text-xs focus:border-cyan-500 transition-colors uppercase" /></div><div className="space-y-1"><label className="text-[8px] font-orbitron text-gray-500 uppercase font-black tracking-widest">Informações Adicionais</label><textarea id="nd" placeholder="DESCRIÇÃO" className="w-full bg-black border border-cyan-900/50 p-3 text-white outline-none font-orbitron text-[10px] focus:border-cyan-500 transition-colors" rows={2}></textarea></div><div className="space-y-1"><label className="text-[8px] font-orbitron text-gray-500 uppercase font-black tracking-widest">Nível de Ameaça (Rank)</label><div className="grid grid-cols-3 gap-2">{Object.values(Difficulty).map(d => { const isActive = selectedRank === d; const rankVis = getRankVisuals(d); return (<button key={d} onClick={() => setSelectedRank(d)} className={`py-2 border text-[10px] font-orbitron font-black transition-all rounded-sm uppercase ${isActive ? `bg-white/10 shadow-[0_0_15px_${rankVis.accent}] animate-pulse scale-105` : 'border-gray-800 text-gray-600'}`} style={isActive ? { borderColor: rankVis.accent, color: rankVis.accent } : {}}>{d.replace('RANK ', '')}</button>); })}</div></div><div className="space-y-1"><label className="text-[8px] font-orbitron text-gray-500 uppercase font-black tracking-widest">Atributos Foco (Máx 2)</label><div className="grid grid-cols-3 gap-2">{[{ id: 'str', l: 'FOR' }, { id: 'agi', l: 'AGI' }, { id: 'vit', l: 'VIT' }, { id: 'int', l: 'INT' }, { id: 'ten', l: 'TEN' }, { id: 'wil', l: 'VON' }].map(s => { const isActive = selectedStats.includes(s.id as keyof Stats); return (<button key={s.id} onClick={() => toggleStatSelection(s.id as keyof Stats)} className={`py-1.5 border text-[9px] font-orbitron font-black transition-all rounded-sm uppercase ${isActive ? 'border-cyan-500 text-cyan-400 bg-cyan-950/30 shadow-[0_0_10px_rgba(0,229,255,0.2)]' : 'border-gray-800 text-gray-700'}`}>{s.l}</button>); })}</div></div><div className="space-y-1"><label className="text-[8px] font-orbitron text-gray-500 uppercase font-black tracking-widest">Tempo de Operação</label><div className="grid grid-cols-2 gap-3"><div className="flex items-center gap-2"><input id="nh" type="number" min="0" max="23" defaultValue="0" className="w-full bg-black border border-cyan-900/50 p-2.5 text-[11px] font-orbitron text-white outline-none font-black text-center" /><span className="text-[7px] font-orbitron text-gray-600 font-black uppercase">HRS</span></div><div className="flex items-center gap-2"><input id="nm" type="number" min="0" max="59" defaultValue="30" className="w-full bg-black border border-cyan-900/50 p-2.5 text-[11px] font-orbitron text-white outline-none font-black text-center" /><span className="text-[7px] font-orbitron text-gray-600 font-black uppercase">MIN</span></div></div></div><div className="flex gap-3 pt-4"><button onClick={() => { setIsNewQuestOpen(false); setSelectedStats([]); }} className="flex-1 py-3 text-[10px] font-orbitron text-gray-700 uppercase font-black tracking-widest hover:text-red-500 transition-colors">Abortar</button><button onClick={() => { const t = (document.getElementById('nt') as HTMLInputElement).value; const d = (document.getElementById('nd') as HTMLTextAreaElement).value; const h = parseInt((document.getElementById('nh') as HTMLInputElement).value) || 0; const m = parseInt((document.getElementById('nm') as HTMLInputElement).value) || 0; if(t && selectedStats.length > 0) { const durStr = `${h}h ${m}m`; const totalMins = (h * 60) + m; addTask({ title: t, description: d, difficulty: selectedRank, duration: durStr, totalMinutes: totalMins, selectedStats: selectedStats }); } else if (!t) { notify("SISTEMA BLOQUEADO", "Título é obrigatório", "red"); } else if (selectedStats.length === 0) { notify("SISTEMA BLOQUEADO", "Selecione ao menos 1 Atributo", "red"); } }} className="flex-1 py-4 bg-cyan-600 text-black font-orbitron font-black text-[10px] shadow-[0_0_20px_rgba(0,229,255,0.4)] uppercase tracking-[0.2em] active:scale-95 transition-transform">Publicar</button></div></div></SystemWindow></div>)}
      </div>
    </HashRouter>
  );
};

const StatBox: React.FC<{ label: string; value: number; color: string; icon: React.ReactNode }> = ({ label, value, color, icon }) => {
  const colorMap: Record<string, string> = { red: "text-red-500 border-red-900/40 shadow-[0_0_10px_rgba(239,68,68,0.2)]", green: "text-green-500 border-green-900/40 shadow-[0_0_10px_rgba(34,197,94,0.2)]", cyan: "text-cyan-500 border-cyan-900/40 shadow-[0_0_10px_rgba(6,182,212,0.2)]", purple: "text-purple-500 border-purple-900/40 shadow-[0_0_10px_rgba(168,85,247,0.2)]", blue: "text-blue-500 border-blue-900/40 shadow-[0_0_10px_rgba(59,130,246,0.2)]", amber: "text-amber-500 border-amber-900/40 shadow-[0_0_10px_rgba(245,158,11,0.2)]" };
  const iconColorMap: Record<string, string> = { red: "text-red-400 drop-shadow-[0_0_5px_rgba(239,68,68,0.8)]", green: "text-green-400 drop-shadow-[0_0_5px_rgba(34,197,94,0.8)]", cyan: "text-cyan-400 drop-shadow-[0_0_5px_rgba(6,182,212,0.8)]", purple: "text-purple-400 drop-shadow-[0_0_5_rgba(168,85,247,0.8)]", blue: "text-blue-400 drop-shadow-[0_0_5px_rgba(59,130,246,0.8)]", amber: "text-amber-400 drop-shadow-[0_0_5px_rgba(245,158,11,0.8)]" };
  return (
    <div className={`system-window p-3 bg-black/60 border ${colorMap[color] || 'border-gray-900'}`}>
      <p className={`text-[8px] font-orbitron font-black uppercase tracking-tighter ${colorMap[color]?.split(' ')[0]}`}>{label}</p>
      <div className="flex items-center gap-2 mt-1.5"><div className={`${iconColorMap[color]} shrink-0`}>{icon}</div><p className={`text-2xl font-orbitron font-black text-white leading-none`}>{value}</p></div>
    </div>
  );
};

const NavLink: React.FC<{ to: string; label: string }> = ({ to, label }) => {
  const location = useLocation(); const active = location.pathname === to;
  return (
    <Link to={to} className={`flex flex-col items-center py-2.5 transition-all relative ${active ? 'text-red-500' : 'text-gray-700 hover:text-gray-500'}`}><div className={`w-1 h-1 mb-1.5 bg-current rounded-full transition-all ${active ? 'shadow-[0_0_15px_currentColor] scale-150' : 'opacity-0'}`}></div><span className="text-[9px] font-orbitron font-black tracking-[0.2em] leading-none uppercase">{label}</span>{active && <div className="absolute inset-x-0 bottom-0 h-0.5 bg-red-500 shadow-[0_0_10px_#ef4444]"></div>}</Link>
  );
};

export default App;
