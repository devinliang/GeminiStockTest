
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { SearchResult } from './types';
import { fetchTopStocks, fetchTopForeignStocks, fetchStockAnalysis } from './services/geminiService';
import Header from './components/Header';
import Footer from './components/Footer';
import LoadingSkeleton from './components/LoadingSkeleton';
import { TrendingUp, RefreshCcw, ExternalLink, Info, Globe, X, BarChart3, Search, Activity, Cpu } from 'lucide-react';

interface ParsedTable {
  headers: string[];
  rows: string[][];
}

interface SelectedStock {
  code: string;
  name: string;
  details: Record<string, string>;
}

const App: React.FC = () => {
  const [marketData, setMarketData] = useState<SearchResult | null>(null);
  const [foreignData, setForeignData] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('');

  // Modal State
  const [selectedStock, setSelectedStock] = useState<SelectedStock | null>(null);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [deepAnalysis, setDeepAnalysis] = useState<SearchResult | null>(null);
  const [analyzing, setAnalyzing] = useState<boolean>(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [marketRes, foreignRes] = await Promise.all([
        fetchTopStocks(),
        fetchTopForeignStocks()
      ]);
      setMarketData(marketRes);
      setForeignData(foreignRes);
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err) {
      setError("無法取得即時股市資料，請稍後再試。");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleRowClick = (headers: string[], row: string[]) => {
    // Find code and name from common column names
    const codeIdx = headers.findIndex(h => h.includes('代號') || h.toLowerCase().includes('code'));
    const nameIdx = headers.findIndex(h => h.includes('名稱') || h.toLowerCase().includes('name'));
    
    const details: Record<string, string> = {};
    headers.forEach((h, i) => details[h] = row[i]);

    setSelectedStock({
      code: row[codeIdx] || '未知',
      name: row[nameIdx] || '未知',
      details
    });
    setDeepAnalysis(null);
    setIsModalOpen(true);
  };

  const handleDeepAnalysis = async () => {
    if (!selectedStock) return;
    setAnalyzing(true);
    try {
      const analysis = await fetchStockAnalysis(selectedStock.code, selectedStock.name);
      setDeepAnalysis(analysis);
    } catch (err) {
      console.error("Deep analysis failed", err);
    } finally {
      setAnalyzing(false);
    }
  };

  const parseTables = (markdown: string): (string | ParsedTable)[] => {
    const lines = markdown.split('\n');
    const parts: (string | ParsedTable)[] = [];
    let currentTable: ParsedTable | null = null;

    lines.forEach(line => {
      const trimmed = line.trim();
      if (trimmed.startsWith('|')) {
        const cells = trimmed.split('|').map(c => c.trim()).filter(c => c !== '');
        if (trimmed.includes('---')) return; // skip separator
        
        if (!currentTable) {
          currentTable = { headers: cells, rows: [] };
        } else {
          // Check if this is a header repetition or a real row
          if (cells[0] === currentTable.headers[0]) return;
          currentTable.rows.push(cells);
        }
      } else {
        if (currentTable) {
          parts.push(currentTable);
          currentTable = null;
        }
        if (trimmed) parts.push(line);
      }
    });
    if (currentTable) parts.push(currentTable);
    return parts;
  };

  const renderContent = (data: SearchResult | null, theme: 'emerald' | 'indigo') => {
    if (!data) return null;
    const parts = parseTables(data.markdown);

    return parts.map((part, i) => {
      if (typeof part === 'string') {
        if (part.startsWith('#')) {
          const level = (part.match(/^#+/) || ['#'])[0].length;
          const text = part.replace(/^#+\s*/, '');
          // Fix: Use a capitalized variable name for dynamic tags and cast to 'any' to bypass JSX namespace and signature issues
          const HeadingTag = `h${Math.min(level + 1, 6)}` as any;
          return <HeadingTag key={i} className={`text-xl font-bold mt-6 mb-4 text-white`}>{text}</HeadingTag>;
        }
        return <p key={i} className="mb-4 text-slate-400 leading-relaxed text-sm md:text-base">{part}</p>;
      } else {
        return (
          <div key={i} className="overflow-x-auto mb-8 ring-1 ring-slate-800 rounded-xl bg-slate-900/40">
            <table className="min-w-full divide-y divide-slate-800 border-separate border-spacing-0">
              <thead className="bg-slate-800/50">
                <tr>
                  {part.headers.map((h, hi) => (
                    <th key={hi} className="px-4 py-3 text-left text-xs font-semibold text-slate-300 uppercase tracking-wider">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {part.rows.map((row, ri) => (
                  <tr 
                    key={ri} 
                    onClick={() => handleRowClick(part.headers, row)}
                    className="hover:bg-slate-700/30 cursor-pointer transition-colors group"
                  >
                    {row.map((cell, ci) => (
                      <td key={ci} className={`px-4 py-3 text-sm font-medium ${ci === 1 ? 'text-indigo-400 group-hover:text-indigo-300' : 'text-slate-300'}`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-200">
      <Header />

      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 border-b border-slate-800 pb-6">
          <div>
            <h2 className="text-3xl font-bold flex items-center gap-3 text-white">
              <Activity className="text-emerald-400" size={32} />
              台股市場觀測站
            </h2>
            <p className="text-slate-400 mt-2">
              點擊股票行可查看詳細 AI 深入分析
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            {lastUpdated && !loading && (
              <span className="text-xs text-slate-500 hidden sm:inline">
                最後更新: {lastUpdated}
              </span>
            )}
            <button
              onClick={loadData}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg transition-all font-medium shadow-lg shadow-indigo-900/20 active:scale-95"
            >
              <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              重新整理
            </button>
          </div>
        </div>

        {loading ? (
          <LoadingSkeleton />
        ) : error ? (
          <div className="bg-red-900/20 border border-red-500/50 text-red-200 p-6 rounded-xl flex items-center gap-4">
            <Info className="text-red-400" />
            <p>{error}</p>
          </div>
        ) : (
          <div className="space-y-12">
            <section className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-emerald-500/10 rounded-lg">
                  <TrendingUp className="text-emerald-400" size={20} />
                </div>
                <h3 className="text-xl font-bold text-white">今日成交量前十大</h3>
              </div>
              <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl">
                {renderContent(marketData, 'emerald')}
              </div>
              {renderSources(marketData?.sources)}
            </section>

            <section className="animate-in fade-in slide-in-from-bottom-4 duration-500 delay-150">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-indigo-500/10 rounded-lg">
                  <Globe className="text-indigo-400" size={20} />
                </div>
                <h3 className="text-xl font-bold text-white">今日外資交易量前十大</h3>
              </div>
              <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl">
                {renderContent(foreignData, 'indigo')}
              </div>
              {renderSources(foreignData?.sources)}
            </section>
          </div>
        )}
      </main>

      {/* Stock Details Modal */}
      {isModalOpen && selectedStock && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div 
            className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-800/50">
              <div className="flex items-center gap-3">
                <div className="bg-indigo-600/20 p-2 rounded-lg">
                  <BarChart3 className="text-indigo-400" size={20} />
                </div>
                <div>
                  <h4 className="text-xl font-bold text-white">{selectedStock.name}</h4>
                  <p className="text-xs text-slate-400 font-mono tracking-wider uppercase">{selectedStock.code}</p>
                </div>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
                {Object.entries(selectedStock.details).map(([key, value], idx) => (
                  <div key={idx} className="bg-slate-800/40 border border-slate-800 p-3 rounded-xl">
                    <p className="text-[10px] text-slate-500 uppercase font-semibold mb-1">{key}</p>
                    <p className="text-sm font-bold text-slate-100">{value}</p>
                  </div>
                ))}
              </div>

              <div className="border-t border-slate-800 pt-6">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
                  <h5 className="text-lg font-bold text-white flex items-center gap-2">
                    <Cpu className="text-indigo-400" size={18} />
                    AI 深度透視
                  </h5>
                  {!deepAnalysis && !analyzing && (
                    <button
                      onClick={handleDeepAnalysis}
                      className="w-full sm:w-auto px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-medium transition-all shadow-lg flex items-center justify-center gap-2"
                    >
                      <Search size={16} />
                      產生深度分析報告
                    </button>
                  )}
                </div>

                {analyzing ? (
                  <div className="flex flex-col items-center justify-center py-12 space-y-4">
                    <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
                    <p className="text-sm text-slate-400 animate-pulse">Gemini 正在彙整市場數據與近期新聞...</p>
                  </div>
                ) : deepAnalysis ? (
                  <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-500">
                    <div className="prose prose-invert max-w-none text-sm leading-relaxed text-slate-300 whitespace-pre-wrap">
                      {deepAnalysis.markdown}
                    </div>
                    {renderSources(deepAnalysis.sources)}
                  </div>
                ) : (
                  <div className="bg-slate-800/30 border border-dashed border-slate-700 rounded-xl p-8 flex flex-col items-center text-center">
                    <Info className="text-slate-600 mb-2" size={24} />
                    <p className="text-sm text-slate-500 max-w-xs">
                      點擊上方按鈕，透過 Gemini AI 搜尋該股的最新新聞、法人籌碼動向及市場評價。
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-800 flex justify-end bg-slate-800/30">
              <button 
                onClick={() => setIsModalOpen(false)}
                className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-colors"
              >
                關閉
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(30, 41, 59, 0.5);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(71, 85, 105, 0.5);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(99, 102, 241, 0.5);
        }
      `}</style>
    </div>
  );
};

const renderSources = (sources: any[] | undefined) => {
  if (!sources || sources.length === 0) return null;
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {sources.slice(0, 4).map((source, index) => (
        <a
          key={index}
          href={source.uri}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1 bg-slate-900/80 border border-slate-800 rounded-full text-[10px] text-slate-500 hover:text-indigo-400 hover:border-indigo-400/50 transition-all hover:scale-105"
        >
          <ExternalLink size={10} />
          {source.title.length > 25 ? source.title.substring(0, 25) + '...' : source.title}
        </a>
      ))}
    </div>
  );
};

export default App;
