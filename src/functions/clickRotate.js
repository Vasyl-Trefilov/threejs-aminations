/**
 * Smoothly rotates an object to a specified angle when clicked.
 *
 * @param {THREE.Object3D} object - The 3D object to be rotated.
 * @param {THREE.Camera} camera - The camera used to determine the click position in the scene.
 * @param {number} duration - The duration of the rotation animation in seconds.
 * @param {Array<number>} rotation - The target rotation angles in degrees for each axis [x, y, z].
 * @param {HTMLCanvasElement|null} [canvasChoose=null] - The canvas element to listen for mouse events. If null, the first available canvas will be used.
 * @param {boolean} [moveBack=false] - If true, the object will rotate back to its original position after the animation completes. If false, it will stay at the target rotation.
 * @returns {Function} A function to stop the rotation animation.
 *
 * This function listens for a click event on the canvas and checks if the clicked object matches the provided object.
 * If matched, it animates the object's rotation smoothly over the specified duration.
 *
 * Notes:
 * - Rotation angles are provided in degrees but are converted to radians internally for proper 3D calculations.
 * - The animation occurs only for the clicked object and will stop if another object is clicked or the stop function is called.
 * - The function also supports a "move back" feature where the object will return to its original rotation after the animation.
 * - The rotation is performed frame-by-frame, with smooth interpolation between the current and target angles.
 * - The function uses raycasting to detect clicks on the 3D object and trigger the animation.
 */

import * as THREE from "three";

const clickableObjectsRotate = [];

export function clickRotate(
  object,
  camera,
  duration,
  rotation,
  canvasChoose = null,
  moveBack = false
) {
  if (typeof canvasChoose === "boolean") {
    moveBack = canvasChoose;
    canvasChoose = null;
  }
  let currentRotation = object.rotation.clone();
  let originalRotation = object.rotation.clone();
  const totalFrames = duration * 60;

  let x = object.rotation.x;
  let y = object.rotation.y;
  let z = object.rotation.z;

  const xChangePerFrame = (rotation[0] * (Math.PI / 180)) / totalFrames;
  const yChangePerFrame = (rotation[1] * (Math.PI / 180)) / totalFrames;
  const zChangePerFrame = (rotation[2] * (Math.PI / 180)) / totalFrames;

  let currentFrame = 0;
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2();

  if (!object.userData.currentAnimation) {
    object.userData.currentAnimation = null;
  }
  let canvas;
  if (canvasChoose == null) {
    canvas = document.querySelector("canvas");
  } else {
    canvas = canvasChoose;
  }
  clickableObjectsRotate.push(object);

  function initClickHandler() {
    window.addEventListener("click", onMouseClick, false);
  }

  function onMouseClick(event) {
    const rect = canvas.getBoundingClientRect();

    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(clickableObjectsRotate);

    if (intersects.length > 0) {
      const closestObject = intersects[0].object;
      if (closestObject === object) {
        startAnimation(closestObject);
      }
    }
  }

  function startAnimation(obj) {
    if (obj.userData.currentAnimation) {
      obj.userData.currentAnimation.stop();
    }

    if (!obj.userData.originalRotation) {
      obj.userData.originalRotation = obj.rotation.clone();
    }

    const animation = {
      stop: function () {
        if (moveBack) {
          x = originalRotation.x;
          y = originalRotation.y;
          z = originalRotation.z;
          currentRotation = originalRotation.clone();
        } else {
          originalRotation = currentRotation.clone();
        }
        obj.userData.currentAnimation = null;
      },
    };
    obj.userData.currentAnimation = animation;

    currentFrame = 0;
    animate(animation, obj);
  }

  function animate(currentAnimation, obj) {
    if (currentAnimation !== obj.userData.currentAnimation) {
      return;
    }
    if (currentFrame < totalFrames) {
      x += xChangePerFrame;
      y += yChangePerFrame;
      z += zChangePerFrame;
      obj.rotation.set(x, y, z);
      currentRotation.x += xChangePerFrame;
      currentRotation.y += yChangePerFrame;
      currentRotation.z += zChangePerFrame;
      console.log(
        object.rotation.y * (180 / Math.PI),
        currentRotation.y * (180 / Math.PI),
        y * (180 / Math.PI)
      );

      currentFrame++;
      requestAnimationFrame(() => animate(currentAnimation, obj));
    } else {
      if (moveBack === false) {
        obj.rotation.set(
          (originalRotation.x = currentRotation.x),
          (originalRotation.y = currentRotation.y),
          (originalRotation.z = currentRotation.z)
        );
      } else {
        obj.rotation.set(
          currentRotation.x,
          currentRotation.y,
          currentRotation.z
        );
        console.log(object.rotation.y, y * (180 / Math.PI));
        x = originalRotation.x;
        y = originalRotation.y;
        z = originalRotation.z;
        currentRotation = originalRotation.clone();
      }

      obj.userData.currentAnimation = null;
    }
  }

  initClickHandler();

  return {
    stop: function () {
      if (object.userData.currentAnimation) {
        object.userData.currentAnimation.stop();
      }
    },
  };
}
