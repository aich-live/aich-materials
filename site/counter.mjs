// Front elevation at 200 pixels per metre. Rectangles share edges.
// The benchmark uses the same ordered set of finishes as the initial view.
export const size = 256
export const width = 960
export const height = 540
export const surfaces = [
  { name: "Left pier", key: "brick-uk-natural", box: [0, 0, 160, 540] },
  { name: "Upper wall", key: "plaster-lime", box: [160, 0, 640, 206] },
  { name: "Right panel", key: "timber-oak-plain-plank", box: [800, 0, 160, 540] },
  { name: "Shelf", key: "wood-walnut", box: [160, 206, 640, 12] },
  { name: "Backsplash", key: "tile-handmade-dark", box: [160, 218, 640, 132] },
  { name: "Worktop", key: "stone-granite-black", box: [160, 350, 640, 10] },
  { name: "Counter front", key: "terrazzo-coarse", box: [160, 360, 640, 156] },
  { name: "Plinth", key: "tile-subway-dark", box: [160, 516, 640, 24] },
]

export const finishes = {
  "brick-uk-natural": "Clay brick",
  "plaster-lime": "Lime plaster",
  "timber-oak-plain-plank": "Oak planks",
  "wood-walnut": "Walnut",
  "tile-handmade-dark": "Green tile",
  "stone-granite-black": "Black granite",
  "terrazzo-coarse": "Terrazzo",
  "tile-subway-dark": "Subway tile",
  "tile-hexagon-light": "Hex tile",
  "stone-travertine": "Travertine",
  "brick-uk-glazed": "Glazed brick",
}
