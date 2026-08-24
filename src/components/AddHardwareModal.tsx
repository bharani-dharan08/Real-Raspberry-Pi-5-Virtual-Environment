import React, { useState } from 'react';
import { HardwareComponent, HardwareComponentType } from '../types';
import { X, PlusCircle, Cpu, Sliders } from 'lucide-react';

interface AddHardwareModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddComponent: (comp: HardwareComponent) => void;
}

export const AddHardwareModal: React.FC<AddHardwareModalProps> = ({
  isOpen,
  onClose,
  onAddComponent,
}) => {
  const [type, setType] = useState<HardwareComponentType>('LED');
  const [name, setName] = useState<string>('Custom Red LED');
  const [pin, setPin] = useState<number>(17);
  const [color, setColor] = useState<'red' | 'green' | 'blue' | 'yellow' | 'white' | 'orange' | 'purple'>('red');

  if (!isOpen) return null;

  const handleTypeChange = (newType: HardwareComponentType) => {
    setType(newType);
    if (newType === 'LED') {
      setName('Custom LED');
      setPin(17);
    } else if (newType === 'BUTTON') {
      setName('Push Button');
      setPin(23);
    } else if (newType === 'TOGGLE_SWITCH') {
      setName('Toggle Switch');
      setPin(24);
    } else if (newType === 'RELAY') {
      setName('220V AC Relay');
      setPin(26);
    } else if (newType === 'BUZZER') {
      setName('Piezo Buzzer');
      setPin(18);
    } else if (newType === 'SERVO') {
      setName('SG90 Micro Servo');
      setPin(12);
    } else if (newType === 'DC_FAN') {
      setName('PWM Cooling Fan');
      setPin(18);
    } else if (newType === 'ULTRASONIC_HC_SR04') {
      setName('HC-SR04 Distance');
      setPin(24);
    } else if (newType === 'DHT22_TEMP_HUMID') {
      setName('DHT22 Sensor');
      setPin(4);
    } else if (newType === 'PIR_MOTION') {
      setName('HC-SR501 PIR');
      setPin(23);
    } else if (newType === 'LDR_LIGHT') {
      setName('LDR Photoresistor');
      setPin(18);
    }
  };

  const handleAdd = () => {
    const id = `custom-${type.toLowerCase()}-${Date.now()}`;
    let newComp: HardwareComponent;

    switch (type) {
      case 'LED':
        newComp = { id, type: 'LED', name, enabled: true, pin, color, isLit: false, brightness: 0 };
        break;
      case 'BUTTON':
        newComp = { id, type: 'BUTTON', name, enabled: true, pin, isPressed: false, isMomentary: true, activeLow: true };
        break;
      case 'TOGGLE_SWITCH':
        newComp = { id, type: 'TOGGLE_SWITCH', name, enabled: true, pin, isOn: false };
        break;
      case 'RELAY':
        newComp = { id, type: 'RELAY', name, enabled: true, pin, isClosed: false, connectedLoad: '100W Work Lamp' };
        break;
      case 'BUZZER':
        newComp = { id, type: 'BUZZER', name, enabled: true, pin, isBeeping: false, frequency: 1000, isPwm: true };
        break;
      case 'SERVO':
        newComp = { id, type: 'SERVO', name, enabled: true, pin, angle: 90 };
        break;
      case 'DC_FAN':
        newComp = { id, type: 'DC_FAN', name, enabled: true, pin, speed: 0, direction: 'CW', isRunning: false };
        break;
      case 'ULTRASONIC_HC_SR04':
        newComp = { id, type: 'ULTRASONIC_HC_SR04', name, enabled: true, trigPin: pin, echoPin: 25, distanceCm: 45 };
        break;
      case 'DHT22_TEMP_HUMID':
        newComp = { id, type: 'DHT22_TEMP_HUMID', name, enabled: true, pin, temperatureC: 24.5, humidityPct: 55 };
        break;
      case 'PIR_MOTION':
        newComp = { id, type: 'PIR_MOTION', name, enabled: true, pin, motionDetected: false, holdTimeSeconds: 3 };
        break;
      case 'LDR_LIGHT':
        newComp = { id, type: 'LDR_LIGHT', name, enabled: true, pin, lux: 350, threshold: 300 };
        break;
      default:
        newComp = { id, type: 'LED', name, enabled: true, pin: 17, color: 'red', isLit: false, brightness: 0 };
    }

    onAddComponent(newComp);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs select-none">
      <div className="bg-[#1A1D23] border border-slate-700 rounded-xl max-w-md w-full shadow-2xl overflow-hidden text-slate-200">
        <div className="px-4 py-3 bg-[#252526] border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-4 h-4 text-emerald-400" />
            <h2 className="text-xs font-bold text-slate-100 font-mono uppercase tracking-wider">
              ATTACH HARDWARE MODULE
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition cursor-pointer border border-slate-700"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-4 space-y-3 text-xs">
          {/* Module Type Selector */}
          <div>
            <label className="block text-slate-400 font-mono text-[11px] mb-1">COMPONENT TYPE</label>
            <select
              value={type}
              onChange={(e) => handleTypeChange(e.target.value as HardwareComponentType)}
              className="w-full bg-[#111317] border border-slate-700 rounded p-2 text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-sans"
            >
              <option value="LED">5mm Multi-Color LED</option>
              <option value="BUTTON">Tactile Push Button</option>
              <option value="TOGGLE_SWITCH">Toggle / Rocker Switch</option>
              <option value="RELAY">Songle 220V Power Relay</option>
              <option value="BUZZER">Piezo Buzzer (Active / PWM)</option>
              <option value="SERVO">SG90 9g Micro Servo</option>
              <option value="DC_FAN">12V Brushless DC Fan (PWM)</option>
              <option value="ULTRASONIC_HC_SR04">HC-SR04 Ultrasonic Distance</option>
              <option value="DHT22_TEMP_HUMID">DHT22 Temperature & Humidity</option>
              <option value="PIR_MOTION">HC-SR501 PIR Motion Sensor</option>
              <option value="LDR_LIGHT">LDR Ambient Photoresistor</option>
            </select>
          </div>

          {/* Module Name */}
          <div>
            <label className="block text-slate-400 font-mono text-[11px] mb-1">DISPLAY LABEL</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-[#111317] border border-slate-700 rounded p-2 text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono text-xs"
            />
          </div>

          {/* BCM Pin Assignment */}
          <div>
            <label className="block text-slate-400 font-mono text-[11px] mb-1">BCM GPIO PIN NUMBER</label>
            <input
              type="number"
              min="2"
              max="27"
              value={pin}
              onChange={(e) => setPin(parseInt(e.target.value) || 2)}
              className="w-full bg-[#111317] border border-slate-700 rounded p-2 text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-mono text-xs"
            />
          </div>

          {/* LED Color if applicable */}
          {type === 'LED' && (
            <div>
              <label className="block text-slate-400 font-mono text-[11px] mb-1">LED COLOR</label>
              <select
                value={color}
                onChange={(e) => setColor(e.target.value as any)}
                className="w-full bg-[#111317] border border-slate-700 rounded p-2 text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500 font-sans"
              >
                <option value="red">Red</option>
                <option value="green">Green</option>
                <option value="blue">Blue</option>
                <option value="yellow">Yellow</option>
                <option value="orange">Orange</option>
                <option value="white">White</option>
                <option value="purple">Purple</option>
              </select>
            </div>
          )}
        </div>

        <div className="px-4 py-2.5 bg-[#252526] border-t border-slate-700 flex items-center justify-end gap-2 text-xs">
          <button
            onClick={onClose}
            className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-600 transition cursor-pointer"
          >
            Cancel
          </button>
          <button
            onClick={handleAdd}
            className="px-3.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded shadow-[0_0_12px_rgba(16,185,129,0.3)] transition cursor-pointer"
          >
            Add Module
          </button>
        </div>
      </div>
    </div>
  );
};
