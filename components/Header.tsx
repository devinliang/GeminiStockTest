
import React from 'react';
import { LayoutDashboard, BarChart2 } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <BarChart2 className="text-white" size={20} />
          </div>
          <h1 className="text-lg font-bold tracking-tight text-white">
            台股熱點 <span className="text-indigo-400 font-medium">Analytics</span>
          </h1>
        </div>
        
        <nav className="hidden md:flex items-center gap-6">
          <a href="#" className="text-sm font-medium text-white hover:text-indigo-400 transition-colors">今日排行</a>
          <a href="#" className="text-sm font-medium text-slate-400 hover:text-indigo-400 transition-colors">產業趨勢</a>
          <a href="#" className="text-sm font-medium text-slate-400 hover:text-indigo-400 transition-colors">市場分析</a>
        </nav>

        <div className="flex items-center gap-4">
          <div className="px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
            Market Live
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
