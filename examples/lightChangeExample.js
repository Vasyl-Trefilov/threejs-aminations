// Don`t forget to import Three im html file.
import * as THREE from "three";
import { changeLightIntensity } from "threejs-anims"; // Function import for smooth light change.

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(0, 0, 4); // Position camera to see better how its works.

const canvas = document.getElementById("three-canvas"); // If you want to import scene in <canvas>
const renderer = new THREE.WebGLRenderer({ antialias: true, canvas });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const hemiLight = new THREE.HemisphereLight(0xffffff, 0x666666, 10); // Intensity is 10.
scene.add(hemiLight);
hemiLight.position.set(0, 3, 0); // Change Y position to cover top and bot part.
changeLightIntensity(hemiLight, 5, 0.1, -5); // hemiLight - THREE.Light; 5 duration in sec; 0.1 interval in sec; -5 intensity change.

// Add cube for example.
const cubeGeometry = new THREE.BoxGeometry(1);
const cubeMaterial = new THREE.MeshStandardMaterial(0xffff00); // Standard material to interact with light.
const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
scene.add(cube);

function animate() {
  requestAnimationFrame(animate);
  renderer.render(camera, scene);
}
animate();
