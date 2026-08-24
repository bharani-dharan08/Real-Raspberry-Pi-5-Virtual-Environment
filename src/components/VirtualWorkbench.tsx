import React from 'react';
import {
  HardwareComponent,
  LedComponent,
  ButtonComponent,
  ToggleSwitchComponent,
  RelayComponent,
  BuzzerComponent,
  ServoComponent,
  DcFanComponent,
  Lcd16x2Component,
  OledComponent,
  UltrasonicComponent,
  Dht22Component,
  PirMotionComponent,
  LdrLightComponent,
  PotentiometerComponent
} from '../types';
import {
  Zap,
  Power,
  Radio,
  Sun,
  Moon,
  Activity,
  Gauge,
  Thermometer,
  Droplets,
  Volume2,
  Trash2,
  Sliders,
  MoveHorizontal,
  Lightbulb,
  Fan
} from 'lucide-react';
import { audioEngine } from '../services/audioEngine';

interface VirtualWorkbenchProps {
  components: HardwareComponent[];
  onComponentChange: (id: string, updates: Partial<HardwareComponent>) => void;
  onRemoveComponent: (id: string) => void;
}

export const VirtualWorkbench: React.FC<VirtualWorkbenchProps> = ({
  components,
  onComponentChange,
  onRemoveComponent,
}) => {
  // Render individual hardware modules
  const renderLed = (comp: LedComponent) => {
    const colorMap = {
      red: { bg: 'bg-red-500', glow: 'shadow-[0_0_24px_rgba(239,68,68,0.8)] border-red-300' },
      green: { bg: 'bg-emerald-500', glow: 'shadow-[0_0_24px_rgba(16,185,129,0.8)] border-emerald-300' },
      blue: { bg: 'bg-blue-500', glow: 'shadow-[0_0_24px_rgba(59,130,246,0.8)] border-blue-300' },
      yellow: { bg: 'bg-amber-400', glow: 'shadow-[0_0_24px_rgba(251,191,36,0.8)] border-amber-200' },
      orange: { bg: 'bg-orange-500', glow: 'shadow-[0_0_24px_rgba(249,115,22,0.8)] border-orange-300' },
      white: { bg: 'bg-slate-100', glow: 'shadow-[0_0_24px_rgba(255,255,255,0.9)] border-white' },
      purple: { bg: 'bg-purple-500', glow: 'shadow-[0_0_24px_rgba(168,85,247,0.8)] border-purple-300' },
    };
    const cInfo = colorMap[comp.color] || colorMap.red;

    return (
      <div key={comp.id} className="bg-[#111317] border border-slate-700 rounded-lg p-2.5 flex flex-col items-center justify-between text-center relative shadow-md">
        <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
          <span className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-300 border border-slate-700">
            GPIO {comp.pin}
          </span>
          <span className="font-semibold text-slate-300">{comp.name}</span>
          <button
            onClick={() => onRemoveComponent(comp.id)}
            className="text-slate-500 hover:text-red-400 transition"
            title="Remove component"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>

        {/* 5mm LED Graphic */}
        <div className="my-3 flex flex-col items-center justify-center">
          <div
            className={`w-12 h-12 rounded-full border-2 transition-all duration-200 flex items-center justify-center ${
              comp.isLit
                ? `${cInfo.bg} ${cInfo.glow} scale-105`
                : 'bg-slate-800/80 border-slate-700 opacity-60'
            }`}
            style={{ opacity: comp.isLit ? Math.max(0.4, comp.brightness / 100) : 0.3 }}
          >
            <div className={`w-4 h-4 rounded-full ${comp.isLit ? 'bg-white/70' : 'bg-transparent'}`} />
          </div>
          {/* Anode / Cathode leads */}
          <div className="flex gap-2 -mt-1">
            <div className="w-0.5 h-3 bg-slate-600" />
            <div className="w-0.5 h-4 bg-slate-600" />
          </div>
        </div>

        <div className="w-full text-xs font-mono flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800">
          <span>State: <strong className={comp.isLit ? 'text-emerald-400' : 'text-slate-500'}>{comp.isLit ? 'ON' : 'OFF'}</strong></span>
          {comp.brightness > 0 && comp.brightness < 100 && (
            <span className="text-purple-400">PWM: {comp.brightness}%</span>
          )}
        </div>
      </div>
    );
  };

  const renderButton = (comp: ButtonComponent) => {
    const handlePressDown = () => {
      audioEngine.playKeyClick();
      onComponentChange(comp.id, { isPressed: true });
    };
    const handlePressUp = () => {
      if (comp.isMomentary) {
        onComponentChange(comp.id, { isPressed: false });
      }
    };

    return (
      <div key={comp.id} className="bg-[#111317] border border-slate-700 rounded-lg p-2.5 flex flex-col justify-between text-center relative shadow-md">
        <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
          <span className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-300 border border-slate-700">
            GPIO {comp.pin}
          </span>
          <span className="font-semibold text-slate-300">{comp.name}</span>
          <button
            onClick={() => onRemoveComponent(comp.id)}
            className="text-slate-500 hover:text-red-400 transition"
            title="Remove component"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>

        {/* 12mm Tactile Push Button */}
        <div className="my-3 flex flex-col items-center justify-center">
          <button
            id={`btn-push-${comp.pin}`}
            onMouseDown={handlePressDown}
            onMouseUp={handlePressUp}
            onTouchStart={handlePressDown}
            onTouchEnd={handlePressUp}
            className={`w-16 h-16 rounded-xl border-4 transition-all duration-75 flex flex-col items-center justify-center select-none cursor-pointer shadow-lg ${
              comp.isPressed
                ? 'bg-amber-600 border-amber-400 translate-y-1 shadow-inner shadow-black/60'
                : 'bg-slate-800 hover:bg-slate-750 border-slate-600 shadow-black/40'
            }`}
          >
            <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${
              comp.isPressed ? 'bg-amber-700 border-amber-300' : 'bg-slate-900 border-slate-700'
            }`}>
              <Power className={`w-4 h-4 ${comp.isPressed ? 'text-amber-200' : 'text-slate-400'}`} />
            </div>
          </button>
          <span className="text-[10px] text-slate-400 mt-1">
            {comp.isMomentary ? 'Hold / Click' : 'Toggle'}
          </span>
        </div>

        <div className="w-full text-xs font-mono flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800">
          <span>Logic: <strong className={comp.isPressed ? 'text-amber-400' : 'text-slate-500'}>
            {comp.activeLow ? (comp.isPressed ? 'LOW (0V)' : 'HIGH (3.3V)') : (comp.isPressed ? 'HIGH (3.3V)' : 'LOW (0V)')}
          </strong></span>
          <span className="text-[10px] text-slate-500">Pull-Up Active</span>
        </div>
      </div>
    );
  };

  const renderToggleSwitch = (comp: ToggleSwitchComponent) => {
    const toggle = () => {
      audioEngine.playKeyClick();
      onComponentChange(comp.id, { isOn: !comp.isOn });
    };

    return (
      <div key={comp.id} className="bg-[#111317] border border-slate-700 rounded-lg p-2.5 flex flex-col justify-between text-center relative shadow-md">
        <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
          <span className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-300 border border-slate-700">
            GPIO {comp.pin}
          </span>
          <span className="font-semibold text-slate-300">{comp.name}</span>
          <button
            onClick={() => onRemoveComponent(comp.id)}
            className="text-slate-500 hover:text-red-400 transition"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>

        {/* Rocker Switch */}
        <div className="my-3 flex flex-col items-center justify-center">
          <button
            onClick={toggle}
            className={`w-20 h-10 rounded-full p-1 border-2 transition-all cursor-pointer flex items-center ${
              comp.isOn
                ? 'bg-emerald-600 border-emerald-400 justify-end'
                : 'bg-slate-800 border-slate-600 justify-start'
            }`}
          >
            <div className="w-7 h-7 rounded-full bg-white shadow-md flex items-center justify-center text-[10px] font-bold text-slate-900">
              {comp.isOn ? 'I' : 'O'}
            </div>
          </button>
          <span className="text-[10px] text-slate-400 mt-1">SPST Switch</span>
        </div>

        <div className="w-full text-xs font-mono flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800">
          <span>State: <strong className={comp.isOn ? 'text-emerald-400' : 'text-slate-500'}>{comp.isOn ? 'CLOSED (ON)' : 'OPEN (OFF)'}</strong></span>
          <span>{comp.isOn ? 'HIGH' : 'LOW'}</span>
        </div>
      </div>
    );
  };

  const renderRelay = (comp: RelayComponent) => {
    return (
      <div key={comp.id} className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col justify-between text-center relative shadow-md">
        <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
          <span className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-300 border border-slate-700">
            GPIO {comp.pin}
          </span>
          <span className="font-semibold text-slate-300">{comp.name}</span>
          <button
            onClick={() => onRemoveComponent(comp.id)}
            className="text-slate-500 hover:text-red-400 transition"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>

        {/* 220V Songle Relay & Load Graphic */}
        <div className="my-2 grid grid-cols-2 gap-2 items-center">
          {/* Blue Relay Module */}
          <div className={`p-2.5 rounded-lg border-2 flex flex-col items-center justify-center transition-all ${
            comp.isClosed
              ? 'bg-blue-600/90 border-blue-400 shadow-md shadow-blue-500/40'
              : 'bg-blue-950/60 border-blue-800 opacity-75'
          }`}>
            <div className="text-[10px] font-mono font-bold text-white uppercase">SONGLE</div>
            <div className="text-[8px] text-blue-200 font-mono">10A 250VAC</div>
            <div className={`w-2 h-2 rounded-full mt-1 ${comp.isClosed ? 'bg-red-400 animate-pulse' : 'bg-slate-600'}`} />
          </div>

          {/* Connected Appliance */}
          <div className={`p-2 rounded-lg border flex flex-col items-center justify-center transition-all ${
            comp.isClosed
              ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-lg shadow-amber-500/20'
              : 'bg-slate-950 border-slate-800 text-slate-500'
          }`}>
            <Lightbulb className={`w-6 h-6 ${comp.isClosed ? 'text-amber-400 animate-bounce' : 'text-slate-600'}`} />
            <div className="text-[9px] font-medium mt-1 truncate max-w-[80px]">
              {comp.connectedLoad}
            </div>
          </div>
        </div>

        <div className="w-full text-xs font-mono flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800">
          <span>Relay: <strong className={comp.isClosed ? 'text-emerald-400' : 'text-slate-500'}>{comp.isClosed ? 'ENERGIZED (NO)' : 'DE-ENERGIZED'}</strong></span>
        </div>
      </div>
    );
  };

  const renderBuzzer = (comp: BuzzerComponent) => {
    return (
      <div key={comp.id} className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col justify-between text-center relative shadow-md">
        <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
          <span className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-300 border border-slate-700">
            GPIO {comp.pin}
          </span>
          <span className="font-semibold text-slate-300">{comp.name}</span>
          <button
            onClick={() => onRemoveComponent(comp.id)}
            className="text-slate-500 hover:text-red-400 transition"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>

        {/* Piezo Buzzer Transducer */}
        <div className="my-2 flex flex-col items-center justify-center">
          <div className={`w-14 h-14 rounded-full border-4 flex items-center justify-center transition-all ${
            comp.isBeeping
              ? 'bg-slate-800 border-amber-400 shadow-[0_0_20px_rgba(251,191,36,0.6)] animate-pulse'
              : 'bg-slate-950 border-slate-700'
          }`}>
            <Volume2 className={`w-6 h-6 ${comp.isBeeping ? 'text-amber-400 animate-spin' : 'text-slate-600'}`} />
          </div>
          <span className="text-[10px] font-mono text-slate-400 mt-1">
            {comp.frequency} Hz Piezo
          </span>
        </div>

        <div className="w-full text-xs font-mono flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800">
          <span>State: <strong className={comp.isBeeping ? 'text-amber-400' : 'text-slate-500'}>{comp.isBeeping ? 'AUDIO ON' : 'SILENT'}</strong></span>
        </div>
      </div>
    );
  };

  const renderLcd16x2 = (comp: Lcd16x2Component) => {
    return (
      <div key={comp.id} className="col-span-1 md:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col justify-between shadow-md">
        <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-300 border border-slate-700">
              I2C (SDA:{comp.sdaPin}, SCL:{comp.sclPin})
            </span>
            <span className="text-slate-400 font-mono">Addr: {comp.i2cAddress}</span>
          </div>
          <span className="font-semibold text-slate-300">{comp.name}</span>
          <button
            onClick={() => onRemoveComponent(comp.id)}
            className="text-slate-500 hover:text-red-400 transition"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>

        {/* Realistic 16x2 Dot Matrix LCD Screen */}
        <div className="my-2 p-3 rounded-lg bg-blue-600 border-4 border-slate-700 shadow-inner text-white font-mono text-sm tracking-widest relative overflow-hidden select-none">
          {/* Subtle matrix grid effect */}
          <div className="absolute inset-0 bg-[radial-gradient(#ffffff_0.5px,transparent_0.5px)] [background-size:4px_4px] opacity-15 pointer-events-none" />

          {/* Line 1 */}
          <div className="h-6 flex items-center bg-blue-700/60 px-2 rounded mb-1 font-bold whitespace-pre shadow-inner">
            {comp.line1 ? comp.line1.padEnd(16, ' ').slice(0, 16) : '                '}
          </div>
          {/* Line 2 */}
          <div className="h-6 flex items-center bg-blue-700/60 px-2 rounded font-bold whitespace-pre shadow-inner">
            {comp.line2 ? comp.line2.padEnd(16, ' ').slice(0, 16) : '                '}
          </div>
        </div>

        <div className="w-full text-xs font-mono flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800">
          <span>Backlight: <strong className="text-emerald-400">ON (5V)</strong></span>
          <span>HD44780 Driver</span>
        </div>
      </div>
    );
  };

  const renderOled = (comp: OledComponent) => {
    return (
      <div key={comp.id} className="col-span-1 md:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col justify-between shadow-md">
        <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
          <span className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-300 border border-slate-700">
            I2C 0x3C
          </span>
          <span className="font-semibold text-slate-300">{comp.name}</span>
          <button
            onClick={() => onRemoveComponent(comp.id)}
            className="text-slate-500 hover:text-red-400 transition"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>

        {/* 128x64 SSD1306 Monochrome OLED Screen */}
        <div className="my-2 p-3 rounded-lg bg-black border-4 border-slate-700 shadow-inner text-cyan-300 font-mono text-xs leading-relaxed min-h-[80px]">
          {comp.lines && comp.lines.length > 0 ? (
            comp.lines.map((l, i) => (
              <div key={i} className="truncate">{l}</div>
            ))
          ) : (
            <div className="text-slate-600 italic">-- OLED Display Standby --</div>
          )}
        </div>

        <div className="w-full text-xs font-mono flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800">
          <span>SSD1306 128x64</span>
          <span>I2C Bus 1</span>
        </div>
      </div>
    );
  };

  const renderUltrasonic = (comp: UltrasonicComponent) => {
    return (
      <div key={comp.id} className="col-span-1 md:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col justify-between shadow-md">
        <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
          <div className="flex items-center gap-2">
            <span className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-300 border border-slate-700">
              TRIG: GPIO {comp.trigPin}
            </span>
            <span className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-300 border border-slate-700">
              ECHO: GPIO {comp.echoPin}
            </span>
          </div>
          <span className="font-semibold text-slate-300">{comp.name}</span>
          <button
            onClick={() => onRemoveComponent(comp.id)}
            className="text-slate-500 hover:text-red-400 transition"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>

        {/* Interactive Distance Radar Graphic */}
        <div className="my-2 bg-slate-950 p-3 rounded-lg border border-slate-800">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-300">
              <Radio className="w-4 h-4 text-cyan-400" />
              <span>Simulated Obstacle Distance:</span>
            </div>
            <span className="text-sm font-mono font-bold text-cyan-400">
              {comp.distanceCm.toFixed(1)} cm
            </span>
          </div>

          {/* Interactive Range Slider */}
          <input
            type="range"
            min="2"
            max="200"
            step="0.5"
            value={comp.distanceCm}
            onChange={(e) => onComponentChange(comp.id, { distanceCm: parseFloat(e.target.value) })}
            className="w-full accent-cyan-400 cursor-pointer h-2 bg-slate-800 rounded-lg appearance-none"
          />

          {/* Sonar visualizer track */}
          <div className="mt-3 relative h-8 bg-slate-900 rounded border border-slate-800 flex items-center px-2 overflow-hidden">
            {/* Sensor unit on left */}
            <div className="flex items-center gap-1 shrink-0">
              <div className="w-4 h-4 rounded-full bg-cyan-600 border border-cyan-300 flex items-center justify-center text-[8px] font-bold">T</div>
              <div className="w-4 h-4 rounded-full bg-cyan-600 border border-cyan-300 flex items-center justify-center text-[8px] font-bold">R</div>
            </div>

            {/* Sonar sound waves */}
            <div className="flex-1 mx-2 flex items-center justify-start gap-1 overflow-hidden opacity-40">
              {[...Array(8)].map((_, idx) => (
                <div key={idx} className="w-1 h-5 bg-cyan-400/40 rounded-full animate-pulse" />
              ))}
            </div>

            {/* Obstacle Target Block */}
            <div
              className="absolute top-1 bottom-1 w-5 bg-amber-500 border border-amber-300 rounded flex items-center justify-center shadow-lg transition-all"
              style={{ left: `${Math.min(90, Math.max(15, (comp.distanceCm / 200) * 100))}%` }}
              title={`Obstacle at ${comp.distanceCm}cm`}
            >
              <div className="w-1.5 h-1.5 bg-white rounded-full" />
            </div>
          </div>
        </div>

        <div className="w-full text-xs font-mono flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800">
          <span>Range: 2cm – 400cm</span>
          <span>Echo Speed: 343 m/s</span>
        </div>
      </div>
    );
  };

  const renderDht22 = (comp: Dht22Component) => {
    return (
      <div key={comp.id} className="col-span-1 md:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col justify-between shadow-md">
        <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
          <span className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-300 border border-slate-700">
            One-Wire GPIO {comp.pin}
          </span>
          <span className="font-semibold text-slate-300">{comp.name}</span>
          <button
            onClick={() => onRemoveComponent(comp.id)}
            className="text-slate-500 hover:text-red-400 transition"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>

        {/* Dual Gauges / Sliders for Temperature & Humidity */}
        <div className="my-2 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-950 p-3 rounded-lg border border-slate-800">
          {/* Temperature Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-mono mb-1">
              <span className="flex items-center gap-1 text-orange-400">
                <Thermometer className="w-3.5 h-3.5" /> Temp
              </span>
              <span className="font-bold text-orange-400">{comp.temperatureC.toFixed(1)} °C</span>
            </div>
            <input
              type="range"
              min="0"
              max="60"
              step="0.5"
              value={comp.temperatureC}
              onChange={(e) => onComponentChange(comp.id, { temperatureC: parseFloat(e.target.value) })}
              className="w-full accent-orange-400 cursor-pointer h-2 bg-slate-800 rounded-lg appearance-none"
            />
          </div>

          {/* Humidity Slider */}
          <div>
            <div className="flex items-center justify-between text-xs font-mono mb-1">
              <span className="flex items-center gap-1 text-blue-400">
                <Droplets className="w-3.5 h-3.5" /> Humidity
              </span>
              <span className="font-bold text-blue-400">{comp.humidityPct.toFixed(1)} %</span>
            </div>
            <input
              type="range"
              min="10"
              max="100"
              step="1"
              value={comp.humidityPct}
              onChange={(e) => onComponentChange(comp.id, { humidityPct: parseFloat(e.target.value) })}
              className="w-full accent-blue-400 cursor-pointer h-2 bg-slate-800 rounded-lg appearance-none"
            />
          </div>
        </div>

        <div className="w-full text-xs font-mono flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800">
          <span>Precision: ±0.5°C</span>
          <span>Sampling: 0.5Hz</span>
        </div>
      </div>
    );
  };

  const renderPir = (comp: PirMotionComponent) => {
    const triggerMotion = () => {
      onComponentChange(comp.id, { motionDetected: true });
      setTimeout(() => {
        onComponentChange(comp.id, { motionDetected: false });
      }, 3000);
    };

    return (
      <div key={comp.id} className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col justify-between text-center relative shadow-md">
        <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
          <span className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-300 border border-slate-700">
            GPIO {comp.pin}
          </span>
          <span className="font-semibold text-slate-300">{comp.name}</span>
          <button
            onClick={() => onRemoveComponent(comp.id)}
            className="text-slate-500 hover:text-red-400 transition"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>

        {/* HC-SR501 Fresnel Lens Dome */}
        <div className="my-2 flex flex-col items-center justify-center">
          <div className={`w-16 h-16 rounded-full border-4 flex flex-col items-center justify-center transition-all ${
            comp.motionDetected
              ? 'bg-rose-600/30 border-rose-400 shadow-[0_0_20px_rgba(244,63,94,0.6)] animate-pulse'
              : 'bg-slate-800 border-slate-700'
          }`}>
            <Activity className={`w-6 h-6 ${comp.motionDetected ? 'text-rose-400 animate-bounce' : 'text-slate-500'}`} />
          </div>
          <button
            onClick={triggerMotion}
            className="mt-2 px-2.5 py-1 bg-slate-800 hover:bg-slate-750 text-slate-200 text-[10px] font-semibold rounded border border-slate-700 transition cursor-pointer"
          >
            Trigger Motion Pulse
          </button>
        </div>

        <div className="w-full text-xs font-mono flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800">
          <span>State: <strong className={comp.motionDetected ? 'text-rose-400' : 'text-slate-500'}>
            {comp.motionDetected ? 'MOTION DETECTED' : 'CLEAR'}
          </strong></span>
        </div>
      </div>
    );
  };

  const renderLdr = (comp: LdrLightComponent) => {
    return (
      <div key={comp.id} className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col justify-between text-center relative shadow-md">
        <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
          <span className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-300 border border-slate-700">
            GPIO {comp.pin}
          </span>
          <span className="font-semibold text-slate-300">{comp.name}</span>
          <button
            onClick={() => onRemoveComponent(comp.id)}
            className="text-slate-500 hover:text-red-400 transition"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>

        {/* Ambient Light Sensor Slider */}
        <div className="my-2 bg-slate-950 p-2.5 rounded-lg border border-slate-800">
          <div className="flex items-center justify-between text-xs font-mono mb-1">
            <span className="flex items-center gap-1 text-amber-400">
              {comp.lux > 400 ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              Sunlight
            </span>
            <span className="font-bold text-amber-300">{comp.lux} Lux</span>
          </div>
          <input
            type="range"
            min="0"
            max="1000"
            step="10"
            value={comp.lux}
            onChange={(e) => onComponentChange(comp.id, { lux: parseInt(e.target.value) })}
            className="w-full accent-amber-400 cursor-pointer h-2 bg-slate-800 rounded-lg appearance-none"
          />
        </div>

        <div className="w-full text-xs font-mono flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800">
          <span>Threshold: {comp.threshold} Lux</span>
          <span>{comp.lux > comp.threshold ? 'BRIGHT' : 'DARK'}</span>
        </div>
      </div>
    );
  };

  const renderServo = (comp: ServoComponent) => {
    return (
      <div key={comp.id} className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col justify-between text-center relative shadow-md">
        <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
          <span className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-300 border border-slate-700">
            PWM GPIO {comp.pin}
          </span>
          <span className="font-semibold text-slate-300">{comp.name}</span>
          <button
            onClick={() => onRemoveComponent(comp.id)}
            className="text-slate-500 hover:text-red-400 transition"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>

        {/* SG90 Servo Chassis & Animated Rotating Horn */}
        <div className="my-3 flex flex-col items-center justify-center">
          <div className="relative w-20 h-16 bg-blue-600 border-2 border-blue-400 rounded-lg shadow-md flex items-center justify-center">
            {/* Gear hub */}
            <div className="w-8 h-8 rounded-full bg-slate-900 border-2 border-slate-300 relative flex items-center justify-center shadow-inner">
              {/* Rotating Horn Arm */}
              <div
                className="absolute w-12 h-2.5 bg-white border border-slate-400 rounded-full origin-left left-4 transition-transform duration-200 shadow-md"
                style={{ transform: `rotate(${comp.angle - 90}deg)` }}
              >
                <div className="w-1.5 h-1.5 bg-blue-600 rounded-full ml-auto mr-1" />
              </div>
            </div>
            <span className="absolute bottom-1 text-[8px] font-mono font-bold text-blue-100">SG90 9g</span>
          </div>
          <span className="text-xs font-mono font-bold text-amber-400 mt-2">
            Angle: {comp.angle}° (0° - 180°)
          </span>
        </div>

        <div className="w-full text-xs font-mono flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800">
          <span>Pulse: {(1.0 + (comp.angle / 180) * 1.0).toFixed(2)}ms</span>
          <span>50Hz PWM</span>
        </div>
      </div>
    );
  };

  const renderDcFan = (comp: DcFanComponent) => {
    return (
      <div key={comp.id} className="bg-slate-900 border border-slate-800 rounded-xl p-3 flex flex-col justify-between text-center relative shadow-md">
        <div className="w-full flex items-center justify-between text-[11px] font-mono text-slate-400 mb-2">
          <span className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-300 border border-slate-700">
            PWM GPIO {comp.pin}
          </span>
          <span className="font-semibold text-slate-300">{comp.name}</span>
          <button
            onClick={() => onRemoveComponent(comp.id)}
            className="text-slate-500 hover:text-red-400 transition"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>

        {/* Spinning Brushless Fan Blade */}
        <div className="my-2 flex flex-col items-center justify-center">
          <div className="w-20 h-20 rounded-xl bg-slate-950 border-2 border-slate-700 p-1 flex items-center justify-center relative overflow-hidden shadow-inner">
            <Fan
              className={`w-14 h-14 text-emerald-400 transition-all ${
                comp.isRunning ? 'animate-spin' : 'opacity-40 text-slate-600'
              }`}
              style={{
                animationDuration: comp.speed > 0 ? `${Math.max(0.1, (100 - comp.speed) / 50)}s` : '0s',
              }}
            />
          </div>
          <span className="text-xs font-mono font-bold text-emerald-400 mt-2">
            RPM / Duty: {comp.speed}%
          </span>
        </div>

        <div className="w-full text-xs font-mono flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800">
          <span>Brushless DC</span>
          <span>{comp.isRunning ? 'RUNNING' : 'STOPPED'}</span>
        </div>
      </div>
    );
  };

  return (
    <div id="virtual-workbench-rack" className="space-y-2.5">
      {/* Workbench Section Header */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_6px_#10b981]" />
          <h3 className="text-xs font-bold text-slate-200 tracking-wider font-mono uppercase">
            Virtual Hardware Breadboard & Sensors ({components.length} Active Modules)
          </h3>
        </div>
        <span className="text-[10px] text-slate-400 font-mono">
          Interactive Live Telemetry
        </span>
      </div>

      {/* Grid of Modular Hardware Components */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {components.map((comp) => {
          switch (comp.type) {
            case 'LED':
              return renderLed(comp as LedComponent);
            case 'BUTTON':
              return renderButton(comp as ButtonComponent);
            case 'TOGGLE_SWITCH':
              return renderToggleSwitch(comp as ToggleSwitchComponent);
            case 'RELAY':
              return renderRelay(comp as RelayComponent);
            case 'BUZZER':
              return renderBuzzer(comp as BuzzerComponent);
            case 'LCD_16X2':
              return renderLcd16x2(comp as Lcd16x2Component);
            case 'OLED_SSD1306':
              return renderOled(comp as OledComponent);
            case 'ULTRASONIC_HC_SR04':
              return renderUltrasonic(comp as UltrasonicComponent);
            case 'DHT22_TEMP_HUMID':
              return renderDht22(comp as Dht22Component);
            case 'PIR_MOTION':
              return renderPir(comp as PirMotionComponent);
            case 'LDR_LIGHT':
              return renderLdr(comp as LdrLightComponent);
            case 'SERVO':
              return renderServo(comp as ServoComponent);
            case 'DC_FAN':
              return renderDcFan(comp as DcFanComponent);
            default:
              return null;
          }
        })}
      </div>
    </div>
  );
};
