import React from 'react';
import {
  Play,
  Square,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Cpu,
  Layers,
  Sparkles,
  Grid,
  PlusCircle,
  Award
} from 'lucide-react';
import { PresetProject, SimulatorState } from '../types';
import { PRESET_PROJECTS } from '../data/presets';

interface HeaderProps {
  currentPreset: PresetProject;
  onSelectPreset: (preset: PresetProject) => void;
  simulatorState: SimulatorState;
  onRun: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onReset: () => void;
  speed: number;
  onSpeedChange: (s: number) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenPinout: () => void;
  onOpenAddHardware: () => void;
  isPresentationMode: boolean;
  onTogglePresentationMode: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPreset,
  onSelectPreset,
  simulatorState,
  onRun,
  onPause,
  onResume,
  onStop,
  onReset,
  speed,
  onSpeedChange,
  isMuted,
  onToggleMute,
  onOpenPinout,
  onOpenAddHardware,
  isPresentationMode,
  onTogglePresentationMode,
}) => {
  const isRunning = simulatorState === 'RUNNING';
  const isPaused = simulatorState === 'PAUSED';

  return (
    <header id="main-header" className="bg-[#1A1D23] border-b border-slate-700 text-slate-200 select-none sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2.5 min-h-[58px]">
        {/* Left: Branding & Board Telemetry */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-red-600 rounded-md flex items-center justify-center font-bold text-white shadow-[0_0_12px_rgba(220,38,38,0.4)] border border-red-400/30 text-lg leading-none">
              π
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-bold text-base text-slate-100 tracking-tight flex items-center gap-1">
                  PiSim <span className="text-red-500 font-semibold text-xs">v5.0</span>
                </h1>
                <span className="text-[9px] uppercase font-mono font-bold px-1.5 py-0.5 bg-slate-800 text-slate-400 rounded border border-slate-700">
                  BCM2712
                </span>
              </div>
              <p className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Cortex-A76 • 8GB RAM</span>
              </p>
            </div>
          </div>

          <div className="hidden lg:flex items-center px-2.5 py-1 bg-slate-800 border border-slate-600 rounded text-xs text-slate-400 font-mono">
            <span>Project:&nbsp;</span>
            <span className="text-slate-100 font-semibold truncate max-w-[160px]">{currentPreset.name}.py</span>
          </div>

          {/* Preset Selector Dropdown */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] uppercase font-bold text-slate-400 hidden sm:inline">Preset:</span>
            <div className="relative">
              <select
                id="preset-project-selector"
                value={currentPreset.id}
                onChange={(e) => {
                  const found = PRESET_PROJECTS.find((p) => p.id === e.target.value);
                  if (found) onSelectPreset(found);
                }}
                className="bg-slate-800 hover:bg-slate-750 border border-slate-600 text-slate-200 text-xs rounded px-2.5 py-1 pr-6 font-medium focus:outline-none focus:ring-1 focus:ring-red-500 cursor-pointer appearance-none shadow-xs transition"
              >
                {PRESET_PROJECTS.map((preset) => (
                  <option key={preset.id} value={preset.id} className="bg-[#1A1D23] text-slate-200 py-1">
                    {preset.category}: {preset.name}
                  </option>
                ))}
              </select>
              <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[10px]">
                ▼
              </div>
            </div>
          </div>
        </div>

        {/* Center: Execution & Playback Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Run Button */}
          {!isRunning && !isPaused ? (
            <button
              id="btn-run-simulation"
              onClick={onRun}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white px-3.5 py-1.5 rounded font-bold text-xs shadow-[0_0_15px_rgba(16,185,129,0.35)] border border-emerald-400/40 transition cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              RUN CODE
            </button>
          ) : isPaused ? (
            <button
              id="btn-resume-simulation"
              onClick={onResume}
              className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white px-3.5 py-1.5 rounded font-bold text-xs shadow-[0_0_15px_rgba(16,185,129,0.35)] border border-emerald-400/40 transition cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              RESUME
            </button>
          ) : (
            <button
              id="btn-pause-simulation"
              onClick={onPause}
              className="flex items-center gap-1.5 bg-amber-600 hover:bg-amber-500 active:scale-95 text-white px-3 py-1.5 rounded font-bold text-xs shadow-sm transition border border-amber-400/40 cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5 fill-current" />
              PAUSE
            </button>
          )}

          {/* Stop Button */}
          <button
            id="btn-stop-simulation"
            onClick={onStop}
            disabled={simulatorState === 'IDLE' || simulatorState === 'STOPPED'}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded transition border cursor-pointer ${
              simulatorState === 'RUNNING' || simulatorState === 'PAUSED'
                ? 'bg-red-600 hover:bg-red-500 text-white border-red-400/40 active:scale-95 shadow-[0_0_12px_rgba(239,68,68,0.3)]'
                : 'bg-slate-800 text-slate-400 border-slate-700 cursor-not-allowed opacity-50'
            }`}
          >
            <Square className="w-3.5 h-3.5 fill-current" />
            STOP
          </button>

          {/* Reset Circuit Button */}
          <button
            id="btn-reset-circuit"
            onClick={onReset}
            title="Reset GPIO states and hardware components to initial state"
            className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded border border-slate-600 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          {/* Speed Selector */}
          <div className="flex items-center bg-slate-800 rounded p-0.5 border border-slate-700">
            {[0.5, 1, 2, 5].map((s) => (
              <button
                key={s}
                onClick={() => onSpeedChange(s)}
                className={`px-1.5 py-0.5 text-[10px] font-mono font-medium rounded transition cursor-pointer ${
                  speed === s
                    ? 'bg-red-600 text-white shadow-xs font-bold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        {/* Right: Presentation Mode & Tooling */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Judge Presentation Mode Toggle */}
          <button
            id="btn-presentation-mode"
            onClick={onTogglePresentationMode}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded transition border cursor-pointer ${
              isPresentationMode
                ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-slate-600'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Judge Pitch</span>
          </button>

          {/* Sound Mute Toggle */}
          <button
            id="btn-toggle-sound"
            onClick={onToggleMute}
            title={isMuted ? 'Unmute audio' : 'Mute audio'}
            className={`p-1.5 rounded border transition cursor-pointer ${
              isMuted
                ? 'bg-slate-800 text-slate-400 border-slate-700'
                : 'bg-slate-800 text-emerald-400 border-slate-600 hover:bg-slate-700'
            }`}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          {/* 40-Pin Header Modal Button */}
          <button
            id="btn-open-pinout"
            onClick={onOpenPinout}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded border border-slate-600 transition cursor-pointer"
          >
            <Grid className="w-3.5 h-3.5 text-red-400" />
            <span>Pinout</span>
          </button>

          {/* Add Hardware Component Button */}
          <button
            id="btn-add-hardware"
            onClick={onOpenAddHardware}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium rounded border border-slate-600 transition cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5 text-emerald-400" />
            <span>+ Module</span>
          </button>
        </div>
      </div>
    </header>
  );
};
