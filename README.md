# Furl

![Overlapping ribbons of pastel color bands, thinly outlined in black, fanning out from a point at the bottom of the canvas](screenshot.png)

Generator for wide flowing ribbons cut into many touching bands of color, as SVG.

https://bcullen.github.io/furl/

Furl is a companion to [Mandrel](https://github.com/bcullen/mandrel), which draws retro parallel lines. Each links to the other in its top bar. They keep separate saved designs, but share your saved palettes and light or dark theme.

## Features

- **Randomize all** makes a composition of overlapping ribbons that fan out from a point just off the canvas. The settings button beside it chooses what it makes: how many ribbons, how far they curl and spread, their bands, how often one ends in steps, and which palette they use. **Add a ribbon** and **Randomize this ribbon** follow the same settings, which are kept in your browser.
- Click a ribbon to select it, and drag it to move it. A ribbon has 2–8 **stations** along its length, each with a round handle on either edge and a square one that moves both. **Double-click** the ribbon to add a station; **Delete** removes the selected one.
- With the **Hand** tool (H), drag anywhere to move all the ribbons as one. **Shift** keeps the move horizontal or vertical; **Alt** snaps to the grid. Hold **Space** to use it for a moment; **V** goes back to **Select**.
- The rail left of the canvas flips the selected ribbon horizontally or vertically, or rotates it by ±15°.
- For each station: its width (0 pinches the ribbon to a point), and **Twist here**, which turns the ribbon over.
- For each ribbon: the number of bands, how uneven their widths are, how far apart they stop at the end of the ribbon (**Stepped end**), and up to 24 colors that are blended across the bands. **Reshuffle** picks new widths and steps.
- **Import colors**, under the palettes, takes hex values separated by spaces (`#f6c445 #e4572e #4a1942`). Apply them to the selected ribbon, or name them to save a new palette.
- With nothing selected: canvas size, background, and the outline round every band.
- Ribbons often run well past the canvas. **−** shows more of the space around it, to reach their far ends; **0** goes back.
- Export an `.svg` file, copy the SVG code, or copy a share link that holds the whole design. Your current design is autosaved in the browser, and you can save named ones from the Designs menu.

## Run locally

The interface code is in a git submodule, [tool-ui](https://github.com/bcullen/tool-ui), so clone with it:

```sh
git clone --recurse-submodules https://github.com/bcullen/furl.git
cd furl
git config submodule.recurse true              # git pull updates tool-ui too
git config push.recurseSubmodules check        # refuse to push before tool-ui is pushed
npm start          # python3 -m http.server 8000, then open http://localhost:8000
npm test           # node --test, no dependencies
```

If `tool-ui/` is empty, run `git submodule update --init`.

## Shared code

`tool-ui/` is pinned to one commit. To get its latest version, run `git submodule update --remote tool-ui`, test, and commit. To change it, see its [README](https://github.com/bcullen/tool-ui#change-it).
