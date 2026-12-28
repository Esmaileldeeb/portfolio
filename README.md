<p align="center">
  <a href="https://esmaileldeeb.vercel.app/"><img src="assets/screenshot.webp" alt="Portfolio home page with a 3D robot dog" width="100%"></a>
</p>

# Portfolio

My personal site, live at **[esmaileldeeb.vercel.app](https://esmaileldeeb.vercel.app/)**. It presents my robotics and embedded systems work through interactive 3D models.

## Features

- **32 project pages,** each with a 3D model you can turn, start and stop
- **Eight machines on the home page** built from one shared pool of parts. As you scroll, each one comes apart and becomes the next
- **Hands-on demos:** water plants with the FarmBot, resize a case and download its STL in Warsha, and take the Neper's Eye board apart
- **Realistic materials drawn in code:** printed layers, brushed metal, wood grain, circuit boards and solar cells, with no 3D files to download
- **Menu with project search,** and pictures that carry over from page to page
- **Route a board:** a four-level circuit puzzle, playable by touch, mouse or keyboard
- **Robotics roadmap** that adapts to the visitor's goal and starting level
- **Considerate by default:** respects reduced-motion settings, pauses when out of view, and shows pictures if WebGL is unavailable

## Setup

There is nothing to install. Serve the folder with any static server:

```bash
git clone https://github.com/Esmaileldeeb/portfolio.git
cd portfolio
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Usage

**Projects** live in `projects.js`. After editing it, rebuild the pages and sitemap:

```bash
node tools/build.js
```

A new project also needs a model in `models.js` and a picture in `img/p/`. `tools/cards.js` takes the picture with Playwright.

**Everything else** (resume, teaching, roadmap, consultation topics) is in the lists at the top of `site.js`. The puzzle boards are the `LEVELS` list at the top of `game.js`.

## Project structure

```text
.
├── index.html        Home page
├── projects/         Generated project pages (edit projects.js, not these)
├── farmbot/ warsha/ neper-eye/   Hand-made project pages with their own demos
├── resume/ play/ roadmap/
├── projects.js       Every project: text, tools, model and links
├── site.js           Resume, teaching, roadmap and consultation content
├── kit.js            Shapes, materials and lighting for the 3D models
├── models.js         The 3D models
├── machines.js       Home page scroll animation
├── viewer.js         Model viewer on the project pages
├── studio.js         Scene used by the three hand-made demos
├── game.js           Circuit board puzzle
├── nav.js, *.css     Menu and styles
├── tools/            Page builder and card photographer
├── img/, assets/     Pictures
└── three.min.js      Three.js r128
```

<!-- TODO: add a Roadmap section when you have planned work to list -->

## License

The code is released under the [MIT License](LICENSE). My name, logo, resume text and images are not covered by it, so please replace them if you reuse the site.

## Credits

- The humanoid robot started from [InMoov](https://inmoov.fr) by Gaël Langevin
- [Three.js](https://threejs.org/) (MIT)
- [Archivo](https://fonts.google.com/specimen/Archivo), [Figtree](https://fonts.google.com/specimen/Figtree) and [IBM Plex Sans Arabic](https://fonts.google.com/specimen/IBM+Plex+Sans+Arabic) from Google Fonts
