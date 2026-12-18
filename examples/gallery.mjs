// One offscreen renderer supplies static previews. Each mesh uses metre UVs.
// Reuse the lighting environment across the room and all catalogue entries.
import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { catalogue } from "../dist/index.js";
import { materialFor } from "../dist/three.js";

const renderer = new T.WebGLRenderer({ antialias: true });
const environment = new T.PMREMGenerator(renderer).fromScene(new RoomEnvironment()).texture;
const scene = new T.Scene();
scene.environment = environment;
scene.background = new T.Color(0xe9e6de);
const sun = new T.DirectionalLight(0xfff4e2, 1.8);
sun.position.set(-2, 5, 4);
scene.add(sun);
const group = new T.Group();
scene.add(group);
const toggle = document.querySelector("input");
const materials = new Map();

function finish(key) {
  const antiTiling = toggle.checked;
  const id = key + antiTiling;
  if (!materials.has(id)) materials.set(id, materialFor(key, { size: 256, antiTiling }));
  return materials.get(id);
}

function mesh(geometry, key, x, y, z) {
  const object = new T.Mesh(geometry, finish(key));
  object.position.set(x, y, z);
  group.add(object);
  return object;
}

function render(canvas, span, eye, target) {
  const { width, height } = canvas;
  const h = span * height / width;
  const camera = new T.OrthographicCamera(-span, span, h, -h, 0.1, 50);
  camera.position.set(...eye);
  camera.lookAt(...target);
  renderer.setSize(width, height);
  renderer.render(scene, camera);
  canvas.getContext("2d").drawImage(renderer.domElement, 0, 0);
  for (const child of group.children) child.geometry.dispose();
  group.clear();
}

function box(key, w, h, d, x, y, z) {
  const geometry = new T.BoxGeometry(w, h, d);
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, uv.getX(i) * (i < 8 ? d : w), uv.getY(i) * (i >= 8 && i < 16 ? d : h));
  }
  return mesh(geometry, key, x, y, z);
}

const select = document.querySelector("select");
function room() {
  box(select.value, 5, 0.12, 3, 0, -0.06, 0);
  box("plaster-skim", 5, 2.6, 0.12, 0, 1.3, -1.5);
  box("mineral-stretcher", 0.12, 2.6, 3, -2.5, 1.3, 0);
  box("wood-walnut", 2.6, 0.32, 0.95, -0.7, 0.2, -0.75);
  for (const x of [-1.33, -0.07]) {
    box("weave-twill", 1.24, 0.18, 0.75, x, 0.45, -0.65);
    box("weave-twill", 1.24, 0.72, 0.22, x, 0.72, -1.14);
  }
  box("weave-rug-flat", 2.8, 0.02, 1.3, -0.5, 0.01, 0.48);
  box("metal-brushed", 0.48, 0.5, 0.48, 1.35, 0.25, -0.5);
  box("stone-marble", 0.85, 0.06, 0.85, 1.35, 0.53, -0.5);
  mesh(new T.SphereGeometry(0.22, 48, 32), "ceramic-terracotta", 1.35, 0.78, -0.5);
  render(document.querySelector("#room"), 5.2, [4, 4.4, 8], [0, 1, 0]);
}

for (const { key } of catalogue) select.add(new Option(key, key));
select.value = "wood-oak-plain";
select.onchange = room;
let generation = 0;
async function previews() {
  const token = ++generation;
  room();
  document.querySelector("main").replaceChildren();
  for (const { key, metres } of catalogue) {
    if (token !== generation) return;
    const figure = document.createElement("figure");
    figure.innerHTML = `<canvas width="640" height="360"></canvas>
      <figcaption>${key}<small>${metres.join(" × ")}</small></figcaption>`;
    document.querySelector("main").append(figure);
    const ball = new T.SphereGeometry(0.5, 64, 48);
    const uv = ball.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.PI, uv.getY(i) * Math.PI / 2);
    mesh(ball, key, 0.66, 0, 0);
    mesh(new T.PlaneGeometry(1, 1), key, -0.58, 0, 0);
    render(figure.querySelector("canvas"), 1.51, [0, 0, 6], [0, 0, 0]);
    await new Promise(requestAnimationFrame);
  }
}
toggle.onchange = previews;
await previews();
