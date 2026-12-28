# ASTER COURT · Residence

An interactive architectural concept for a boutique residence, built as a navigable 3D property experience with Three.js.

**[Open the live architectural tour](https://aster-court-residence.embarko.app/)**

## Experience

- Explore three furnished residences, a lobby, two basement levels, and planted rooftop terrace.
- Cinematic exterior fly-ins and eye-level walks between rooms.
- Architectural floor plans, 3D cutaways, and true overhead views.
- Daylight, dawn, sunset and nighttime lighting, with an optional automatic cycle.
- Choose camera motion independently of the device's reduced-motion setting.
- WebGL2 rendering and built-in software fallback.

## Gallery

| Exterior | Residence interior |
| --- | --- |
| ![Exterior](docs/screenshots/exterior.jpg) | ![Interior](docs/screenshots/interior.jpg) |

## Run locally

Requires Node.js for build/check commands, and a modern browser for the tour. Three.js is bundled locally.

~~~sh
node build.mjs
cd dist
python -m http.server 8080
~~~

Open http://localhost:8080. Select a floor, click **Visit residence**, then choose a room; use the guide for motion controls. The **Film** button replays the arrival.

## Verification

~~~sh
node checks/geometry.mjs
node checks/routes.mjs
node checks/arrival.mjs
~~~

The source is recovered from the published tour, including its final camera-motion preference control. Only the host's injected promotional badge is omitted from the standalone source.

## Architecture

- **src/structure.js** – levels and building geometry
- **src/facade.js**, **src/grounds.js** – exterior and landscape
- **src/interior.js** – furnished apartments
- **src/walkthrough.js** – camera routes and cinematic approaches
- **src/atmosphere.js**, **src/neighborhood.js** – lighting and street context
- **src/floorplan.js**, **src/software.js** – plan view and fallback renderer
- **vendor/** – pinned Three.js and OrbitControls, with the original MIT license

## Credits

Interior design references: [Holmen Abode](https://normcph.com/project/holmen-abode/), [262 Fifth Avenue](https://normcph.com/project/262-fifth-avenue-2/), and [Strandgården](https://normcph.com/project/strandgarden/). The models and materials were made for this visualization; no editorial photographs are embedded. Three.js and OrbitControls retain their original MIT license.

Illustrative architectural concept only. Not a measured survey, construction document, or engineering certification.

