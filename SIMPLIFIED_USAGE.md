# Simplified Gauge Usage Pattern

## Direct Gauge Creation

```javascript
import { RetroRoundGauge } from './components/gauges/round-gauge.js';
import { RetroTemperatureGauge } from './components/gauges/temperature-gauge.js';

// Create gauges directly - single source of truth
const gpuLoadGauge = new RetroRoundGauge('gpu-load-container', {
    title: 'GPU Load',
    min: 0,
    max: 100,
    warningLevel: 80,
    dangerLevel: 95,
    unit: '%',
    size: 'large'
});

const cpuTempGauge = new RetroTemperatureGauge('cpu-temp-container', {
    title: 'CPU Temp',
    min: 0,
    max: 100,
    warningLevel: 60,
    dangerLevel: 80,
    unit: '°C',
    size: 'medium'
});

// Update gauges - single setValue() call
function updateSensors(sensorData) {
    gpuLoadGauge.setValue(sensorData.gpu_usage);
    cpuTempGauge.setValue(sensorData.cpu_temperature);
}
```

## Key Benefits

1. **Single Source of Truth**: All gauge updates come from one place
2. **No Intermediary Abstractions**: Direct gauge instances, no managers
3. **Simple Configuration**: Only title, levels, and values differ between gauges
4. **Easy Stamping**: Identical gauges with different configs

## Implementation Summary

- Removed gauge managers completely
- GPU Display, CPU Display, and Dashboard Controller now use direct gauge instances
- All debugging and protection mechanisms stripped out
- Gauge classes simplified to essential methods only
- Clean setValue() interface for all updates