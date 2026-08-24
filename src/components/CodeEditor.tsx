import React, { useRef, useState } from 'react';
import {
  Code2,
  Copy,
  Check,
  Download,
  RotateCcw,
  Sparkles,
  Play,
  FileCode,
  Sliders,
  HelpCircle
} from 'lucide-react';

interface CodeEditorProps {
  code: string;
  onChange: (newCode: string) => void;
  onResetToDefault: () => void;
  isRunning: boolean;
  onRun: () => void;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  code,
  onChange,
  onResetToDefault,
  isRunning,
  onRun,
}) => {
  const [copied, setCopied] = useState(false);
  const [showSnippets, setShowSnippets] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const lines = code.split('\n');

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'main.py';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const insertSnippet = (snippet: string) => {
    if (!textareaRef.current) return;
    const start = textareaRef.current.selectionStart;
    const end = textareaRef.current.selectionEnd;
    const newCode = code.substring(0, start) + '\n' + snippet + '\n' + code.substring(end);
    onChange(newCode);
    setShowSnippets(false);
  };

  return (
    <div id="code-editor-container" className="flex flex-col h-full bg-[#1E1E1E] border border-slate-700 rounded-lg overflow-hidden shadow-lg font-mono">
      {/* Editor Header Toolbar */}
      <div className="flex items-center justify-between px-3 h-8 bg-[#252526] border-b border-slate-700 select-none text-[11px]">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2 py-0.5 bg-[#1E1E1E] rounded border border-slate-700 text-slate-300">
            <FileCode className="w-3.5 h-3.5 text-red-400" />
            <span className="font-semibold text-slate-200">main.py</span>
            <span className="text-[10px] text-slate-400 px-1 py-0.2 bg-slate-800 rounded">Python 3</span>
          </div>

          {/* Quick Snippets Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowSnippets(!showSnippets)}
              className="flex items-center gap-1 px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-semibold uppercase tracking-wider rounded border border-slate-600 transition cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>+ Snippet</span>
            </button>

            {showSnippets && (
              <div className="absolute left-0 top-full mt-1 w-64 bg-[#252526] border border-slate-600 rounded-md shadow-2xl py-1 z-30 text-xs">
                <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-700">
                  Insert Hardware Template
                </div>
                <button
                  onClick={() => insertSnippet(`GPIO.setup(17, GPIO.OUT)\nGPIO.output(17, GPIO.HIGH)`)}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-800 text-slate-200 cursor-pointer font-mono text-[11px]"
                >
                  LED Output Toggle (GPIO 17)
                </button>
                <button
                  onClick={() => insertSnippet(`pwm = GPIO.PWM(18, 100)\npwm.start(50)  # 50% Duty Cycle`)}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-800 text-slate-200 cursor-pointer font-mono text-[11px]"
                >
                  Hardware PWM Generator (GPIO 18)
                </button>
                <button
                  onClick={() => insertSnippet(`GPIO.setup(23, GPIO.IN, pull_up_down=GPIO.PUD_UP)\nbtn_val = GPIO.input(23)`)}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-800 text-slate-200 cursor-pointer font-mono text-[11px]"
                >
                  Pull-Up Button Reader (GPIO 23)
                </button>
                <button
                  onClick={() => insertSnippet(`humidity, temp = 65.0, 24.8\nprint(f"Temp: {temp}C, Hum: {humidity}%")`)}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-800 text-slate-200 cursor-pointer font-mono text-[11px]"
                >
                  DHT22 Sensor Reader
                </button>
                <button
                  onClick={() => insertSnippet(`servo_pwm = GPIO.PWM(12, 50)\nservo_pwm.start(7.5) # 90 deg`)}
                  className="w-full text-left px-3 py-1.5 hover:bg-slate-800 text-slate-200 cursor-pointer font-mono text-[11px]"
                >
                  SG90 Servo Controller (GPIO 12)
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1">
          <button
            onClick={onResetToDefault}
            title="Reset code to original preset template"
            className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleCopy}
            title="Copy Python script"
            className="flex items-center gap-1 px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] rounded border border-slate-600 transition cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
          <button
            onClick={handleDownload}
            title="Download main.py"
            className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Editor Body with Line Numbers */}
      <div className="relative flex-1 flex overflow-hidden font-mono text-xs bg-[#1E1E1E]">
        {/* Line Numbers Column */}
        <div className="w-9 py-3 bg-[#1E1E1E] border-r border-slate-700/80 text-slate-500 text-right pr-2.5 select-none font-mono text-[11px] leading-relaxed shrink-0">
          {lines.map((_, i) => (
            <div key={i} className="h-5 flex items-center justify-end">
              {i + 1}
            </div>
          ))}
        </div>

        {/* Textarea Input */}
        <textarea
          id="python-code-editor"
          ref={textareaRef}
          value={code}
          onChange={(e) => onChange(e.target.value)}
          spellCheck={false}
          className="flex-1 p-3 bg-transparent text-slate-200 placeholder-slate-500 outline-none resize-none overflow-auto font-mono text-[12px] leading-relaxed selection:bg-red-500/30 selection:text-white caret-red-400 whitespace-pre"
          placeholder="# Paste or write your Python IoT code here..."
        />
      </div>

      {/* Footer Info Bar */}
      <div className="px-3 py-1 bg-[#252526] border-t border-slate-700 flex items-center justify-between text-[10px] font-mono text-slate-400 select-none">
        <div className="flex items-center gap-3">
          <span>{lines.length} lines</span>
          <span>•</span>
          <span>{code.length} chars</span>
          <span>•</span>
          <span className="text-emerald-400 font-semibold">RPi.GPIO & gpiozero</span>
        </div>
        <div className="flex items-center gap-2 text-slate-400">
          <span>UTF-8</span>
          <span>Python 3.11</span>
        </div>
      </div>
    </div>
  );
};
