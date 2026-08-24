import React from 'react';
import { PinState, HardwareComponent } from '../types';
import { X, Grid, Cpu, Zap, Activity } from 'lucide-react';

interface PinoutMatrixModalProps {
  isOpen: boolean;
  onClose: () => void;
  pins: PinState[];
  components: HardwareComponent[];
}

export const PinoutMatrixModal: React.FC<PinoutMatrixModalProps> = ({
  isOpen,
  onClose,
  pins,
  components,
}) => {
  if (!isOpen) return null;

  const getConnectedInfo = (bcmPin: number | null): string => {
    if (bcmPin === null) return '-';
    const matches: string[] = [];
    for (const c of components) {
      if ('pin' in c && c.pin === bcmPin) matches.push(c.name);
      if ('trigPin' in c && c.trigPin === bcmPin) matches.push(`${c.name} (TRIG)`);
      if ('echoPin' in c && c.echoPin === bcmPin) matches.push(`${c.name} (ECHO)`);
      if ('sdaPin' in c && c.sdaPin === bcmPin) matches.push(`${c.name} (SDA)`);
      if ('sclPin' in c && c.sclPin === bcmPin) matches.push(`${c.name} (SCL)`);
      if ('rPin' in c && c.rPin === bcmPin) matches.push(`${c.name} (R)`);
      if ('gPin' in c && c.gPin === bcmPin) matches.push(`${c.name} (G)`);
      if ('bPin' in c && c.bPin === bcmPin) matches.push(`${c.name} (B)`);
    }
    return matches.length > 0 ? matches.join(', ') : 'Unconnected';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-xs select-none">
      <div className="bg-[#1A1D23] border border-slate-700 rounded-xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-200">
        {/* Modal Header */}
        <div className="px-4 py-3 bg-[#252526] border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-emerald-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Grid className="w-3.5 h-3.5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100 font-mono">
                RASPBERRY PI 5 – 40-PIN EXPANSION MATRIX
              </h2>
              <p className="text-[11px] text-slate-400">
                Live logic voltages, pull-up/pull-down states, and connected hardware modules
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition cursor-pointer border border-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body: Pin Table */}
        <div className="flex-1 overflow-y-auto p-3">
          <div className="bg-[#111317] rounded-lg border border-slate-700 overflow-hidden text-xs font-mono">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#252526] text-slate-400 border-b border-slate-700 text-[10px] uppercase font-bold tracking-wider">
                  <th className="p-2 text-center w-12">Pin #</th>
                  <th className="p-2">Name & Function</th>
                  <th className="p-2">Type</th>
                  <th className="p-2">Mode</th>
                  <th className="p-2 text-center">Logic Level</th>
                  <th className="p-2 text-center">PWM</th>
                  <th className="p-2">Wired Hardware Component</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-[11px]">
                {pins.map((pin) => {
                  const connected = getConnectedInfo(pin.bcmPin);
                  const isWired = connected !== 'Unconnected' && connected !== '-';

                  return (
                    <tr
                      key={pin.physicalPin}
                      className={`hover:bg-slate-800/50 transition ${
                        isWired ? 'bg-purple-950/30' : ''
                      }`}
                    >
                      <td className="p-1.5 text-center font-bold text-slate-300">
                        {pin.physicalPin}
                      </td>
                      <td className="p-1.5 font-semibold text-slate-200">
                        {pin.name}
                      </td>
                      <td className="p-1.5">
                        <span
                          className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                            pin.type === 'POWER_3V3'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                              : pin.type === 'POWER_5V'
                              ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                              : pin.type === 'GROUND'
                              ? 'bg-slate-800 text-slate-400 border border-slate-700'
                              : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          }`}
                        >
                          {pin.type}
                        </span>
                      </td>
                      <td className="p-1.5 text-slate-400">
                        {pin.bcmPin !== null ? pin.mode : 'N/A'}
                      </td>
                      <td className="p-1.5 text-center">
                        {pin.type === 'GROUND' ? (
                          <span className="text-slate-500">0V</span>
                        ) : pin.type === 'POWER_3V3' ? (
                          <span className="text-amber-400 font-bold">3.3V</span>
                        ) : pin.type === 'POWER_5V' ? (
                          <span className="text-red-400 font-bold">5.0V</span>
                        ) : (
                          <span
                            className={`font-bold ${
                              pin.value === 1 ? 'text-emerald-400' : 'text-slate-500'
                            }`}
                          >
                            {pin.value === 1 ? 'HIGH (3.3V)' : 'LOW (0V)'}
                          </span>
                        )}
                      </td>
                      <td className="p-1.5 text-center text-purple-400">
                        {pin.pwmDuty > 0 ? `${pin.pwmDuty}%` : '-'}
                      </td>
                      <td className="p-1.5">
                        {isWired ? (
                          <span className="px-1.5 py-0.2 rounded bg-purple-900/60 text-purple-200 border border-purple-700 font-mono text-[10px]">
                            {connected}
                          </span>
                        ) : (
                          <span className="text-slate-600">{connected}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-4 py-2.5 bg-[#252526] border-t border-slate-700 flex items-center justify-between text-xs font-mono text-slate-400">
          <span>Total: 40 Pins (28 BCM GPIOs)</span>
          <button
            onClick={onClose}
            className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded border border-slate-600 transition cursor-pointer text-xs font-sans font-semibold"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
