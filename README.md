# Class 10 Science Bench

Interactive labs for the CBSE Class 10 Science syllabus. Each lab follows a chapter of the NCERT textbook. You change something, watch what happens, read the worked maths, then answer a five-question "Check yourself" quiz with explanations.

| Page | Chapter | What you can do |
| --- | --- | --- |
| `index.html` | — | Hub: every lab, with your quiz and experiment progress |
| `optics.html` | 9 · Light: Reflection and Refraction | Ray diagrams for concave/convex mirrors and lenses; drag the object; mirror and lens formulae, magnification, power; NCERT image-formation tables with the current case highlighted |
| `prism.html` | 10 · The Human Eye and the Colourful World | Snell's-law ray tracing through a prism; dispersion into VIBGYOR; deviation for each colour; least deviation; total internal reflection; Newton's second inverted prism |
| `ohms-law.html` | 11 · Electricity | Change a wire's material, length and diameter and the number of cells; plug key; ammeter and voltmeter readings; live V–I graph with pinned comparisons; R = ρL/A worked out; resistivity table |
| `series-parallel.html` | 11 · Electricity | Lampbench: a 3D bench with two lamps on mains wired in series or parallel; remove bulbs; 100–240 V and 50/60 Hz; full maths |
| `ph-scale.html` | 2 · Acids, Bases and Salts | Test 15 everyday substances with 6 indicators; titrate 0.10 M HCl with 0.10 M NaOH and plot the pH curve |

## Models and simplifications

Each page states where it simplifies. In short:

- **Optics:** thin mirrors and lenses, paraxial rays, New Cartesian sign convention. Vertical distances are drawn at a larger scale than horizontal ones so that the images are easy to see; this does not change where the image forms.
- **Prism:** Cauchy fits for typical crown and dense flint glass. The "draw the colours 3× further apart" option only affects the drawing; every number uses real refractive indices.
- **Ohm's law:** an ideal cell (1.5 V, no internal resistance) and typical resistivities at 20 °C. The page warns when the current would be unrealistically high.
- **pH:** typical pH values for everyday substances. The titration is an ideal strong acid and strong base at 25 °C, including water's own ions.
- **Lampbench:** 60 W filament lamps treated as fixed resistances at their hot value, with light output ∝ (V/V_rated)^3.4.

## Structure

- `assets/lab.css`: shared design tokens (light and dark themes) and components
- `assets/lab.js`: shared helpers (`window.Lab`): sliders, choice groups, quiz engine, safe `localStorage`, number formatting
- Each lab is a single HTML file with its own simulation script.

Quiz answers and experiment progress are saved in the browser's `localStorage` only.

## Running it

It is a static site with no build step. Serve the folder with any static server (for example `python3 -m http.server`) or deploy it to Vercel, Netlify or GitHub Pages. Opening `index.html` directly from disk also works.

Fonts come from Google Fonts. Lampbench loads Three.js r128 from public CDNs and falls back to its schematic view if WebGL is unavailable.
