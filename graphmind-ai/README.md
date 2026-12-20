# GRAPHMIND AI

A multi-page interactive graph theory and algorithm visualization portfolio project.

## Pages
- `index.html` — Landing page
- `explore.html` — Graph theory fundamentals
- `algorithms.html` — BFS and Dijkstra explanations
- `playground.html` — Interactive graph with working BFS and Dijkstra execution
- `docs.html` — Technical documentation and roadmap
- `about.html` — Project mission and portfolio notes

## Run locally
Use Python 3: `python -m http.server 8000`, then open `http://localhost:8000`.

## Stack in this prototype
- HTML, CSS, vanilla JavaScript
- Three.js (ambient 3D particle environment, loaded from CDN)
- Canvas API (interactive weighted graph rendering)
- Google Fonts: Manrope, Space Grotesk, DM Mono

## Implemented functionality
- Responsive six-page navigation
- Animated Three.js particle environment with graceful fallback
- Interactive graph visualization
- BFS traversal with animated visit order
- Dijkstra shortest path with path cost
- Selectable start and target nodes; click graph node to set start
- Reset control and execution log

## Important scope notes
This is a front-end educational prototype. It does not currently include a backend, user accounts, cloud persistence, a graph editor, or automated test suite. The roadmap labels unimplemented items as planned. External fonts and Three.js are loaded from CDNs, so internet access is required for those assets.

## Before using in an application
Add your own authorship statement, screenshots, a short demo video, tests, and a technical case study. Verify all features and accessibility on target browsers. Do not claim planned features as completed.
