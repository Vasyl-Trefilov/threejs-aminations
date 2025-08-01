import * as THREE from "three";
import { clickFunction } from "threejs-animations"; // import function

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
const renderer = new THREE.WebGLRenderer();
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const object1 = new THREE.Mesh(
  new THREE.BoxGeometry(),
  new THREE.MeshBasicMaterial({ color: 0x00ff00 })
);
scene.add(object1);
camera.position.z = 5;

let count = 0;

clickFunction(object1, camera, () => {
  /**
   * This callback function increments the `count` variable and logs its value.
   *
   * Notes:
   * - `count` starts at 0 and increments by 1 every time the object is clicked.
   * - The updated `count` value is logged to the console.
   */
  count++;
  console.log(count);
});
const animate = () => {
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
};

animate();
