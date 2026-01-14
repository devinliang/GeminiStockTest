
import React from 'react';

const LoadingSkeleton: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-8 animate-pulse">
        <div className="h-8 bg-slate-800 rounded w-1/4 mb-8"></div>
        <div className="space-y-4">
          <div className="h-12 bg-slate-800 rounded w-full"></div>
          <div className="h-12 bg-slate-800/50 rounded w-full"></div>
          <div className="h-12 bg-slate-800 rounded w-full"></div>
          <div className="h-12 bg-slate-800/50 rounded w-full"></div>
          <div className="h-12 bg-slate-800 rounded w-full"></div>
          <div className="h-12 bg-slate-800/50 rounded w-full"></div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="h-16 bg-slate-900/50 border border-slate-800 rounded-xl animate-pulse"></div>
        <div className="h-16 bg-slate-900/50 border border-slate-800 rounded-xl animate-pulse"></div>
        <div className="h-16 bg-slate-900/50 border border-slate-800 rounded-xl animate-pulse"></div>
      </div>
    </div>
  );
};

export default LoadingSkeleton;
