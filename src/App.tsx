import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  PinState,
  HardwareComponent,
  LogMessage,
  SimulatorState,
  PresetProject
} from './types';
import { INITIAL_RPI_PINS } from './data/pinout';
import { PRESET_PROJECTS } from './data/presets';
import { SimulatorEngine } from './services/simulatorEngine';
import { audioEngine } from './services/audioEngine';
import { Header } from './components/Header';
import { JudgePitchPanel } from './components/JudgePitchPanel';
import { CodeEditor } from './components/CodeEditor';
import { RaspberryPiBoard } from './components/RaspberryPiBoard';
import { VirtualWorkbench } from './components/VirtualWorkbench';
import { TerminalConsole } from './components/TerminalConsole';
import { PinoutMatrixModal } from './components/PinoutMatrixModal';
import { AddHardwareModal } from './components/AddHardwareModal';

export default function App() {
  const [currentPreset, setCurrentPreset] = useState<PresetProject>(PRESET_PROJECTS[0]);
  const [code, setCode] = useState<string>(PRESET_PROJECTS[0].code);
  const [pins, setPins] = useState<PinState[]>(INITIAL_RPI_PINS);
  const [components, setComponents] = useState<HardwareComponent[]>(PRESET_PROJECTS[0].components);
  const [logs, setLogs] = useState<LogMessage[]>([]);
  const [simulatorState, setSimulatorState] = useState<SimulatorState>('IDLE');
  const [speed, setSpeed] = useState<number>(1);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isPresentationMode, setIsPresentationMode] = useState<boolean>(true);

  const [isPinoutOpen, setIsPinoutOpen] = useState<boolean>(false);
  const [isAddHardwareOpen, setIsAddHardwareOpen] = useState<boolean>(false);

  // References to latest state for async simulation callbacks
  const pinsRef = useRef(pins);
  pinsRef.current = pins;

  const componentsRef = useRef(components);
  componentsRef.current = components;

  const codeRef = useRef(code);
  codeRef.current = code;

  // Simulator instance ref
  const simulatorRef = useRef<SimulatorEngine | null>(null);

  // Initialize simulator engine
  useEffect(() => {
    simulatorRef.current = new SimulatorEngine({
      onLog: (log) => {
        setLogs((prev) => [...prev.slice(-400), log]);
      },
      onPinUpdate: (pinNum, updates) => {
        setPins((prev) =>
          prev.map((p) => (p.bcmPin === pinNum ? { ...p, ...updates } : p))
        );
      },
      onComponentUpdate: (id, updates) => {
        setComponents((prev) =>
          prev.map((c) => (c.id === id ? ({ ...c, ...updates } as HardwareComponent) : c))
        );
      },
      onStateChange: (state) => {
        setSimulatorState(state);
      },
    });

    return () => {
      if (simulatorRef.current) {
        simulatorRef.current.stop();
      }
    };
  }, []);

  // Handle preset project switch
  const handleSelectPreset = (preset: PresetProject) => {
    if (simulatorRef.current && simulatorState === 'RUNNING') {
      simulatorRef.current.stop();
    }
    setCurrentPreset(preset);
    setCode(preset.code);
    setComponents(preset.components);
    // Reset pins
    setPins(INITIAL_RPI_PINS);
    setLogs((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).substring(2, 9),
        timestamp: new Date().toLocaleTimeString(),
        type: 'system',
        text: `Loaded project preset: "${preset.name}" (${preset.category})`,
      },
    ]);
  };

  // Reset circuit to preset defaults
  const handleResetCircuit = () => {
    if (simulatorRef.current && simulatorState === 'RUNNING') {
      simulatorRef.current.stop();
    }
    setPins(INITIAL_RPI_PINS);
    setComponents(currentPreset.components);
    audioEngine.stopBuzzer();
    setLogs((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).substring(2, 9),
        timestamp: new Date().toLocaleTimeString(),
        type: 'system',
        text: `Hardware circuit and GPIO states reset to defaults.`,
      },
    ]);
  };

  // Run code
  const handleRun = async () => {
    if (!simulatorRef.current) return;
    await simulatorRef.current.runCode(codeRef.current, pinsRef.current, componentsRef.current);
  };

  // Pause simulation
  const handlePause = () => {
    if (simulatorRef.current) {
      simulatorRef.current.pause();
    }
  };

  // Resume simulation
  const handleResume = () => {
    if (simulatorRef.current) {
      simulatorRef.current.resume();
    }
  };

  // Stop simulation
  const handleStop = () => {
    if (simulatorRef.current) {
      simulatorRef.current.stop();
    }
  };

  // Speed change
  const handleSpeedChange = (newSpeed: number) => {
    setSpeed(newSpeed);
    if (simulatorRef.current) {
      simulatorRef.current.setSpeed(newSpeed);
    }
  };

  // Audio mute toggle
  const handleToggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    audioEngine.setMute(nextMute);
  };

  // Component state modification (e.g., slider drag, button click)
  const handleComponentChange = (id: string, updates: Partial<HardwareComponent>) => {
    setComponents((prev) =>
      prev.map((c) => (c.id === id ? ({ ...c, ...updates } as HardwareComponent) : c))
    );
  };

  // Remove component
  const handleRemoveComponent = (id: string) => {
    setComponents((prev) => prev.filter((c) => c.id !== id));
  };

  // Add component
  const handleAddComponent = (comp: HardwareComponent) => {
    setComponents((prev) => [...prev, comp]);
    setLogs((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).substring(2, 9),
        timestamp: new Date().toLocaleTimeString(),
        type: 'system',
        text: `Connected new module: ${comp.name} on GPIO ${'pin' in comp ? comp.pin : 'I2C/Custom'}`,
      },
    ]);
  };

  // Global hotkeys
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        if (simulatorState === 'RUNNING') {
          handleStop();
        } else {
          handleRun();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [simulatorState]);

  return (
    <div id="simulator-app-root" className="min-h-screen bg-[#0F1115] text-slate-300 flex flex-col font-sans antialiased selection:bg-red-500/30 selection:text-white">
      {/* Top Header & Toolbar */}
      <Header
        currentPreset={currentPreset}
        onSelectPreset={handleSelectPreset}
        simulatorState={simulatorState}
        onRun={handleRun}
        onPause={handlePause}
        onResume={handleResume}
        onStop={handleStop}
        onReset={handleResetCircuit}
        speed={speed}
        onSpeedChange={handleSpeedChange}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
        onOpenPinout={() => setIsPinoutOpen(true)}
        onOpenAddHardware={() => setIsAddHardwareOpen(true)}
        isPresentationMode={isPresentationMode}
        onTogglePresentationMode={() => setIsPresentationMode(!isPresentationMode)}
      />

      {/* Judge Pitch Panel (Presenting to Judges Guide) */}
      {isPresentationMode && (
        <JudgePitchPanel preset={currentPreset} />
      )}

      {/* Main Workspace Split View */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-4 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Section: Python Code Editor & Terminal (5 Cols) */}
        <section className="lg:col-span-5 flex flex-col gap-3 h-full">
          {/* Code Editor */}
          <div className="h-[480px] min-h-[380px]">
            <CodeEditor
              code={code}
              onChange={setCode}
              onResetToDefault={() => setCode(currentPreset.code)}
              isRunning={simulatorState === 'RUNNING'}
              onRun={handleRun}
            />
          </div>

          {/* Terminal Console */}
          <div className="h-[280px]">
            <TerminalConsole
              logs={logs}
              onClearLogs={() => setLogs([])}
              isRunning={simulatorState === 'RUNNING'}
            />
          </div>
        </section>

        {/* Right Section: Raspberry Pi 5 Board & Virtual Workbench (7 Cols) */}
        <section className="lg:col-span-7 flex flex-col gap-4">
          {/* Raspberry Pi 5 Board & 40-Pin Interactive Header */}
          <RaspberryPiBoard
            pins={pins}
            components={components}
            onPinClick={() => setIsPinoutOpen(true)}
            cpuTemp={simulatorState === 'RUNNING' ? 51.2 : 42.5}
          />

          {/* Virtual Hardware Workbench & Breadboard Modules */}
          <VirtualWorkbench
            components={components}
            onComponentChange={handleComponentChange}
            onRemoveComponent={handleRemoveComponent}
          />
        </section>
      </main>

      {/* 40-Pin Header Modal */}
      <PinoutMatrixModal
        isOpen={isPinoutOpen}
        onClose={() => setIsPinoutOpen(false)}
        pins={pins}
        components={components}
      />

      {/* Add Hardware Module Modal */}
      <AddHardwareModal
        isOpen={isAddHardwareOpen}
        onClose={() => setIsAddHardwareOpen(false)}
        onAddComponent={handleAddComponent}
      />
    </div>
  );
}
