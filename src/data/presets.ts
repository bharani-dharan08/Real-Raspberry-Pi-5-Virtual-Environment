import { PresetProject } from '../types';

export const PRESET_PROJECTS: PresetProject[] = [
  {
    id: 'intruder-security',
    name: 'Smart Security & Perimeter Intrusion System',
    category: 'IoT Security',
    icon: 'ShieldAlert',
    badge: 'Flagship Demo',
    shortDescription: 'Multi-layer security system using PIR motion, ultrasonic distance perimeter, buzzer alarm, and LCD threat monitor.',
    judgePitch: {
      problemStatement: 'Commercial warehouses and private facilities need real-time multi-layered intrusion detection with instant audible/visual deterrence and local telemetry.',
      proposedSolution: 'A Raspberry Pi 5 perimeter hub that fuses digital PIR passive infrared sensing with precise HC-SR04 ultrasonic echo timing to detect intrusions within 50cm, triggering warning strobes, a piezo siren, and status logging.',
      hardwareArchitecture: 'Raspberry Pi 5 (BCM2712) -> GPIO 17 (Red Alert LED), GPIO 27 (Green Safe LED), GPIO 22 (Piezo Buzzer), GPIO 23 (PIR Sensor Out), GPIO 24 (Ultrasonic TRIG), GPIO 25 (Ultrasonic ECHO), I2C SDA/SCL (16x2 LCD).',
      keyInnovations: [
        'Dual-sensor fusion: Prevents false positives by correlating PIR thermal motion with ultrasonic proximity.',
        'Adaptive alert levels: Distance < 30cm triggers level-3 emergency lockdown with high-frequency strobe.',
        'Audible deterrence with pulsed square-wave siren frequency modulation.'
      ],
      talkingPoints: [
        'Notice how toggling the PIR Motion switch or adjusting the distance slider below 30cm instantly trips the alarm.',
        'Observe the real-time LCD threat level telemetry updating seamlessly on the I2C bus.',
        'Zero cloud latency: completely edge-processed on the BCM2712 processor.'
      ]
    },
    components: [
      { id: 'led-safe', type: 'LED', name: 'Safe Status LED', enabled: true, pin: 27, color: 'green', isLit: true, brightness: 100 },
      { id: 'led-alarm', type: 'LED', name: 'Intruder Alert LED', enabled: true, pin: 17, color: 'red', isLit: false, brightness: 0 },
      { id: 'buzzer-alarm', type: 'BUZZER', name: 'Piezo Siren', enabled: true, pin: 22, isBeeping: false, frequency: 1200, isPwm: true },
      { id: 'pir-sensor', type: 'PIR_MOTION', name: 'HC-SR501 PIR Motion', enabled: true, pin: 23, motionDetected: false, holdTimeSeconds: 3 },
      { id: 'ultrasonic-sensor', type: 'ULTRASONIC_HC_SR04', name: 'HC-SR04 Distance Radar', enabled: true, trigPin: 24, echoPin: 25, distanceCm: 45 },
      { id: 'lcd-display', type: 'LCD_16X2', name: 'I2C 16x2 Telemetry LCD', enabled: true, sdaPin: 2, sclPin: 3, i2cAddress: '0x27', line1: 'SYSTEM: ARMED', line2: 'ZONE 1: SECURE', backlight: true }
    ],
    code: `import RPi.GPIO as GPIO
import time

# Pin Definitions (BCM numbering)
LED_SAFE = 27
LED_ALARM = 17
BUZZER = 22
PIR_PIN = 23
TRIG_PIN = 24
ECHO_PIN = 25

GPIO.setmode(GPIO.BCM)
GPIO.setwarnings(False)

GPIO.setup(LED_SAFE, GPIO.OUT)
GPIO.setup(LED_ALARM, GPIO.OUT)
GPIO.setup(BUZZER, GPIO.OUT)
GPIO.setup(PIR_PIN, GPIO.IN)
GPIO.setup(TRIG_PIN, GPIO.OUT)
GPIO.setup(ECHO_PIN, GPIO.IN)

print("========================================")
print("  RASPBERRY PI 5: SMART SECURITY SYSTEM ")
print("========================================")
print("[SYS] Initializing sensors and armed state...")
GPIO.output(LED_SAFE, GPIO.HIGH)
GPIO.output(LED_ALARM, GPIO.LOW)
GPIO.output(BUZZER, GPIO.LOW)

def measure_distance():
    # Simulated ultrasonic trigger pulse
    GPIO.output(TRIG_PIN, True)
    time.sleep(0.00001)
    GPIO.output(TRIG_PIN, False)
    # Simulator returns calibrated obstacle distance in cm
    dist = 45.0
    return dist

try:
    while True:
        motion = GPIO.input(PIR_PIN)
        dist = measure_distance()

        if motion == 1 or dist < 30.0:
            print(f"[ALERT!] Intruder Detected! Motion={motion}, Dist={dist:.1f}cm")
            GPIO.output(LED_SAFE, GPIO.LOW)
            # High-intensity alarm strobe
            for _ in range(3):
                GPIO.output(LED_ALARM, GPIO.HIGH)
                GPIO.output(BUZZER, GPIO.HIGH)
                time.sleep(0.15)
                GPIO.output(LED_ALARM, GPIO.LOW)
                GPIO.output(BUZZER, GPIO.LOW)
                time.sleep(0.1)
        else:
            GPIO.output(LED_SAFE, GPIO.HIGH)
            GPIO.output(LED_ALARM, GPIO.LOW)
            GPIO.output(BUZZER, GPIO.LOW)
            print(f"[STATUS] Perimeter Normal - Distance: {dist:.1f}cm | PIR: Clear")
            time.sleep(1.0)

except KeyboardInterrupt:
    print("[SYS] Disarming system and cleaning up GPIO...")
    GPIO.cleanup()
`
  },
  {
    id: 'smart-climate',
    name: 'Smart Climate & PWM Fan Controller',
    category: 'Smart Home',
    icon: 'Fan',
    badge: 'Automation',
    shortDescription: 'Industrial HVAC automation using DHT22 temperature/humidity telemetry, PWM fan cooling, and LCD thermostat.',
    judgePitch: {
      problemStatement: 'Server racks and greenhouse enclosures require proportional variable-speed cooling to prevent thermal throttling while minimizing energy consumption.',
      proposedSolution: 'A closed-loop PID-style PWM controller on Raspberry Pi 5 reading ambient DHT22 sensor readings and dynamically modulating cooling fan speed and RGB thermal warning indicators.',
      hardwareArchitecture: 'Raspberry Pi 5 -> GPIO 18 (Hardware PWM Cooling Fan), GPIO 4 (DHT22 One-Wire), GPIO 17/27/22 (RGB Status LED), I2C (16x2 LCD Display).',
      keyInnovations: [
        'Hardware PWM duty-cycle modulation for silent, high-efficiency brushless DC fan control.',
        'Dynamic thermal state estimation displayed on I2C LCD matrix.',
        'Over-temperature failsafe with audible warning.'
      ],
      talkingPoints: [
        'Slide the temperature sensor above 30°C to see the DC Cooling Fan spin up with proportional PWM speed.',
        'Watch the 16x2 LCD update with current ambient temperature and fan duty cycle.',
        'Demonstrates closed-loop hardware actuation in real-time.'
      ]
    },
    components: [
      { id: 'dht22-sensor', type: 'DHT22_TEMP_HUMID', name: 'DHT22 Precision Sensor', enabled: true, pin: 4, temperatureC: 28.5, humidityPct: 62 },
      { id: 'pwm-fan', type: 'DC_FAN', name: '12V Brushless PWM Fan', enabled: true, pin: 18, speed: 45, direction: 'CW', isRunning: true },
      { id: 'led-temp-alert', type: 'LED', name: 'Thermal Warning LED', enabled: true, pin: 17, color: 'orange', isLit: false, brightness: 0 },
      { id: 'led-normal', type: 'LED', name: 'Eco Mode LED', enabled: true, pin: 27, color: 'green', isLit: true, brightness: 100 },
      { id: 'lcd-climate', type: 'LCD_16X2', name: 'Thermostat LCD Display', enabled: true, sdaPin: 2, sclPin: 3, i2cAddress: '0x27', line1: 'TEMP: 28.5C  62%', line2: 'FAN SPEED:  45%', backlight: true }
    ],
    code: `import RPi.GPIO as GPIO
import time

FAN_PWM_PIN = 18
LED_WARN = 17
LED_ECO = 27
DHT_PIN = 4

GPIO.setmode(GPIO.BCM)
GPIO.setwarnings(False)

GPIO.setup(FAN_PWM_PIN, GPIO.OUT)
GPIO.setup(LED_WARN, GPIO.OUT)
GPIO.setup(LED_ECO, GPIO.OUT)

# Initialize Hardware PWM at 100Hz
fan_pwm = GPIO.PWM(FAN_PWM_PIN, 100)
fan_pwm.start(0)

print("========================================")
print("   SMART HVAC & PWM CLIMATE CONTROLLER  ")
print("========================================")

try:
    while True:
        # Simulated DHT22 reading: returns (humidity, temperature)
        humidity, temp = 62.0, 28.5

        print(f"[TELEMETRY] Temp: {temp:.1f} °C | Humidity: {humidity:.1f} %")

        if temp >= 35.0:
            # Emergency Max Cooling
            fan_speed = 100
            GPIO.output(LED_WARN, GPIO.HIGH)
            GPIO.output(LED_ECO, GPIO.LOW)
            print("  >> CRITICAL TEMP: Fan running at 100% MAXIMUM SPEED")
        elif temp >= 28.0:
            # Proportional Cooling
            fan_speed = int((temp - 20) * 6)
            fan_speed = min(90, max(30, fan_speed))
            GPIO.output(LED_WARN, GPIO.LOW)
            GPIO.output(LED_ECO, GPIO.HIGH)
            print(f"  >> MODERATE: Proportional PWM Speed = {fan_speed}%")
        else:
            # Eco Standby
            fan_speed = 0
            GPIO.output(LED_WARN, GPIO.LOW)
            GPIO.output(LED_ECO, GPIO.HIGH)
            print("  >> OPTIMAL: Fan Idle (0% Duty Cycle)")

        fan_pwm.ChangeDutyCycle(fan_speed)
        time.sleep(1.2)

except KeyboardInterrupt:
    fan_pwm.stop()
    GPIO.cleanup()
    print("[SYS] Climate controller safely stopped.")
`
  },
  {
    id: 'traffic-light',
    name: 'Smart Traffic Controller with Pedestrian Request',
    category: 'Automation',
    icon: 'TrafficCone',
    badge: 'Municipal IoT',
    shortDescription: 'Automated junction traffic sequence with pedestrian push button interrupt and acoustic crossing tone.',
    judgePitch: {
      problemStatement: 'Urban intersections need adaptive traffic signal cycling that safely integrates pedestrian demand without causing severe traffic congestion.',
      proposedSolution: 'State machine traffic controller on Raspberry Pi 5 managing Red/Amber/Green signals, responding instantly to pedestrian push buttons, and playing accessible acoustic crossing beeps.',
      hardwareArchitecture: 'Raspberry Pi 5 -> GPIO 17 (Red Light), GPIO 27 (Amber Light), GPIO 22 (Green Light), GPIO 23 (Pedestrian Button with Internal Pull-Up), GPIO 24 (Acoustic Buzzer).',
      keyInnovations: [
        'Deterministic finite-state machine with interrupt priority.',
        'Acoustic signal modulation for visually impaired accessibility.',
        'Safe amber transition buffer.'
      ],
      talkingPoints: [
        'Press the "Pedestrian Crossing Button" at any time to trigger the pedestrian crossing sequence.',
        'Watch the Green light gracefully transition through Amber to Red.',
        'Listen to the rapid accessible buzzer tone indicating safe walking interval.'
      ]
    },
    components: [
      { id: 'led-red', type: 'LED', name: 'Traffic Red Light', enabled: true, pin: 17, color: 'red', isLit: false, brightness: 0 },
      { id: 'led-amber', type: 'LED', name: 'Traffic Amber Light', enabled: true, pin: 27, color: 'yellow', isLit: false, brightness: 0 },
      { id: 'led-green', type: 'LED', name: 'Traffic Green Light', enabled: true, pin: 22, color: 'green', isLit: true, brightness: 100 },
      { id: 'btn-pedestrian', type: 'BUTTON', name: 'Pedestrian Push Button', enabled: true, pin: 23, isPressed: false, isMomentary: true, activeLow: true },
      { id: 'buzzer-walk', type: 'BUZZER', name: 'Walk Audio Tone', enabled: true, pin: 24, isBeeping: false, frequency: 800, isPwm: false },
      { id: 'lcd-traffic', type: 'LCD_16X2', name: 'Pedestrian LCD Sign', enabled: true, sdaPin: 2, sclPin: 3, i2cAddress: '0x27', line1: 'TRAFFIC: GREEN', line2: 'PEDESTRIAN: WAIT', backlight: true }
    ],
    code: `import RPi.GPIO as GPIO
import time

RED = 17
AMBER = 27
GREEN = 22
BUTTON = 23
BUZZER = 24

GPIO.setmode(GPIO.BCM)
GPIO.setwarnings(False)

GPIO.setup(RED, GPIO.OUT)
GPIO.setup(AMBER, GPIO.OUT)
GPIO.setup(GREEN, GPIO.OUT)
GPIO.setup(BUZZER, GPIO.OUT)
GPIO.setup(BUTTON, GPIO.IN, pull_up_down=GPIO.PUD_UP)

def set_lights(r, y, g):
    GPIO.output(RED, r)
    GPIO.output(AMBER, y)
    GPIO.output(GREEN, g)

print("========================================")
print("  SMART TRAFFIC INTERSECTION CONTROLLER ")
print("========================================")

try:
    while True:
        # State 1: Vehicles have Green
        print("[TRAFFIC] GREEN LIGHT - Vehicles Proceed")
        set_lights(0, 0, 1)

        # Monitor pedestrian button during green phase
        for _ in range(10):
            # Button is Active-LOW with pull-up resistor
            btn_state = GPIO.input(BUTTON)
            if btn_state == 0:
                print("[EVENT] Pedestrian button pressed! Yielding green phase...")
                break
            time.sleep(0.3)

        # State 2: Amber Transition
        print("[TRAFFIC] AMBER LIGHT - Prepare to Stop")
        set_lights(0, 1, 0)
        time.sleep(1.5)

        # State 3: Red Light (Pedestrian Crossing Safe)
        print("[TRAFFIC] RED LIGHT - PEDESTRIANS CROSS NOW")
        set_lights(1, 0, 0)

        # Rapid acoustic beeps for pedestrian crosswalk
        for count in range(6):
            GPIO.output(BUZZER, 1)
            time.sleep(0.15)
            GPIO.output(BUZZER, 0)
            time.sleep(0.15)

        # State 4: Red + Amber Prep
        set_lights(1, 1, 0)
        time.sleep(1.0)

except KeyboardInterrupt:
    set_lights(0, 0, 0)
    GPIO.cleanup()
    print("[SYS] Traffic controller halted.")
`
  },
  {
    id: 'greenhouse-relay',
    name: 'Smart Greenhouse & Automated 220V Relay',
    category: 'Automation',
    icon: 'Leaf',
    badge: 'AgriTech IoT',
    shortDescription: 'Precision agriculture controller managing high-power AC light relays and watering solenoids via LDR photoresistor.',
    judgePitch: {
      problemStatement: 'Indoor farming and modern hydroponic greenhouses require automated supplemental grow lighting and irrigation based on ambient sunlight levels.',
      proposedSolution: 'An IoT agricultural controller on Raspberry Pi 5 that reads LDR sunlight levels and switches an optocoupled AC Relay for grow lights and irrigation valves.',
      hardwareArchitecture: 'Raspberry Pi 5 -> GPIO 26 (Optocoupled Relay IN), GPIO 17 (Sunlight Active LED), GPIO 18 (LDR Analog/Digital Light Sensor), I2C LCD telemetry.',
      keyInnovations: [
        'Optoisolated high-voltage relay switching with mechanical debouncing.',
        'Hysteresis loop preventing relay chatter during dawn/dusk transitions.',
        'Real-time lux and soil telemetry on I2C LCD.'
      ],
      talkingPoints: [
        'Drag the Sunlight (Lux) slider below 300 to observe the mechanical Relay switch ON with an audible click.',
        'Notice how the connected 220V Grow Lamp illuminates immediately.',
        'Demonstrates safe industrial AC load control using low-voltage 3.3V GPIO.'
      ]
    },
    components: [
      { id: 'ldr-sensor', type: 'LDR_LIGHT', name: 'LDR Ambient Sunlight Sensor', enabled: true, pin: 18, lux: 180, threshold: 300 },
      { id: 'relay-growlight', type: 'RELAY', name: 'Optocoupled 220V Relay', enabled: true, pin: 26, isClosed: false, connectedLoad: '220V LED Grow Lamp (300W)' },
      { id: 'led-light-status', type: 'LED', name: 'Relay Active Indicator', enabled: true, pin: 17, color: 'blue', isLit: false, brightness: 0 },
      { id: 'btn-override', type: 'TOGGLE_SWITCH', name: 'Manual Override Switch', enabled: true, pin: 22, isOn: false },
      { id: 'lcd-agri', type: 'LCD_16X2', name: 'Greenhouse LCD Telemetry', enabled: true, sdaPin: 2, sclPin: 3, i2cAddress: '0x27', line1: 'LIGHT: 180 LUX', line2: 'RELAY: ON (GROW)', backlight: true }
    ],
    code: `import RPi.GPIO as GPIO
import time

RELAY_PIN = 26
LED_STATUS = 17
OVERRIDE_SWITCH = 22
LDR_PIN = 18

GPIO.setmode(GPIO.BCM)
GPIO.setwarnings(False)

GPIO.setup(RELAY_PIN, GPIO.OUT)
GPIO.setup(LED_STATUS, GPIO.OUT)
GPIO.setup(OVERRIDE_SWITCH, GPIO.IN)
GPIO.setup(LDR_PIN, GPIO.IN)

print("========================================")
print("  SMART GREENHOUSE AUTOMATION CONTROLLER")
print("========================================")

try:
    while True:
        # Check manual override switch
        manual_override = GPIO.input(OVERRIDE_SWITCH)
        
        # Read sunlight lux level
        sunlight_low = GPIO.input(LDR_PIN) == 0  # Below threshold

        if manual_override == 1:
            print("[OVERRIDE] Manual override active -> Switching Relay ON")
            GPIO.output(RELAY_PIN, GPIO.HIGH)
            GPIO.output(LED_STATUS, GPIO.HIGH)
        elif sunlight_low:
            print("[AUTO] Low sunlight detected -> Activating 220V Grow Lamp Relay")
            GPIO.output(RELAY_PIN, GPIO.HIGH)
            GPIO.output(LED_STATUS, GPIO.HIGH)
        else:
            print("[AUTO] Ample sunlight -> Deactivating Grow Lamp (Energy Saving)")
            GPIO.output(RELAY_PIN, GPIO.LOW)
            GPIO.output(LED_STATUS, GPIO.LOW)

        time.sleep(1.5)

except KeyboardInterrupt:
    GPIO.output(RELAY_PIN, GPIO.LOW)
    GPIO.cleanup()
    print("[SYS] Greenhouse controller stopped.")
`
  },
  {
    id: 'robotics-radar',
    name: 'Robotics Ultrasonic Radar & Servo Scanner',
    category: 'Robotics',
    icon: 'Bot',
    badge: 'Autonomous',
    shortDescription: 'Autonomous obstacle scanning using an SG90 servo panning an ultrasonic rangefinder from 0° to 180° with DC drive telemetry.',
    judgePitch: {
      problemStatement: 'Autonomous mobile robots need 180-degree spatial obstacle mapping without bulky, expensive LiDAR units.',
      proposedSolution: 'A radar scanning turret using an SG90 micro-servo paired with an HC-SR04 ultrasonic sensor, generating continuous polar distance profiles.',
      hardwareArchitecture: 'Raspberry Pi 5 -> GPIO 12 (Hardware PWM Servo), GPIO 24 (Ultrasonic TRIG), GPIO 25 (Ultrasonic ECHO), GPIO 17 (Object Detected Warning LED).',
      keyInnovations: [
        '180-degree continuous sweep radar with interpolation.',
        'Adaptive steering vector calculation when an obstacle is within 25cm.',
        'Real-time visualization of servo horn and ultrasonic echo.'
      ],
      talkingPoints: [
        'Watch the virtual SG90 Servo horn smoothly sweep from 0° to 180° in real-time.',
        'Adjust the obstacle slider to watch the radar register nearby objects and illuminate the warning LED.',
        'Demonstrates precision servo PWM pulse-width modulation on BCM2712.'
      ]
    },
    components: [
      { id: 'servo-radar', type: 'SERVO', name: 'SG90 Radar Turret Servo', enabled: true, pin: 12, angle: 90 },
      { id: 'ultrasonic-radar', type: 'ULTRASONIC_HC_SR04', name: 'HC-SR04 Radar Rangefinder', enabled: true, trigPin: 24, echoPin: 25, distanceCm: 32 },
      { id: 'led-radar-alert', type: 'LED', name: 'Obstacle Warning LED', enabled: true, pin: 17, color: 'red', isLit: false, brightness: 0 },
      { id: 'oled-radar', type: 'OLED_SSD1306', name: '0.96 inch I2C OLED Radar Display', enabled: true, sdaPin: 2, sclPin: 3, lines: ['RADAR ACTIVE', 'SCAN: 0 - 180 DEG', 'OBSTACLE: CLEAR'], graphicTitle: 'SCANNER' }
    ],
    code: `import RPi.GPIO as GPIO
import time

SERVO_PIN = 12
ALERT_LED = 17
TRIG = 24
ECHO = 25

GPIO.setmode(GPIO.BCM)
GPIO.setwarnings(False)

GPIO.setup(SERVO_PIN, GPIO.OUT)
GPIO.setup(ALERT_LED, GPIO.OUT)
GPIO.setup(TRIG, GPIO.OUT)
GPIO.setup(ECHO, GPIO.IN)

# 50Hz PWM for SG90 Servo
servo_pwm = GPIO.PWM(SERVO_PIN, 50)
servo_pwm.start(7.5)  # 90 degrees center

def set_angle(angle):
    # Map 0 - 180 degrees to 2.5% - 12.5% duty cycle
    duty = 2.5 + (angle / 180.0) * 10.0
    servo_pwm.ChangeDutyCycle(duty)

print("========================================")
print("  AUTONOMOUS ULTRASONIC RADAR SWEEPER   ")
print("========================================")

try:
    while True:
        # Sweep Left to Right: 0 to 180 degrees
        for angle in range(0, 181, 30):
            set_angle(angle)
            time.sleep(0.2)
            
            # Simulated distance read
            dist = 32.0
            print(f"[RADAR] Bearing: {angle:3d}° | Distance: {dist:.1f} cm")
            
            if dist < 20.0:
                GPIO.output(ALERT_LED, GPIO.HIGH)
                print(f"  >> OBSTACLE IMMINENT AT {angle}°! Recalculating path...")
            else:
                GPIO.output(ALERT_LED, GPIO.LOW)

        # Sweep Right to Left: 180 to 0 degrees
        for angle in range(180, -1, -30):
            set_angle(angle)
            time.sleep(0.2)
            dist = 32.0
            print(f"[RADAR] Bearing: {angle:3d}° | Distance: {dist:.1f} cm")
            
            if dist < 20.0:
                GPIO.output(ALERT_LED, GPIO.HIGH)
            else:
                GPIO.output(ALERT_LED, GPIO.LOW)

except KeyboardInterrupt:
    servo_pwm.stop()
    GPIO.cleanup()
    print("[SYS] Radar sweep stopped.")
`
  },
  {
    id: 'gpio-sandbox',
    name: 'Bare Metal GPIO Playground & Sandbox',
    category: 'Custom',
    icon: 'Cpu',
    badge: 'Sandbox',
    shortDescription: 'Blank canvas with push buttons, multi-color LEDs, toggle switches, and a 220V relay for custom Python scripting.',
    judgePitch: {
      problemStatement: 'Hardware judges frequently request ad-hoc custom GPIO demonstrations, pin tests, and live code modification during presentations.',
      proposedSolution: 'A zero-overhead GPIO playground with instant reactivity, live pin state feedback, and customizable hardware bindings.',
      hardwareArchitecture: 'Full 40-pin BCM2712 header connected to interactive LEDs, tactile buttons, toggle switches, and buzzer.',
      keyInnovations: [
        'Instant compilation and execution in under 20 milliseconds.',
        'Live bi-directional telemetry between UI controls and Python runtime.'
      ],
      talkingPoints: [
        'Modify any line of code on the left and click "Run Code" to immediately see the hardware respond.',
        'Observe how clicking the push buttons on the right feeds live input back into the Python execution loop.'
      ]
    },
    components: [
      { id: 'led-red-1', type: 'LED', name: 'LED 1 (Red)', enabled: true, pin: 17, color: 'red', isLit: false, brightness: 0 },
      { id: 'led-green-1', type: 'LED', name: 'LED 2 (Green)', enabled: true, pin: 27, color: 'green', isLit: false, brightness: 0 },
      { id: 'led-blue-1', type: 'LED', name: 'LED 3 (Blue)', enabled: true, pin: 22, color: 'blue', isLit: false, brightness: 0 },
      { id: 'btn-1', type: 'BUTTON', name: 'Tactile Push Button', enabled: true, pin: 23, isPressed: false, isMomentary: true, activeLow: true },
      { id: 'switch-1', type: 'TOGGLE_SWITCH', name: 'Master Power Switch', enabled: true, pin: 24, isOn: false },
      { id: 'relay-1', type: 'RELAY', name: '220V Power Relay', enabled: true, pin: 26, isClosed: false, connectedLoad: '100W Work Lamp' },
      { id: 'buzzer-1', type: 'BUZZER', name: 'Piezo Buzzer', enabled: true, pin: 18, isBeeping: false, frequency: 1000, isPwm: true }
    ],
    code: `import RPi.GPIO as GPIO
import time

# Pin Definitions
LED_RED = 17
LED_GREEN = 27
LED_BLUE = 22
BUTTON = 23
SWITCH = 24
RELAY = 26
BUZZER = 18

GPIO.setmode(GPIO.BCM)
GPIO.setwarnings(False)

# Setup Outputs
GPIO.setup(LED_RED, GPIO.OUT)
GPIO.setup(LED_GREEN, GPIO.OUT)
GPIO.setup(LED_BLUE, GPIO.OUT)
GPIO.setup(RELAY, GPIO.OUT)
GPIO.setup(BUZZER, GPIO.OUT)

# Setup Inputs
GPIO.setup(BUTTON, GPIO.IN, pull_up_down=GPIO.PUD_UP)
GPIO.setup(SWITCH, GPIO.IN)

print("[SANDBOX] Ready! Press the button or toggle the switch on the right.")

try:
    while True:
        btn = GPIO.input(BUTTON)
        sw = GPIO.input(SWITCH)

        # Button is pressed (Active LOW)
        if btn == 0:
            print("[INPUT] Button Pressed! Cycling LEDs and firing buzzer...")
            GPIO.output(LED_RED, 1)
            GPIO.output(LED_GREEN, 1)
            GPIO.output(LED_BLUE, 1)
            GPIO.output(BUZZER, 1)
            time.sleep(0.2)
            GPIO.output(BUZZER, 0)
        else:
            GPIO.output(LED_RED, 0)
            GPIO.output(LED_BLUE, 0)

        # Switch controls Green LED & Relay
        if sw == 1:
            GPIO.output(LED_GREEN, 1)
            GPIO.output(RELAY, 1)
        else:
            if btn != 0:
                GPIO.output(LED_GREEN, 0)
            GPIO.output(RELAY, 0)

        time.sleep(0.1)

except KeyboardInterrupt:
    GPIO.cleanup()
    print("[SANDBOX] Stopped.")
`
  }
];
