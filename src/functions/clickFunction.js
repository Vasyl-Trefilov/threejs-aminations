/**
 * Executes a specified function when a 3D object is clicked.
 *
 * @param {THREE.Object3D} object - The 3D object to be clicked.
 * @param {THREE.Camera} camera - The camera used to determine the click position in the scene.
 * @param {Function} functionParam - The function to be executed when the object is clicked.
 * @returns {any} The result of the executed function.
 *
 * This function listens for a click event on the canvas and checks if the clicked object matches the provided object.
 * If matched, it triggers the specified function (`functionParam`).
 *
 * Notes:
 * - The function uses raycasting to detect clicks on the 3D object in the scene.
 * - The provided function (`functionParam`) will be executed immediately upon a successful click.
 * - Only the first object in the `clickableObjectsScale` array will be clickable for this function.
 * - The raycasting is performed in the context of the provided camera to ensure accurate detection of clicks in the 3D space.
 */

import * as THREE from "three";

const clickableObjectsScale = [];

export function clickFunction(object, camera, functionParam) {
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  const canvas = document.querySelector("canvas");

  clickableObjectsScale.push(object);

  function initClickHandler() {
    window.addEventListener("click", onMouseClick, false);
  }

  function onMouseClick(event) {
    const rect = canvas.getBoundingClientRect();

    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);

    const intersects = raycaster.intersectObjects(clickableObjectsScale);

    if (intersects.length > 0) {
      const closestObject = intersects[0].object;
      if (closestObject === object) {
        functionParam();
      }
    }
  }

  // return functionParam();
}
