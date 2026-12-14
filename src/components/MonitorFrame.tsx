import React from 'react';
import { Lock, Monitor } from 'lucide-react';
import { useSchool } from '../context/SchoolContext';

interface MonitorFrameProps {
  titleLabel: string;
  urlPath?: string;
  rightAction?: React.ReactNode;
  children: React.ReactNode;
}

export function MonitorFrame({
  titleLabel,
  urlPath = '',
  rightAction,
  children,
}: MonitorFrameProps) {
  const { t } = useSchool();

  return (
    <div className="min-h-screen bg-slate-200/75 text-slate-900 flex flex-col items-center justify-center sm:py-2.5 sm:px-4 overflow-y-auto">
      {/* Desktop Preview Stage Bar */}
      <div className="hidden sm:flex items-center justify-between gap-4 w-full max-w-[1260px] mb-2 px-1.5 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <Monitor className="w-4 h-4 theme-text-accent shrink-0" />
          <span className="text-xs font-semibold text-slate-700 truncate">{titleLabel}</span>
        </div>
        {rightAction && <div className="shrink-0">{rightAction}</div>}
      </div>

      {/* Computer Monitor Chassis + Stand */}
      <div className="w-full max-w-[1260px] flex flex-col items-center">
        {/* Monitor Screen Bezel */}
        <div className="w-full min-h-screen sm:min-h-0 sm:h-[calc(100vh-4.75rem)] sm:min-h-[700px] sm:max-h-[940px] sm:rounded-[18px] sm:bg-slate-900 sm:p-[10px] sm:pb-[22px] sm:shadow-2xl sm:ring-1 sm:ring-slate-950/25 flex flex-col relative">
          {/* Top Bezel Webcam */}
          <span
            aria-hidden="true"
            className="hidden sm:block absolute top-[3.5px] left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-slate-700"
          />
          {/* Bottom Chin Brand & Power LED */}
          <div
            aria-hidden="true"
            className="hidden sm:flex items-center gap-1.5 absolute bottom-[4px] left-1/2 -translate-x-1/2 select-none"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/80" />
            <span className="text-[9px] font-semibold tracking-widest text-slate-400 uppercase">
              {t('brand')} Display
            </span>
          </div>

          {/* Inner Computer Display */}
          <div className="flex-1 min-h-0 bg-slate-50 sm:rounded-[10px] overflow-hidden flex flex-col">
            {/* Browser Title & Address Bar */}
            <div className="hidden sm:flex h-9 bg-slate-100/95 border-b border-slate-200 px-3.5 items-center justify-between gap-4 shrink-0 select-none">
              <div className="flex items-center gap-1.5 w-24 shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-red-400/85" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/85" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/85" />
              </div>

              <div className="flex items-center justify-center gap-1.5 px-3 py-1 bg-white border border-slate-200/90 rounded-lg text-[11px] text-slate-600 max-w-md w-full truncate">
                <Lock className="w-3 h-3 text-emerald-600 shrink-0" />
                <span className="truncate font-mono text-[11px]">
                  https://vidyahub.cbse.edu.in{urlPath}
                </span>
              </div>

              <span className="text-[11px] font-semibold text-slate-500 w-24 text-right truncate shrink-0">
                {t('brand')}
              </span>
            </div>

            {/* Viewport Content */}
            <div className="flex-1 min-h-0 flex flex-col overflow-hidden">{children}</div>
          </div>
        </div>

        {/* Monitor Stand Neck & Base */}
        <div aria-hidden="true" className="hidden sm:flex flex-col items-center select-none">
          <div className="w-24 h-5 bg-gradient-to-b from-slate-700 via-slate-600 to-slate-500 border-x border-slate-800/30" />
          <div className="w-52 h-2 rounded-t-xl rounded-b-md bg-gradient-to-r from-slate-600 via-slate-400 to-slate-600 shadow-md" />
        </div>
      </div>
    </div>
  );
}
