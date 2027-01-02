# Digicam

An interactive collection of nine compact cameras from 2004 to 2022 and ClearCam, a custom iridescent camera. Drag a camera to turn it, use the front and back controls, or choose a finish. The arrow keys move between exhibits.

## Development

Use Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
```

## Checks and production preview

```sh
npm run lint
npm run typecheck
npm run build
npm run preview
```

## Camera hardware

Open blender/Digicam.blend in Blender 5.3. Each collection contains a housing, lens, rear hardware and directional pad. The website animates the lens and pad and supplies the interactive LCD, lighting and finishes. The Blender preview screens are blank. See [model references](REFERENCES.md).

From the project root, run `blender -b --factory-startup --python-exit-code 1 -P blender/build.py` to regenerate the blend file, previews, GLBs and rearFit.json. Save manual edits separately before rebuilding.

Darkroom switches the studio lighting. Move the pointer to reveal the opposite lighting. The trail flows back to the selected lighting after you stop. The CD archive has its own lighting button. Reduced motion and browsers without View Transitions use a direct switch. Blender uses procedural bump maps and thin film glass. Three.js recreates the surface grain and reflections in real time. Lettering uses approximations with local fonts when regenerating the geometry on macOS.

The cursor trail uses a velocity field. Faster motion widens the wake and scrolling adds momentum. Both light passes use the same live scene. Touch and reduced motion use the lighting switch.
