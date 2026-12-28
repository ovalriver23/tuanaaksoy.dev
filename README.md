# tuanaaksoy.dev

My personal website. Thousands of particles write my name, then turn into a new shape for each
section as you scroll: a QR code, a tennis court, a rescue robot, a heartbeat and more.

**Live:** https://tuanaaksoy.dev

## Tech

Plain HTML, CSS and JavaScript modules with WebGL. No framework, no dependencies and no build step,
so what is in this repository is exactly what the browser runs.

## Run it locally

JavaScript modules need a web server:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Structure

```
index.html              Content, in Turkish
css/
  base.css              Colour tokens, reset, typography
  layout.css            Navigation, sections, projects page
  effects.css           Toast and other overlays
js/
  main.js               Entry point, connects the modules
  config.js             Scene order and colours
  router.js             Hash routes and scroll progress
  i18n.js, locales/     Turkish and English texts
  theme.js              Syncs CSS colours with the scene
  easterEggs.js         Spoilers
  scene/
    ParticleScene.js    WebGL setup and render loop
    shaders.js          Particle movement on the GPU
    shapes/             One file per shape
```

## How it works

1. Each file in `shapes/` returns a function that places one particle: `[x, y, z, brightness]`.
2. All shapes are uploaded to the GPU once. Two are active at a time: the current and the next.
3. The router turns the scroll position into a number such as `2.5`, half-way between scenes 2 and 3.
4. The vertex shader blends each particle between the two shapes, and adds the scene's own movement.

## Add a scene

1. Create a shape in `js/scene/shapes/` and register it in `shapes/index.js`.
2. Add a `<section>` to `index.html`, and its texts to both files in `js/locales/`.
3. Add an entry at the same position in `SCENES` in `js/config.js`.
4. Effect numbers in `shaders.js` follow that order, so shift the ones after it.

## Accessibility

The site respects `prefers-reduced-motion`, works with the keyboard, and shows its content without WebGL.
