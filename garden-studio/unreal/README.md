# Unreal Garden Studio

Target: Unreal Engine 5.9 (released December 10, 2026). This is an implementation specification, not a compiled Unreal project.

Use desktop deferred rendering, Lumen global illumination/reflections, supported Nanite assets, virtual shadow maps, physically based scanned materials, cinematic cameras and procedural foliage. Use path tracing for offline reference frames, not interactive streaming. Source licensed vegetation, soil, paving and timber assets; record licenses. Build a representative UK residential garden, with commercial scenes separately. Do not imply postcode lookup reconstructs a real garden.

## Interaction contract
Website sends validated service state: areaM2, grassHeightCm, finish, weedRemoval, hedgeTrim, edging, patioCleaning, wasteRemoval, camera (overview/weeds/lawn/hedge), beforeAfter. Unreal responds with ready/error/stateApplied. Smooth camera transitions, orbit and close-up inspection; animate mowing, weeds disappearing and hedge trimming. Keep quotes and personal data in website, not renderer.

## Delivery
Use version-compatible Pixel Streaming infrastructure and GPU host near UK customers for premium desktop renderer. Verify exact UE5.9 infrastructure compatibility before deployment. Experimental WebAssembly/WebGPU mobile-renderer target is an evaluation track only. Keep existing browser configurator as fallback. No paid infrastructure or production deployment without owner approval.

## Acceptance
Test actual editor renders against photographic references, macro foliage detail, shadows, material fidelity, before/after accuracy, mobile Safari/Chrome input, latency, session isolation, reconnect and accessible fallback. Target 1080p/60 fps where host and network permit; measure rather than promise. Never publish a synthetic scene as an actual property.

## Blockers
Requires installed UE5.9 editor, licensed assets, compatible GPU and packaged project; none are supplied by this repository yet.
