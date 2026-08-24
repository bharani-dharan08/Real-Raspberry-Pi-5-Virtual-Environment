import { HardwareComponent, PinState, LogMessage, SimulatorState } from '../types';
import { audioEngine } from './audioEngine';

export interface ExecutionContext {
  state: SimulatorState;
  speedMultiplier: number; // 0.5, 1, 2, 5
  stopRequested: boolean;
  paused: boolean;
}

export class SimulatorEngine {
  private ctx: ExecutionContext = {
    state: 'IDLE',
    speedMultiplier: 1,
    stopRequested: false,
    paused: false,
  };

  private pwms: Map<number, { freq: number; duty: number; active: boolean }> = new Map();
  private variables: Map<string, unknown> = new Map();
  private userFunctions: Map<string, { params: string[]; bodyLines: string[] }> = new Map();

  private onLog: (log: LogMessage) => void = () => {};
  private onPinUpdate: (pin: number, updates: Partial<PinState>) => void = () => {};
  private onComponentUpdate: (id: string, updates: Partial<HardwareComponent>) => void = () => {};
  private onStateChange: (state: SimulatorState) => void = () => {};

  constructor(callbacks: {
    onLog: (log: LogMessage) => void;
    onPinUpdate: (pin: number, updates: Partial<PinState>) => void;
    onComponentUpdate: (id: string, updates: Partial<HardwareComponent>) => void;
    onStateChange: (state: SimulatorState) => void;
  }) {
    this.onLog = callbacks.onLog;
    this.onPinUpdate = callbacks.onPinUpdate;
    this.onComponentUpdate = callbacks.onComponentUpdate;
    this.onStateChange = callbacks.onStateChange;
  }

  public setSpeed(multiplier: number) {
    this.ctx.speedMultiplier = multiplier;
  }

  public pause() {
    this.ctx.paused = true;
    this.ctx.state = 'PAUSED';
    this.onStateChange('PAUSED');
    this.log('system', 'Execution paused by user.');
  }

  public resume() {
    this.ctx.paused = false;
    this.ctx.state = 'RUNNING';
    this.onStateChange('RUNNING');
    this.log('system', 'Execution resumed.');
  }

  public stop() {
    this.ctx.stopRequested = true;
    this.ctx.state = 'STOPPED';
    audioEngine.stopBuzzer();
    this.onStateChange('STOPPED');
    this.log('system', 'Simulation stopped (SIGINT / KeyboardInterrupt).');
  }

  public getState(): SimulatorState {
    return this.ctx.state;
  }

  private log(type: LogMessage['type'], text: string, line?: number) {
    const time = new Date().toLocaleTimeString('en-US', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      fractionalSecondDigits: 3,
    });
    this.onLog({
      id: Math.random().toString(36).substring(2, 9),
      timestamp: time,
      type,
      text,
      line,
    });
  }

  private async sleep(seconds: number) {
    const ms = Math.max(5, (seconds * 1000) / this.ctx.speedMultiplier);
    const start = Date.now();
    while (Date.now() - start < ms) {
      if (this.ctx.stopRequested) return;
      while (this.ctx.paused && !this.ctx.stopRequested) {
        await new Promise((r) => setTimeout(r, 50));
      }
      await new Promise((r) => setTimeout(r, Math.min(20, ms)));
    }
  }

  public async runCode(
    code: string,
    currentPins: PinState[],
    currentComponents: HardwareComponent[]
  ) {
    this.ctx.stopRequested = false;
    this.ctx.paused = false;
    this.ctx.state = 'RUNNING';
    this.onStateChange('RUNNING');
    this.pwms.clear();
    this.variables.clear();
    this.userFunctions.clear();

    this.log('system', 'Initializing Python 3.11 interpreter on Raspberry Pi 5...');
    this.log('system', '$ python3 main.py');

    try {
      await this.executeScript(code, currentPins, currentComponents);
      if (!this.ctx.stopRequested) {
        this.log('system', 'Script execution completed with exit code 0.');
        this.ctx.state = 'IDLE';
        this.onStateChange('IDLE');
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      this.log('stderr', `Traceback (most recent call last):\n  ${errorMsg}`);
      this.ctx.state = 'ERROR';
      this.onStateChange('ERROR');
    } finally {
      audioEngine.stopBuzzer();
    }
  }

  private async executeScript(
    code: string,
    pins: PinState[],
    components: HardwareComponent[]
  ) {
    const rawLines = code.split('\n');
    // Preprocess: group lines or blocks
    const lines = rawLines.map((l) => l.trimEnd());

    let i = 0;
    let loopIterationCount = 0;
    const MAX_SAFE_STEPS = 50000;

    // Pin mode tracker
    const pinModes: Map<number, 'IN' | 'OUT'> = new Map();
    const pinValues: Map<number, 0 | 1> = new Map();

    // Helper to get latest component by pin or type
    const getComponentByPin = (pin: number) => {
      return components.find((c) => {
        if ('pin' in c && c.pin === pin) return true;
        if ('trigPin' in c && c.trigPin === pin) return true;
        if ('echoPin' in c && c.echoPin === pin) return true;
        if ('sdaPin' in c && (c.sdaPin === pin || c.sclPin === pin)) return true;
        if ('rPin' in c && (c.rPin === pin || c.gPin === pin || c.bPin === pin)) return true;
        return false;
      });
    };

    // Evaluate expressions and variable substitution
    const evalExpr = (expr: string): unknown => {
      const trimmed = expr.trim();

      if (trimmed === 'True' || trimmed === 'GPIO.HIGH' || trimmed === '1') return 1;
      if (trimmed === 'False' || trimmed === 'GPIO.LOW' || trimmed === '0') return 0;
      if (trimmed === 'None') return null;
      if (!isNaN(Number(trimmed))) return Number(trimmed);

      // String literal
      if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
        return trimmed.slice(1, -1);
      }

      // Check in variables
      if (this.variables.has(trimmed)) {
        return this.variables.get(trimmed);
      }

      // Simple Python f-string
      if (trimmed.startsWith('f"') || trimmed.startsWith("f'")) {
        const content = trimmed.slice(2, -1);
        return content.replace(/\{([^}]+)\}/g, (_, varName) => {
          const val = evalExpr(varName.trim());
          if (typeof val === 'number') {
            if (varName.includes(':.1f')) return val.toFixed(1);
            if (varName.includes(':.2f')) return val.toFixed(2);
            if (varName.includes(':.0f')) return Math.round(val).toString();
          }
          return String(val ?? '');
        });
      }

      // Sensor simulated calls
      if (trimmed.includes('Adafruit_DHT.read_retry') || trimmed.includes('dht.read()') || trimmed.includes('sensor.read()')) {
        const dhtComp = components.find((c) => c.type === 'DHT22_TEMP_HUMID') as HardwareComponent | undefined;
        if (dhtComp && dhtComp.type === 'DHT22_TEMP_HUMID') {
          return [dhtComp.humidityPct, dhtComp.temperatureC];
        }
        return [55.0, 24.5];
      }

      // Button is_pressed or input read
      if (trimmed.includes('.is_pressed') || trimmed.includes('button.is_pressed')) {
        const btn = components.find((c) => c.type === 'BUTTON') as HardwareComponent | undefined;
        if (btn && btn.type === 'BUTTON') {
          return btn.isPressed;
        }
        return false;
      }

      // DistanceSensor reading (returns meters)
      if (trimmed.includes('.distance') || trimmed.includes('distance_sensor.distance')) {
        const sonic = components.find((c) => c.type === 'ULTRASONIC_HC_SR04') as HardwareComponent | undefined;
        if (sonic && sonic.type === 'ULTRASONIC_HC_SR04') {
          return sonic.distanceCm / 100;
        }
        return 0.25;
      }

      // Light sensor value (0.0 to 1.0)
      if (trimmed.includes('.light_detected') || trimmed.includes('ldr.value')) {
        const ldr = components.find((c) => c.type === 'LDR_LIGHT') as HardwareComponent | undefined;
        if (ldr && ldr.type === 'LDR_LIGHT') {
          return ldr.lux / 1000;
        }
        return 0.5;
      }

      // Motion sensor value
      if (trimmed.includes('pir.motion_detected') || trimmed.includes('pir.is_active')) {
        const pir = components.find((c) => c.type === 'PIR_MOTION') as HardwareComponent | undefined;
        if (pir && pir.type === 'PIR_MOTION') {
          return pir.motionDetected;
        }
        return false;
      }

      // Simple arithmetic / comparisons
      try {
        // Substitute known variables
        let sanitized = trimmed;
        for (const [k, v] of this.variables.entries()) {
          if (typeof v === 'number' || typeof v === 'boolean') {
            const regex = new RegExp(`\\b${k}\\b`, 'g');
            sanitized = sanitized.replace(regex, String(v));
          }
        }
        sanitized = sanitized.replace(/and/g, '&&').replace(/or/g, '||').replace(/not/g, '!');
        sanitized = sanitized.replace(/True/g, 'true').replace(/False/g, 'false');
        // eslint-disable-next-line no-eval
        return Function(`"use strict"; return (${sanitized})`)();
      } catch {
        return trimmed;
      }
    };

    while (i < lines.length && !this.ctx.stopRequested) {
      while (this.ctx.paused && !this.ctx.stopRequested) {
        await new Promise((r) => setTimeout(r, 50));
      }
      if (this.ctx.stopRequested) break;

      const rawLine = lines[i];
      const trimmedLine = rawLine.trim();
      const lineNum = i + 1;

      // Skip comments or blanks
      if (!trimmedLine || trimmedLine.startsWith('#')) {
        i++;
        continue;
      }

      loopIterationCount++;
      if (loopIterationCount > MAX_SAFE_STEPS) {
        this.log('stderr', `Execution limit exceeded (${MAX_SAFE_STEPS} steps). Simulation halted.`);
        break;
      }

      // Check imports
      if (
        trimmedLine.startsWith('import ') ||
        trimmedLine.startsWith('from ')
      ) {
        // Mock supported libraries
        i++;
        continue;
      }

      // Print statement: print(...)
      if (trimmedLine.startsWith('print(') && trimmedLine.endsWith(')')) {
        const argString = trimmedLine.slice(6, -1);
        const parsed = evalExpr(argString);
        let outputText = '';
        if (Array.isArray(parsed)) {
          outputText = parsed.map((p) => String(p)).join(' ');
        } else if (typeof parsed === 'object' && parsed !== null) {
          outputText = JSON.stringify(parsed);
        } else {
          outputText = String(parsed);
        }
        this.log('stdout', outputText, lineNum);
        i++;
        continue;
      }

      // time.sleep(x) or sleep(x)
      const sleepMatch = trimmedLine.match(/^(?:time\.)?sleep\(([^)]+)\)/);
      if (sleepMatch) {
        const sec = Number(evalExpr(sleepMatch[1])) || 0.1;
        await this.sleep(sec);
        i++;
        continue;
      }

      // GPIO.setmode(...)
      if (trimmedLine.startsWith('GPIO.setmode(') || trimmedLine.startsWith('GPIO.setwarnings(')) {
        this.log('gpio', `[GPIO Engine] Initialized mode BCM 40-Pin Header.`, lineNum);
        i++;
        continue;
      }

      // GPIO.setup(pin, GPIO.OUT / GPIO.IN, pull_up_down=...)
      const setupMatch = trimmedLine.match(/^GPIO\.setup\(([^,]+),\s*(GPIO\.[A-Z]+)(?:,\s*pull_up_down=(GPIO\.[A-Z_]+))?(?:,\s*initial=(.+))?\)/);
      if (setupMatch) {
        const pin = Number(evalExpr(setupMatch[1]));
        const modeStr = setupMatch[2];
        const pudStr = setupMatch[3];
        const mode: 'IN' | 'OUT' = modeStr.includes('OUT') ? 'OUT' : 'IN';
        pinModes.set(pin, mode);

        const pud = pudStr && pudStr.includes('UP') ? 'UP' : pudStr && pudStr.includes('DOWN') ? 'DOWN' : 'NONE';
        this.onPinUpdate(pin, { mode, pullUpDown: pud });
        this.log('gpio', `GPIO.setup(${pin}, ${modeStr}${pudStr ? ', ' + pudStr : ''})`, lineNum);
        i++;
        continue;
      }

      // GPIO.output(pin, value)
      const outputMatch = trimmedLine.match(/^GPIO\.output\(([^,]+),\s*([^)]+)\)/);
      if (outputMatch) {
        const pinRaw = evalExpr(outputMatch[1]);
        const valRaw = evalExpr(outputMatch[2]);
        const val: 0 | 1 = (valRaw === 1 || valRaw === true || valRaw === 'GPIO.HIGH' || valRaw === 'True' || Number(valRaw) > 0) ? 1 : 0;

        const targetPins = Array.isArray(pinRaw) ? pinRaw.map(Number) : [Number(pinRaw)];

        for (const pin of targetPins) {
          pinValues.set(pin, val);
          this.onPinUpdate(pin, { value: val });

          // Update corresponding components
          const comp = getComponentByPin(pin);
          if (comp) {
            if (comp.type === 'LED') {
              this.onComponentUpdate(comp.id, { isLit: val === 1, brightness: val === 1 ? 100 : 0 });
            } else if (comp.type === 'RELAY') {
              this.onComponentUpdate(comp.id, { isClosed: val === 1 });
              audioEngine.playRelayClick(val === 1);
            } else if (comp.type === 'BUZZER') {
              this.onComponentUpdate(comp.id, { isBeeping: val === 1 });
              if (val === 1) {
                audioEngine.startBuzzer(comp.frequency || 1000);
              } else {
                audioEngine.stopBuzzer();
              }
            } else if (comp.type === 'DC_FAN') {
              this.onComponentUpdate(comp.id, { isRunning: val === 1, speed: val === 1 ? 100 : 0 });
            }
          }
        }
        i++;
        continue;
      }

      // GPIO.input(pin)
      const inputAssignMatch = trimmedLine.match(/^([a-zA-Z_]\w*)\s*=\s*GPIO\.input\(([^)]+)\)/);
      if (inputAssignMatch) {
        const varName = inputAssignMatch[1];
        const pin = Number(evalExpr(inputAssignMatch[2]));
        const comp = getComponentByPin(pin);

        let pinVal: 0 | 1 = 0;
        if (comp) {
          if (comp.type === 'BUTTON') {
            // If activeLow (pull-up), not pressed = 1, pressed = 0
            pinVal = comp.activeLow ? (comp.isPressed ? 0 : 1) : (comp.isPressed ? 1 : 0);
          } else if (comp.type === 'TOGGLE_SWITCH') {
            pinVal = comp.isOn ? 1 : 0;
          } else if (comp.type === 'PIR_MOTION') {
            pinVal = comp.motionDetected ? 1 : 0;
          } else if (comp.type === 'LDR_LIGHT') {
            pinVal = comp.lux > comp.threshold ? 1 : 0;
          }
        } else {
          pinVal = pinValues.get(pin) ?? 0;
        }

        this.variables.set(varName, pinVal);
        i++;
        continue;
      }

      // PWM creation: pwm = GPIO.PWM(pin, freq)
      const pwmInitMatch = trimmedLine.match(/^([a-zA-Z_]\w*)\s*=\s*GPIO\.PWM\(([^,]+),\s*([^)]+)\)/);
      if (pwmInitMatch) {
        const varName = pwmInitMatch[1];
        const pin = Number(evalExpr(pwmInitMatch[2]));
        const freq = Number(evalExpr(pwmInitMatch[3])) || 100;
        this.pwms.set(pin, { freq, duty: 0, active: false });
        this.variables.set(varName, { __type: 'PWM', pin, freq });
        this.log('gpio', `Initialized Hardware PWM on GPIO ${pin} at ${freq}Hz`, lineNum);
        i++;
        continue;
      }

      // pwm.start(duty) / pwm.ChangeDutyCycle(duty)
      const pwmControlMatch = trimmedLine.match(/^([a-zA-Z_]\w*)\.(start|ChangeDutyCycle|ChangeFrequency|stop)\(([^)]*)\)/);
      if (pwmControlMatch) {
        const varName = pwmControlMatch[1];
        const method = pwmControlMatch[2];
        const argVal = pwmControlMatch[3] ? Number(evalExpr(pwmControlMatch[3])) : 0;

        const pwmObj = this.variables.get(varName) as { pin: number } | undefined;
        if (pwmObj && pwmObj.pin) {
          const pin = pwmObj.pin;
          const currentPwm = this.pwms.get(pin) || { freq: 100, duty: 0, active: true };

          if (method === 'start' || method === 'ChangeDutyCycle') {
            currentPwm.duty = Math.max(0, Math.min(100, argVal));
            currentPwm.active = true;
            this.onPinUpdate(pin, { pwmDuty: currentPwm.duty, value: currentPwm.duty > 0 ? 1 : 0 });

            // Update components attached
            const comp = getComponentByPin(pin);
            if (comp) {
              if (comp.type === 'LED') {
                this.onComponentUpdate(comp.id, { isLit: currentPwm.duty > 0, brightness: currentPwm.duty });
              } else if (comp.type === 'DC_FAN') {
                this.onComponentUpdate(comp.id, { speed: currentPwm.duty, isRunning: currentPwm.duty > 0 });
              } else if (comp.type === 'SERVO') {
                // Servo duty cycle map 2.5% (0 deg) to 12.5% (180 deg)
                const angle = Math.max(0, Math.min(180, Math.round(((currentPwm.duty - 2.5) / 10) * 180)));
                this.onComponentUpdate(comp.id, { angle });
              } else if (comp.type === 'BUZZER') {
                if (currentPwm.duty > 0) {
                  audioEngine.startBuzzer(currentPwm.freq);
                } else {
                  audioEngine.stopBuzzer();
                }
              }
            }
          } else if (method === 'ChangeFrequency') {
            currentPwm.freq = argVal;
            audioEngine.setBuzzerFrequency(argVal);
          } else if (method === 'stop') {
            currentPwm.active = false;
            currentPwm.duty = 0;
            this.onPinUpdate(pin, { pwmDuty: 0, value: 0 });
            audioEngine.stopBuzzer();
          }
          this.pwms.set(pin, currentPwm);
        }
        i++;
        continue;
      }

      // gpiozero style: led.on(), led.off(), led.toggle()
      const gpiozeroMatch = trimmedLine.match(/^([a-zA-Z_]\w*)\.(on|off|toggle|beep)\(\)/);
      if (gpiozeroMatch) {
        const varName = gpiozeroMatch[1];
        const action = gpiozeroMatch[2];
        const comp = components.find((c) => c.name.toLowerCase().includes(varName.toLowerCase()) || c.id.toLowerCase().includes(varName.toLowerCase()));
        if (comp) {
          if (comp.type === 'LED') {
            const nextState = action === 'on' ? true : action === 'off' ? false : !comp.isLit;
            this.onComponentUpdate(comp.id, { isLit: nextState, brightness: nextState ? 100 : 0 });
            this.onPinUpdate(comp.pin, { value: nextState ? 1 : 0 });
          } else if (comp.type === 'BUZZER') {
            const nextBeep = action === 'on' || action === 'beep' ? true : action === 'off' ? false : !comp.isBeeping;
            this.onComponentUpdate(comp.id, { isBeeping: nextBeep });
            if (nextBeep) audioEngine.startBuzzer(comp.frequency || 1000);
            else audioEngine.stopBuzzer();
          }
        }
        i++;
        continue;
      }

      // LCD display operations: lcd.write_string('...'), lcd.clear(), lcd.cursor_pos = (r, c)
      if (trimmedLine.includes('lcd.') || trimmedLine.includes('LCD.')) {
        const lcdComp = components.find((c) => c.type === 'LCD_16X2') as HardwareComponent | undefined;
        if (lcdComp && lcdComp.type === 'LCD_16X2') {
          if (trimmedLine.includes('lcd.clear()')) {
            this.onComponentUpdate(lcdComp.id, { line1: '', line2: '' });
          } else if (trimmedLine.includes('write_string')) {
            const strMatch = trimmedLine.match(/write_string\(([^)]+)\)/);
            if (strMatch) {
              const text = String(evalExpr(strMatch[1]));
              const currentCursor = this.variables.get('__lcd_cursor') as { row: number; col: number } | undefined || { row: 0, col: 0 };
              if (currentCursor.row === 0) {
                this.onComponentUpdate(lcdComp.id, { line1: text.padEnd(16, ' ').slice(0, 16) });
              } else {
                this.onComponentUpdate(lcdComp.id, { line2: text.padEnd(16, ' ').slice(0, 16) });
              }
            }
          } else if (trimmedLine.includes('cursor_pos')) {
            const posMatch = trimmedLine.match(/cursor_pos\s*=\s*\(([^,]+),\s*([^)]+)\)/);
            if (posMatch) {
              const row = Number(evalExpr(posMatch[1])) || 0;
              const col = Number(evalExpr(posMatch[2])) || 0;
              this.variables.set('__lcd_cursor', { row, col });
            }
          }
        }
        i++;
        continue;
      }

      // OLED SSD1306 operations
      if (trimmedLine.includes('oled.') || trimmedLine.includes('display.')) {
        const oledComp = components.find((c) => c.type === 'OLED_SSD1306') as HardwareComponent | undefined;
        if (oledComp && oledComp.type === 'OLED_SSD1306') {
          if (trimmedLine.includes('.clear()')) {
            this.onComponentUpdate(oledComp.id, { lines: [] });
          } else if (trimmedLine.includes('.text(') || trimmedLine.includes('.write(')) {
            const txtMatch = trimmedLine.match(/\.text\(([^,]+)/);
            if (txtMatch) {
              const text = String(evalExpr(txtMatch[1]));
              const newLines = [...(oledComp.lines || []), text].slice(-4);
              this.onComponentUpdate(oledComp.id, { lines: newLines });
            }
          }
        }
        i++;
        continue;
      }

      // Servo motor direct angle set: servo.angle = X or set_servo_angle(X)
      const servoMatch = trimmedLine.match(/servo\.angle\s*=\s*(.+)/) || trimmedLine.match(/set_angle\((.+)\)/);
      if (servoMatch) {
        const angle = Math.max(0, Math.min(180, Number(evalExpr(servoMatch[1]))));
        const servoComp = components.find((c) => c.type === 'SERVO');
        if (servoComp) {
          this.onComponentUpdate(servoComp.id, { angle });
        }
        i++;
        continue;
      }

      // Ultrasonic sensor distance calculation standard snippet:
      // distance = pulse_duration * 17150 or similar
      if (trimmedLine.includes('pulse_duration') || trimmedLine.includes('distance =') || trimmedLine.includes('dist =')) {
        const sonicComp = components.find((c) => c.type === 'ULTRASONIC_HC_SR04') as HardwareComponent | undefined;
        const currentDist = sonicComp && sonicComp.type === 'ULTRASONIC_HC_SR04' ? sonicComp.distanceCm : 25.4;
        const varName = trimmedLine.split('=')[0].trim();
        this.variables.set(varName, currentDist);
        i++;
        continue;
      }

      // Variable assignment: x = expr or humidity, temp = Adafruit_DHT...
      const multiAssignMatch = trimmedLine.match(/^([a-zA-Z_]\w*)\s*,\s*([a-zA-Z_]\w*)\s*=\s*(.+)/);
      if (multiAssignMatch) {
        const var1 = multiAssignMatch[1];
        const var2 = multiAssignMatch[2];
        const val = evalExpr(multiAssignMatch[3]);
        if (Array.isArray(val) && val.length >= 2) {
          this.variables.set(var1, val[0]);
          this.variables.set(var2, val[1]);
        }
        i++;
        continue;
      }

      const singleAssignMatch = trimmedLine.match(/^([a-zA-Z_]\w*)\s*=\s*(.+)/);
      if (singleAssignMatch) {
        const varName = singleAssignMatch[1];
        const val = evalExpr(singleAssignMatch[2]);
        this.variables.set(varName, val);
        i++;
        continue;
      }

      // while loop: while True: or while <cond>:
      if (trimmedLine.startsWith('while ') && trimmedLine.endsWith(':')) {
        const condExpr = trimmedLine.slice(6, -1).trim();
        const baseIndent = rawLine.search(/\S/);

        // Find the block of lines inside this while loop
        const loopBlock: string[] = [];
        let j = i + 1;
        while (j < lines.length) {
          const nextRaw = lines[j];
          if (!nextRaw.trim()) {
            loopBlock.push(nextRaw);
            j++;
            continue;
          }
          const nextIndent = nextRaw.search(/\S/);
          if (nextIndent > baseIndent) {
            loopBlock.push(nextRaw);
            j++;
          } else {
            break;
          }
        }

        // Loop execution with safety yield
        while (!this.ctx.stopRequested) {
          while (this.ctx.paused && !this.ctx.stopRequested) {
            await new Promise((r) => setTimeout(r, 50));
          }
          if (this.ctx.stopRequested) break;

          const condVal = condExpr === 'True' ? true : Boolean(evalExpr(condExpr));
          if (!condVal) break;

          // Execute inner block
          const innerCode = loopBlock.join('\n');
          await this.executeScript(innerCode, pins, components);

          // Cooperative yield to keep UI smooth
          await new Promise((r) => setTimeout(r, 10));
        }

        i = j;
        continue;
      }

      // for loop: for i in range(start, end, step):
      const forRangeMatch = trimmedLine.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+range\(([^)]+)\):/);
      if (forRangeMatch) {
        const varName = forRangeMatch[1];
        const rangeArgs = forRangeMatch[2].split(',').map((a) => Number(evalExpr(a.trim())));
        let start = 0;
        let end = 0;
        let step = 1;
        if (rangeArgs.length === 1) {
          end = rangeArgs[0];
        } else if (rangeArgs.length === 2) {
          start = rangeArgs[0];
          end = rangeArgs[1];
        } else if (rangeArgs.length === 3) {
          start = rangeArgs[0];
          end = rangeArgs[1];
          step = rangeArgs[2];
        }

        const baseIndent = rawLine.search(/\S/);
        const loopBlock: string[] = [];
        let j = i + 1;
        while (j < lines.length) {
          const nextRaw = lines[j];
          if (!nextRaw.trim()) {
            loopBlock.push(nextRaw);
            j++;
            continue;
          }
          const nextIndent = nextRaw.search(/\S/);
          if (nextIndent > baseIndent) {
            loopBlock.push(nextRaw);
            j++;
          } else {
            break;
          }
        }

        for (let iter = start; (step > 0 ? iter < end : iter > end) && !this.ctx.stopRequested; iter += step) {
          this.variables.set(varName, iter);
          const innerCode = loopBlock.join('\n');
          await this.executeScript(innerCode, pins, components);
          await new Promise((r) => setTimeout(r, 5));
        }

        i = j;
        continue;
      }

      // if / elif / else basic block
      if (trimmedLine.startsWith('if ') && trimmedLine.endsWith(':')) {
        const condExpr = trimmedLine.slice(3, -1).trim();
        const condResult = Boolean(evalExpr(condExpr));
        const baseIndent = rawLine.search(/\S/);

        // Capture IF block
        const ifBlock: string[] = [];
        let j = i + 1;
        while (j < lines.length) {
          const nextRaw = lines[j];
          if (!nextRaw.trim()) {
            ifBlock.push(nextRaw);
            j++;
            continue;
          }
          const nextIndent = nextRaw.search(/\S/);
          if (nextIndent > baseIndent) {
            ifBlock.push(nextRaw);
            j++;
          } else {
            break;
          }
        }

        // Check for else block
        const elseBlock: string[] = [];
        if (j < lines.length && lines[j].trim().startsWith('else:')) {
          j++;
          while (j < lines.length) {
            const nextRaw = lines[j];
            if (!nextRaw.trim()) {
              elseBlock.push(nextRaw);
              j++;
              continue;
            }
            const nextIndent = nextRaw.search(/\S/);
            if (nextIndent > baseIndent) {
              elseBlock.push(nextRaw);
              j++;
            } else {
              break;
            }
          }
        }

        if (condResult) {
          await this.executeScript(ifBlock.join('\n'), pins, components);
        } else if (elseBlock.length > 0) {
          await this.executeScript(elseBlock.join('\n'), pins, components);
        }

        i = j;
        continue;
      }

      // Default line pass-through
      i++;
    }
  }
}
