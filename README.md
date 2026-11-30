# Lampbench

An interactive page that explains **series and parallel circuits** with two lamps on one mains supply.

- **3D bench**: a supply box and two lamps on wooden boards. Drag to rotate, click a bulb to take it out, click the red rocker to switch the mains on or off. Wires are rebuilt when you change how the lamps are connected, and glowing dots show the current.
- **Schematic**: the same circuit drawn with standard symbols, with animated current.
- **Circuit panel**: switch between *in a chain* (series) and *side by side* (parallel), remove bulbs, and pick the mains voltage (100–240 V) and frequency (50/60 Hz). Live readouts show the voltage, current, power and light output of each lamp.
- **Maths tab**: the full working (R = V²/P, series and parallel resistance, currents, power, light output, AC peak voltage) for the selected supply.
- **Experiments**: four guided experiments that tick themselves off when you do them.

## Physics model

Each bulb is a 60 W incandescent lamp rated for the selected mains voltage. It is modelled as a fixed resistor at its hot value, R = V² / P. Light output uses the incandescent rule of thumb lumens ∝ (V / V_rated)^3.4, which is why two bulbs in series look far dimmer than their quarter-power would suggest. The page notes that a real filament's resistance drops when it runs cooler.

## Running it

It is a single static file with no build step. Open `index.html` in a browser, or deploy the repository to any static host (Vercel, Netlify, GitHub Pages).

Three.js r128 and its OrbitControls load from public CDNs. If WebGL is unavailable, the page falls back to the schematic view.
