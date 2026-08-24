import React, { useState } from 'react';
import {
  Award,
  ChevronDown,
  ChevronUp,
  Sparkles,
  CheckCircle2,
  Cpu,
  Layers,
  Lightbulb,
  MessageSquare,
  ShieldCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PresetProject } from '../types';

interface JudgePitchPanelProps {
  preset: PresetProject;
  onClose?: () => void;
}

export const JudgePitchPanel: React.FC<JudgePitchPanelProps> = ({ preset }) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(true);

  const handleCelebrate = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#ef4444', '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6'],
    });
  };

  return (
    <div id="judge-pitch-banner" className="bg-[#1A1D23] border-b border-slate-700 text-slate-200 shadow-inner">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2">
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Award className="w-3.5 h-3.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xs font-bold text-amber-300 tracking-tight flex items-center gap-1.5 font-mono">
                  JUDGE PRESENTATION GUIDE: {preset.name}
                  <span className="text-[9px] font-semibold uppercase px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 font-mono">
                    {preset.badge}
                  </span>
                </h2>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">{preset.shortDescription}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleCelebrate}
              className="flex items-center gap-1 px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-semibold rounded border border-amber-500/40 transition cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Milestone Demo!</span>
            </button>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer border border-slate-700"
              title={isExpanded ? 'Collapse presentation card' : 'Expand presentation card'}
            >
              {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Expandable Pitch Matrix */}
        {isExpanded && (
          <div className="mt-2.5 pt-2.5 border-t border-slate-700 grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs font-sans">
            {/* Card 1: Problem & Proposed Solution */}
            <div className="bg-[#111317] p-2.5 rounded-lg border border-slate-700 space-y-1.5">
              <div className="flex items-center gap-1.5 text-amber-400 font-semibold font-mono text-[11px]">
                <Lightbulb className="w-3.5 h-3.5" />
                <span>PROBLEM & VALUE PROPOSITION</span>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">{preset.judgePitch.problemStatement}</p>
              <div className="pt-1.5 border-t border-slate-800">
                <span className="text-[10px] font-bold text-emerald-400 font-mono">SOLUTION: </span>
                <span className="text-slate-300 text-[11px] leading-relaxed">{preset.judgePitch.proposedSolution}</span>
              </div>
            </div>

            {/* Card 2: Hardware Architecture & Innovations */}
            <div className="bg-[#111317] p-2.5 rounded-lg border border-slate-700 space-y-1.5">
              <div className="flex items-center gap-1.5 text-blue-400 font-semibold font-mono text-[11px]">
                <Cpu className="w-3.5 h-3.5" />
                <span>HARDWARE ARCHITECTURE & SPECS</span>
              </div>
              <p className="font-mono text-[10px] text-slate-300 bg-slate-900 p-1.5 rounded border border-slate-800 leading-normal">
                {preset.judgePitch.hardwareArchitecture}
              </p>
              <div className="space-y-1 pt-0.5">
                {preset.judgePitch.keyInnovations.map((inv, idx) => (
                  <div key={idx} className="flex items-start gap-1.5 text-slate-300 text-[11px]">
                    <CheckCircle2 className="w-3 h-3 text-blue-400 shrink-0 mt-0.5" />
                    <span>{inv}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Card 3: Judge Talking Points & Live Script */}
            <div className="bg-[#111317] p-2.5 rounded-lg border border-slate-700 space-y-1.5">
              <div className="flex items-center gap-1.5 text-purple-400 font-semibold font-mono text-[11px]">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>JUDGE DEMO SCRIPT & PROMPTS</span>
              </div>
              <ul className="space-y-1 text-slate-300 text-[11px]">
                {preset.judgePitch.talkingPoints.map((tp, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="w-3.5 h-3.5 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center text-[9px] font-bold shrink-0 mt-0.5 font-mono">
                      {idx + 1}
                    </span>
                    <span className="leading-snug">{tp}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
