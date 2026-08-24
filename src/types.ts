export type PinMode = 'IN' | 'OUT' | 'ALT' | 'UNCONFIGURED';
export type PullUpDown = 'UP' | 'DOWN' | 'NONE';

export interface PinState {
  physicalPin: number; // 1 to 40
  bcmPin: number | null; // BCM GPIO number, e.g., 17, 27 or null for 3V3/5V/GND
  name: string; // e.g. "GPIO17", "3V3 Power", "Ground"
  type: 'GPIO' | 'POWER_3V3' | 'POWER_5V' | 'GROUND' | 'ID_EEPROM';
  mode: PinMode;
  value: 0 | 1; // 0 for LOW, 1 for HIGH
  pwmDuty: number; // 0 - 100%
  pullUpDown: PullUpDown;
  label?: string; // custom connection tag, e.g. "Red LED (Anode)"
}

export type HardwareComponentType =
  | 'LED'
  | 'RGB_LED'
  | 'BUTTON'
  | 'TOGGLE_SWITCH'
  | 'RELAY'
  | 'BUZZER'
  | 'SERVO'
  | 'DC_FAN'
  | 'LCD_16X2'
  | 'OLED_SSD1306'
  | 'ULTRASONIC_HC_SR04'
  | 'DHT22_TEMP_HUMID'
  | 'PIR_MOTION'
  | 'LDR_LIGHT'
  | 'POTENTIOMETER'
  | 'SEVEN_SEGMENT';

export interface BaseComponent {
  id: string;
  type: HardwareComponentType;
  name: string;
  enabled: boolean;
}

export interface LedComponent extends BaseComponent {
  type: 'LED';
  pin: number; // BCM pin
  color: 'red' | 'green' | 'blue' | 'yellow' | 'white' | 'orange' | 'purple';
  isLit: boolean;
  brightness: number; // 0-100 (for PWM)
}

export interface RgbLedComponent extends BaseComponent {
  type: 'RGB_LED';
  rPin: number;
  gPin: number;
  bPin: number;
  rVal: number; // 0-255 or 0-100
  gVal: number;
  bVal: number;
}

export interface ButtonComponent extends BaseComponent {
  type: 'BUTTON';
  pin: number;
  isPressed: boolean;
  isMomentary: boolean;
  activeLow: boolean; // default true for pull-up
}

export interface ToggleSwitchComponent extends BaseComponent {
  type: 'TOGGLE_SWITCH';
  pin: number;
  isOn: boolean;
}

export interface RelayComponent extends BaseComponent {
  type: 'RELAY';
  pin: number;
  isClosed: boolean;
  connectedLoad: string; // e.g. "220V Floodlight", "Irrigation Solenoid", "Cooling Fan"
}

export interface BuzzerComponent extends BaseComponent {
  type: 'BUZZER';
  pin: number;
  isBeeping: boolean;
  frequency: number; // in Hz
  isPwm: boolean;
}

export interface ServoComponent extends BaseComponent {
  type: 'SERVO';
  pin: number;
  angle: number; // 0 to 180 degrees
}

export interface DcFanComponent extends BaseComponent {
  type: 'DC_FAN';
  pin: number;
  speed: number; // 0 to 100%
  direction: 'CW' | 'CCW';
  isRunning: boolean;
}

export interface Lcd16x2Component extends BaseComponent {
  type: 'LCD_16X2';
  sdaPin: number;
  sclPin: number;
  i2cAddress: string;
  line1: string;
  line2: string;
  backlight: boolean;
  customChars?: Record<number, number[]>;
}

export interface OledComponent extends BaseComponent {
  type: 'OLED_SSD1306';
  sdaPin: number;
  sclPin: number;
  lines: string[];
  graphicTitle?: string;
  gaugeValue?: number; // 0-100%
}

export interface UltrasonicComponent extends BaseComponent {
  type: 'ULTRASONIC_HC_SR04';
  trigPin: number;
  echoPin: number;
  distanceCm: number; // 2 - 400 cm
}

export interface Dht22Component extends BaseComponent {
  type: 'DHT22_TEMP_HUMID';
  pin: number;
  temperatureC: number; // -40 to +80 C
  humidityPct: number; // 0 - 100%
}

export interface PirMotionComponent extends BaseComponent {
  type: 'PIR_MOTION';
  pin: number;
  motionDetected: boolean;
  holdTimeSeconds: number;
}

export interface LdrLightComponent extends BaseComponent {
  type: 'LDR_LIGHT';
  pin: number;
  lux: number; // 0 - 1000 lux
  threshold: number;
}

export interface PotentiometerComponent extends BaseComponent {
  type: 'POTENTIOMETER';
  pin: number;
  valuePercent: number; // 0 - 100%
  analogVoltage: number; // 0.0 - 3.3V
}

export interface SevenSegmentComponent extends BaseComponent {
  type: 'SEVEN_SEGMENT';
  clkPin: number;
  dioPin: number;
  displayedValue: string; // 4 characters e.g. "12:34" or " 88 "
}

export type HardwareComponent =
  | LedComponent
  | RgbLedComponent
  | ButtonComponent
  | ToggleSwitchComponent
  | RelayComponent
  | BuzzerComponent
  | ServoComponent
  | DcFanComponent
  | Lcd16x2Component
  | OledComponent
  | UltrasonicComponent
  | Dht22Component
  | PirMotionComponent
  | LdrLightComponent
  | PotentiometerComponent
  | SevenSegmentComponent;

export interface LogMessage {
  id: string;
  timestamp: string;
  type: 'stdout' | 'stderr' | 'gpio' | 'system' | 'sensor';
  text: string;
  line?: number;
}

export type SimulatorState = 'IDLE' | 'RUNNING' | 'PAUSED' | 'ERROR' | 'STOPPED';

export interface PresetProject {
  id: string;
  name: string;
  category: 'IoT Security' | 'Smart Home' | 'Automation' | 'Robotics' | 'Audio & Signals' | 'Custom';
  icon: string;
  badge: string;
  shortDescription: string;
  judgePitch: {
    problemStatement: string;
    proposedSolution: string;
    hardwareArchitecture: string;
    keyInnovations: string[];
    talkingPoints: string[];
  };
  components: HardwareComponent[];
  code: string;
}
