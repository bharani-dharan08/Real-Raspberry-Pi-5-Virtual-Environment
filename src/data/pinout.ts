import { PinState } from '../types';

export const INITIAL_RPI_PINS: PinState[] = [
  // Odd pins (Left Column on standard header)
  { physicalPin: 1, bcmPin: null, name: '3V3 Power', type: 'POWER_3V3', mode: 'UNCONFIGURED', value: 1, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 2, bcmPin: null, name: '5V Power', type: 'POWER_5V', mode: 'UNCONFIGURED', value: 1, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 3, bcmPin: 2, name: 'GPIO 2 (I2C SDA)', type: 'GPIO', mode: 'UNCONFIGURED', value: 1, pwmDuty: 0, pullUpDown: 'UP' },
  { physicalPin: 4, bcmPin: null, name: '5V Power', type: 'POWER_5V', mode: 'UNCONFIGURED', value: 1, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 5, bcmPin: 3, name: 'GPIO 3 (I2C SCL)', type: 'GPIO', mode: 'UNCONFIGURED', value: 1, pwmDuty: 0, pullUpDown: 'UP' },
  { physicalPin: 6, bcmPin: null, name: 'Ground', type: 'GROUND', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 7, bcmPin: 4, name: 'GPIO 4 (GPCLK0)', type: 'GPIO', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 8, bcmPin: 14, name: 'GPIO 14 (UART TXD)', type: 'GPIO', mode: 'UNCONFIGURED', value: 1, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 9, bcmPin: null, name: 'Ground', type: 'GROUND', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 10, bcmPin: 15, name: 'GPIO 15 (UART RXD)', type: 'GPIO', mode: 'UNCONFIGURED', value: 1, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 11, bcmPin: 17, name: 'GPIO 17', type: 'GPIO', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 12, bcmPin: 18, name: 'GPIO 18 (PWM0)', type: 'GPIO', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 13, bcmPin: 27, name: 'GPIO 27', type: 'GPIO', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 14, bcmPin: null, name: 'Ground', type: 'GROUND', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 15, bcmPin: 22, name: 'GPIO 22', type: 'GPIO', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 16, bcmPin: 23, name: 'GPIO 23', type: 'GPIO', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 17, bcmPin: null, name: '3V3 Power', type: 'POWER_3V3', mode: 'UNCONFIGURED', value: 1, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 18, bcmPin: 24, name: 'GPIO 24', type: 'GPIO', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 19, bcmPin: 10, name: 'GPIO 10 (SPI MOSI)', type: 'GPIO', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 20, bcmPin: null, name: 'Ground', type: 'GROUND', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 21, bcmPin: 9, name: 'GPIO 9 (SPI MISO)', type: 'GPIO', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 22, bcmPin: 25, name: 'GPIO 25', type: 'GPIO', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 23, bcmPin: 11, name: 'GPIO 11 (SPI SCLK)', type: 'GPIO', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 24, bcmPin: 8, name: 'GPIO 8 (SPI CE0)', type: 'GPIO', mode: 'UNCONFIGURED', value: 1, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 25, bcmPin: null, name: 'Ground', type: 'GROUND', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 26, bcmPin: 7, name: 'GPIO 7 (SPI CE1)', type: 'GPIO', mode: 'UNCONFIGURED', value: 1, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 27, bcmPin: 0, name: 'GPIO 0 (ID_SD)', type: 'ID_EEPROM', mode: 'UNCONFIGURED', value: 1, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 28, bcmPin: 1, name: 'GPIO 1 (ID_SC)', type: 'ID_EEPROM', mode: 'UNCONFIGURED', value: 1, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 29, bcmPin: 5, name: 'GPIO 5', type: 'GPIO', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 30, bcmPin: null, name: 'Ground', type: 'GROUND', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 31, bcmPin: 6, name: 'GPIO 6', type: 'GPIO', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 32, bcmPin: 12, name: 'GPIO 12 (PWM0)', type: 'GPIO', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 33, bcmPin: 13, name: 'GPIO 13 (PWM1)', type: 'GPIO', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 34, bcmPin: null, name: 'Ground', type: 'GROUND', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 35, bcmPin: 19, name: 'GPIO 19 (PWM1)', type: 'GPIO', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 36, bcmPin: 16, name: 'GPIO 16', type: 'GPIO', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 37, bcmPin: 26, name: 'GPIO 26', type: 'GPIO', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 38, bcmPin: 20, name: 'GPIO 20', type: 'GPIO', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 39, bcmPin: null, name: 'Ground', type: 'GROUND', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
  { physicalPin: 40, bcmPin: 21, name: 'GPIO 21', type: 'GPIO', mode: 'UNCONFIGURED', value: 0, pwmDuty: 0, pullUpDown: 'NONE' },
];

export function getPinByBcm(pins: PinState[], bcm: number): PinState | undefined {
  return pins.find((p) => p.bcmPin === bcm);
}

export function getPinByPhysical(pins: PinState[], physicalNumber: number): PinState | undefined {
  return pins.find((p) => p.physicalPin === physicalNumber);
}
