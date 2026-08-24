import React, { useState } from 'react';
import { PinState, HardwareComponent } from '../types';
import { Cpu, Zap, Activity, HardDrive, Wifi } from 'lucide-react';

interface RaspberryPiBoardProps {
  pins: PinState[];
  components: HardwareComponent[];
  onPinClick?: (pin: PinState) => void;
  cpuTemp?: number;
}

export const RaspberryPiBoard: React.FC<RaspberryPiBoardProps> = ({
  pins,
  components,
  onPinClick,
  cpuTemp = 42.5,
}) => {
  const [hoveredPin, setHoveredPin] = useState<PinState | null>(null);

  // Find component wired to a pin
  const getConnectedComponentName = (bcmPin: number | null): string | null => {
    if (bcmPin === null) return null;
    for (const c of components) {
      if ('pin' in c && c.pin === bcmPin) return c.name;
      if ('trigPin' in c && c.trigPin === bcmPin) return `${c.name} (TRIG)`;
      if ('echoPin' in c && c.echoPin === bcmPin) return `${c.name} (ECHO)`;
      if ('sdaPin' in c && c.sdaPin === bcmPin) return `${c.name} (SDA)`;
      if ('sclPin' in c && c.sclPin === bcmPin) return `${c.name} (SCL)`;
      if ('rPin' in c && c.rPin === bcmPin) return `${c.name} (Red)`;
      if ('gPin' in c && c.gPin === bcmPin) return `${c.name} (Green)`;
      if ('bPin' in c && c.bPin === bcmPin) return `${c.name} (Blue)`;
    }
    return null;
  };

  const oddPins = pins.filter((p) => p.physicalPin % 2 === 1);
  const evenPins = pins.filter((p) => p.physicalPin % 2 === 0);

  const getPinColorClass = (pin: PinState) => {
    if (pin.type === 'POWER_3V3') return 'bg-amber-500 text-black border-amber-400 shadow-[0_0_6px_#d97706]';
    if (pin.type === 'POWER_5V') return 'bg-red-500 text-white border-red-400 shadow-[0_0_6px_#ef4444]';
    if (pin.type === 'GROUND') return 'bg-slate-900 text-slate-500 border-slate-700';
    if (pin.type === 'ID_EEPROM') return 'bg-purple-600 text-white border-purple-400';
    // GPIO
    if (pin.mode === 'OUT') {
      return pin.value === 1
        ? 'bg-emerald-500 text-black shadow-[0_0_8px_#10b981] border-emerald-300'
        : 'bg-emerald-950 text-emerald-500 border-emerald-800';
    }
    if (pin.mode === 'IN') {
      return pin.value === 1
        ? 'bg-cyan-500 text-black shadow-[0_0_8px_#06b6d4] border-cyan-300'
        : 'bg-cyan-950 text-cyan-500 border-cyan-800';
    }
    return 'bg-slate-800 text-slate-400 border-slate-700';
  };

  return (
    <div id="raspberry-pi-5-board" className="relative bg-emerald-900 border-4 border-emerald-800 rounded-2xl p-3.5 text-slate-100 shadow-2xl overflow-hidden select-none">
      {/* PCB Silkscreen Texture & Lines */}
      <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

      {/* Board Branding & Silkscreen Header */}
      <div className="relative flex items-center justify-between border-b border-emerald-700/60 pb-2 mb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_#ef4444]" />
          <span className="font-mono text-xs font-bold tracking-wider text-emerald-100 uppercase">
            Raspberry Pi 5 – Broadcom BCM2712
          </span>
          <span className="text-[9px] bg-white/10 px-1.5 py-0.2 rounded-full text-white font-mono border border-white/20">
            8GB RAM
          </span>
        </div>

        {/* Real-time SoC Telemetry */}
        <div className="flex items-center gap-3 text-[10px] font-mono text-emerald-200">
          <div className="flex items-center gap-1">
            <Activity className="w-3 h-3 text-emerald-400" />
            <span>SoC: {cpuTemp.toFixed(1)}°C</span>
          </div>
          <div className="flex items-center gap-1">
            <Zap className="w-3 h-3 text-amber-400" />
            <span>5.1V / 5.0A</span>
          </div>
        </div>
      </div>

      {/* Board Silicon Topography Layout */}
      <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-start">
        {/* Left Side: SoC Broadcom BCM2712, RP1 Chip, Heat Spreader */}
        <div className="lg:col-span-4 space-y-2">
          {/* Main SoC: BCM2712 */}
          <div className="bg-slate-900 border-2 border-slate-700 rounded-xl p-2.5 shadow-xl relative flex flex-col items-center justify-center text-center">
            <div className="w-9 h-9 rounded-lg bg-slate-800 border border-slate-600 flex items-center justify-center mb-1 shadow-md">
              <Cpu className="w-5 h-5 text-slate-300" />
            </div>
            <div className="font-mono text-xs font-bold text-slate-200">CORTEX-A76</div>
            <div className="text-[9px] text-slate-400 font-mono">Quad-core @ 2.4GHz</div>
            <div className="mt-1 flex items-center gap-1 text-[8px] text-emerald-400 font-mono bg-emerald-950 px-1.5 py-0.5 rounded border border-emerald-800">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
              ACTIVE 16nm FINFET
            </div>
          </div>

          {/* RP1 I/O Controller Chip */}
          <div className="bg-slate-900 border border-slate-700 rounded-lg p-1.5 flex items-center justify-between text-xs">
            <div>
              <div className="font-mono text-[10px] font-bold text-slate-200">RP1 Southbridge</div>
              <div className="text-[8px] text-slate-400">GPIO • I2C • SPI • PWM</div>
            </div>
            <div className="text-[9px] font-mono text-emerald-400 px-1.5 py-0.5 bg-emerald-950 rounded border border-emerald-800">
              40 Pins Active
            </div>
          </div>

          {/* Connectors indicators */}
          <div className="grid grid-cols-3 gap-1 text-[8px] font-mono font-bold text-center">
            <div className="bg-slate-300/20 border border-white/10 p-1 rounded text-white/70 uppercase">
              Ethernet
            </div>
            <div className="bg-slate-300/20 border border-white/10 p-1 rounded text-white/70 uppercase">
              USB 3.0
            </div>
            <div className="bg-slate-300/20 border border-white/10 p-1 rounded text-white/70 uppercase">
              Dual HDMI
            </div>
          </div>
        </div>

        {/* Right Side: 40-Pin Interactive Header */}
        <div className="lg:col-span-8 bg-[#111317] border border-slate-700 rounded-xl p-2.5 shadow-xl">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_5px_#10b981]" />
              <span className="font-mono text-[11px] font-bold text-slate-200 uppercase tracking-wide">
                40-Pin GPIO Expansion Header (J8)
              </span>
            </div>
            <div className="flex items-center gap-2 text-[9px] font-mono text-slate-400">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" /> 3.3V
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" /> 5V
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-700 inline-block" /> GND
              </span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" /> HIGH
              </span>
            </div>
          </div>

          {/* 40-Pin Matrix: 2 Rows / 20 Columns */}
          <div className="bg-slate-900 border border-slate-800 rounded p-1.5 overflow-x-auto">
            <div className="grid grid-flow-col grid-rows-2 gap-1 min-w-[540px]">
              {/* Row 1: Odd Pins (1, 3, 5, ..., 39) */}
              {oddPins.map((pin) => {
                const connectedComp = getConnectedComponentName(pin.bcmPin);
                const isHovered = hoveredPin?.physicalPin === pin.physicalPin;

                return (
                  <button
                    key={pin.physicalPin}
                    onMouseEnter={() => setHoveredPin(pin)}
                    onMouseLeave={() => setHoveredPin(null)}
                    onClick={() => onPinClick && onPinClick(pin)}
                    className={`w-5.5 h-5.5 rounded-full border text-[9px] font-mono font-bold flex items-center justify-center transition-all cursor-pointer relative ${getPinColorClass(
                      pin
                    )} ${isHovered ? 'scale-125 ring-2 ring-white z-10' : ''}`}
                    title={`Pin ${pin.physicalPin}: ${pin.name}`}
                  >
                    {pin.physicalPin}
                    {connectedComp && (
                      <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-purple-400 ring-1 ring-purple-200 animate-pulse" />
                    )}
                  </button>
                );
              })}

              {/* Row 2: Even Pins (2, 4, 6, ..., 40) */}
              {evenPins.map((pin) => {
                const connectedComp = getConnectedComponentName(pin.bcmPin);
                const isHovered = hoveredPin?.physicalPin === pin.physicalPin;

                return (
                  <button
                    key={pin.physicalPin}
                    onMouseEnter={() => setHoveredPin(pin)}
                    onMouseLeave={() => setHoveredPin(null)}
                    onClick={() => onPinClick && onPinClick(pin)}
                    className={`w-5.5 h-5.5 rounded-full border text-[9px] font-mono font-bold flex items-center justify-center transition-all cursor-pointer relative ${getPinColorClass(
                      pin
                    )} ${isHovered ? 'scale-125 ring-2 ring-white z-10' : ''}`}
                    title={`Pin ${pin.physicalPin}: ${pin.name}`}
                  >
                    {pin.physicalPin}
                    {connectedComp && (
                      <span className="absolute -bottom-1 -right-1 w-2 h-2 rounded-full bg-purple-400 ring-1 ring-purple-200 animate-pulse" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Pin Telemetry Inspector Bar */}
          <div className="mt-1.5 min-h-[30px] bg-slate-900 rounded p-1.5 border border-slate-800 flex items-center justify-between text-[11px] font-mono">
            {hoveredPin ? (
              <div className="flex items-center gap-2 text-slate-200 flex-wrap">
                <span className="text-emerald-400 font-bold">
                  Pin #{hoveredPin.physicalPin}
                </span>
                <span>•</span>
                <span className="text-slate-100">{hoveredPin.name}</span>
                <span>•</span>
                <span className="text-slate-400">
                  Type: <strong className="text-slate-200">{hoveredPin.type}</strong>
                </span>
                {hoveredPin.bcmPin !== null && (
                  <>
                    <span>•</span>
                    <span className="text-slate-400">
                      Mode: <strong className="text-amber-400">{hoveredPin.mode}</strong>
                    </span>
                    <span>•</span>
                    <span className="text-slate-400">
                      State: <strong className={hoveredPin.value === 1 ? 'text-emerald-400' : 'text-slate-400'}>
                        {hoveredPin.value === 1 ? 'HIGH (3.3V)' : 'LOW (0V)'}
                      </strong>
                    </span>
                    {hoveredPin.pwmDuty > 0 && (
                      <span className="text-purple-400">PWM: {hoveredPin.pwmDuty}%</span>
                    )}
                  </>
                )}
                {getConnectedComponentName(hoveredPin.bcmPin) && (
                  <span className="px-1.5 py-0.2 rounded bg-purple-950 text-purple-300 border border-purple-800 text-[10px]">
                    Wired: {getConnectedComponentName(hoveredPin.bcmPin)}
                  </span>
                )}
              </div>
            ) : (
              <span className="text-slate-500 italic text-[10px]">
                Hover over any GPIO header pin above to inspect live voltages, logic states & hardware wiring.
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
