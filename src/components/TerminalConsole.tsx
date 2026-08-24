import React, { useState, useRef, useEffect } from 'react';
import { LogMessage } from '../types';
import {
  Terminal,
  Trash2,
  Copy,
  Check,
  ArrowDown,
  Download,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Radio
} from 'lucide-react';

interface TerminalConsoleProps {
  logs: LogMessage[];
  onClearLogs: () => void;
  isRunning: boolean;
}

export const TerminalConsole: React.FC<TerminalConsoleProps> = ({
  logs,
  onClearLogs,
  isRunning,
}) => {
  const [filter, setFilter] = useState<'ALL' | 'STDOUT' | 'GPIO' | 'ERRORS'>('ALL');
  const [copied, setCopied] = useState(false);
  const [autoScroll, setAutoScroll] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, autoScroll]);

  const filteredLogs = logs.filter((log) => {
    if (filter === 'STDOUT') return log.type === 'stdout';
    if (filter === 'GPIO') return log.type === 'gpio';
    if (filter === 'ERRORS') return log.type === 'stderr';
    return true;
  });

  const handleCopy = () => {
    const text = logs.map((l) => `[${l.timestamp}] [${l.type.toUpperCase()}] ${l.text}`).join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const text = logs.map((l) => `[${l.timestamp}] [${l.type.toUpperCase()}] ${l.text}`).join('\n');
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rpi5-simulator-log-${new Date().toISOString().slice(0, 19)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getLogTextColor = (log: LogMessage) => {
    if (log.type === 'stderr') return 'text-rose-400 font-semibold';
    if (log.type === 'gpio') return 'text-cyan-400';
    if (log.type === 'system') return 'text-amber-400';
    if (log.text.includes('[ALERT!]') || log.text.includes('CRITICAL')) return 'text-rose-400 font-bold';
    if (log.text.includes('[STATUS]') || log.text.includes('OPTIMAL')) return 'text-emerald-400';
    if (log.text.includes('[TELEMETRY]')) return 'text-blue-300';
    if (log.text.includes('[EVENT]')) return 'text-purple-300';
    return 'text-slate-200';
  };

  return (
    <div id="terminal-console-container" className="flex flex-col h-full bg-[#111] border border-slate-700 rounded-lg overflow-hidden shadow-lg font-mono text-xs">
      {/* Console Header Bar */}
      <div className="flex items-center justify-between px-3 h-8 bg-[#252526] border-b border-slate-700 select-none text-[11px]">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2 py-0.5 bg-[#111] rounded border border-slate-700 text-slate-300">
            <Terminal className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-bold text-slate-200 uppercase tracking-wider text-[10px]">Simulator Console</span>
          </div>
          {isRunning && (
            <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-700">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              LIVE
            </span>
          )}
        </div>

        {/* Filters & Actions */}
        <div className="flex items-center gap-1.5">
          {/* Category Filter Pills */}
          <div className="flex items-center bg-slate-800 rounded p-0.5 border border-slate-700">
            {(['ALL', 'STDOUT', 'GPIO', 'ERRORS'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-1.5 py-0.5 text-[9px] font-semibold rounded transition cursor-pointer ${
                  filter === f
                    ? 'bg-slate-700 text-white shadow-xs'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <button
            onClick={() => setAutoScroll(!autoScroll)}
            title={autoScroll ? 'Disable Auto-scroll' : 'Enable Auto-scroll'}
            className={`p-1 rounded transition cursor-pointer ${
              autoScroll ? 'bg-slate-800 text-emerald-400 border border-slate-600' : 'text-slate-500 hover:bg-slate-800'
            }`}
          >
            <ArrowDown className="w-3 h-3" />
          </button>
          <button
            onClick={handleCopy}
            title="Copy console logs"
            className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded transition cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          </button>
          <button
            onClick={handleDownload}
            title="Download log file"
            className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded transition cursor-pointer"
          >
            <Download className="w-3 h-3" />
          </button>
          <button
            onClick={onClearLogs}
            title="Clear console"
            className="p-1 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded transition cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Log Entries Scroll Area */}
      <div
        ref={scrollRef}
        className="flex-1 p-3 overflow-y-auto space-y-1 bg-[#111] font-mono text-[11px] leading-relaxed select-text"
      >
        {filteredLogs.length === 0 ? (
          <div className="text-slate-500 italic py-6 text-center text-xs">
            [SYSTEM] Raspberry Pi 5 simulation ready. Click "RUN CODE" above to begin execution.
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div key={log.id} className="flex items-start gap-1.5 hover:bg-slate-900/60 px-1 py-0.5 rounded">
              <span className="text-slate-600 text-[10px] shrink-0 select-none font-mono">
                [{log.timestamp}]
              </span>
              <span className={`text-[9px] font-bold uppercase px-1 rounded shrink-0 select-none ${
                log.type === 'stderr' ? 'bg-rose-950 text-rose-300 border border-rose-800' :
                log.type === 'gpio' ? 'bg-cyan-950 text-cyan-300 border border-cyan-800' :
                log.type === 'system' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                'bg-slate-800 text-slate-400'
              }`}>
                {log.type}
              </span>
              <span className={`flex-1 whitespace-pre-wrap break-all ${getLogTextColor(log)}`}>
                {log.text}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Console Status Bar */}
      <div className="px-3 py-1 bg-[#252526] border-t border-slate-700 flex items-center justify-between text-[10px] font-mono text-slate-400 select-none">
        <div className="flex items-center gap-2">
          <span>Entries: {logs.length}</span>
          <span>•</span>
          <span className="text-slate-400">pi@raspberrypi5:~$</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Ready
          </span>
        </div>
      </div>
    </div>
  );
};
