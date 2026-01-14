
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-800 py-8 bg-slate-950">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-500 text-sm">
            © {new Date().getFullYear()} 台股熱點分析. 僅供學術與技術展示用途。
          </p>
          <div className="flex items-center gap-6 text-slate-500 text-sm">
            <p>免責聲明：投資有風險，本文資料僅供參考。</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
