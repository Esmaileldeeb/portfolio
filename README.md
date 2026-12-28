<p align="center">
  <a href="https://esmaileldeeb.vercel.app/"><img src="assets/screenshot.webp" alt="Portfolio home page with a 3D robot dog" width="100%"></a>
</p>

# Portfolio

My personal site, live at **[esmaileldeeb.vercel.app](https://esmaileldeeb.vercel.app/)**. It presents my robotics and embedded systems work through eight 3D machines built from one shared pool of parts. As you scroll, each machine comes apart and its pieces fly into place as the next one.

## Features

- **Eight animated machines:** robot dog, FarmBot, ROV, competition robot, humanoid, sensor board, 3D printer and robotic arm
- **Modelled in code:** every machine is made of boxes and cylinders drawn with instanced meshes, so there are no 3D model files to download
- **Touch and mouse control:** swipe to turn a machine, with a separate scroll layout for phones
- **Considerate by default:** respects reduced-motion settings, pauses when out of view, and still works as a page if WebGL is unavailable
- **Three project pages with working demos:** water plants with the FarmBot, resize a case and download its STL in Warsha, and take the Neper's Eye board apart
- **Route a board:** a four-level circuit board routing puzzle with two layers and vias, playable by touch, mouse or keyboard
- **Robotics roadmap** that adapts to the visitor's goal and starting level
- **Project list** that filters by field
- **Resume** that copies as plain text
- **Consultation form** that prepares a WhatsApp message; nothing is sent until the visitor presses send

## Setup

There is no build step and nothing to install. Serve the folder with any static server:

```bash
git clone https://github.com/Esmaileldeeb/portfolio.git
cd portfolio
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Usage

Most of the content lives in plain lists near the bottom of `index.html`, under the comment `CONTENT: edit these lists to update the site`:

| List | What it controls |
|:--|:--|
| `WORK`, `FIELDS` | Projects and their filter buttons |
| `JOBS`, `LEAD` | Experience, leadership and judging |
| `SKILLS`, `AWARDS`, `EDU` | The rest of the resume |
| `KITS` | Paradox kits by grade |
| `HELP` | Consultation topics |
| `GOALS`, `LEVELS`, `ROAD` | The robotics roadmap |

The puzzle boards are the `LEVELS` list at the top of `game.js`. Each machine is a function in `machines.js`. The background colour of a section comes from its `data-w` attribute in `index.html`.

## Project structure

```text
.
├── index.html        Page, styles and content
├── machines.js       3D machines and scroll animation
├── farmbot/          FarmBot page and gantry demo
├── warsha/           Warsha page and parametric case
├── neper-eye/        Neper's Eye page and board demo
├── studio.js         Lights, camera, materials and shapes for the project pages
├── project.css       Styles for the project pages
├── game.js           Circuit board routing puzzle
├── three.min.js      Three.js r128
├── img/              Warsha screenshots and share image
├── assets/           README screenshot
├── favicon.svg/.png
├── robots.txt
└── sitemap.xml
```

<!-- TODO: add a Roadmap section when you have planned work to list -->

## License

The code is released under the [MIT License](LICENSE). My name, logo, resume text and images are not covered by it, so please replace them if you reuse the site.

## Credits

- [Three.js](https://threejs.org/) (MIT)
- [Archivo](https://fonts.google.com/specimen/Archivo), [Figtree](https://fonts.google.com/specimen/Figtree) and [IBM Plex Sans Arabic](https://fonts.google.com/specimen/IBM+Plex+Sans+Arabic) from Google Fonts
