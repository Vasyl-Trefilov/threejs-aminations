/**
 * Smoothly scales an object to a specified size when clicked.
 *
 * @param {THREE.Object3D} object - The 3D object to be scaled.
 * @param {THREE.Camera} camera - The camera used for determining the click position in the scene.
 * @param {number} duration - The duration of the scaling animation in seconds.
 * @param {number} scale - The target scale factor to apply to the object (e.g., 0.2 for a 20% increase).
 * @param {HTMLCanvasElement|null} [canvasChoose] - (Optional) A specific canvas element to listen for click events.
 *                                                  If null, the first `<canvas>` element in the document is used.
 * @param {boolean} [moveBack] - (Optional) If true, the object will move back to its original position after being clicked.
 *                                Defaults to `false`.
 * @returns {Function} A function to stop the scaling animation.
 *
 * The function listens for a click event and checks if the clicked object matches the provided object.
 * If matched, it animates the object's scale change smoothly over the specified duration.
 */

import * as THREE from "three";

const clickableObjectsScale = [];

export function clickScale(
  object,
  camera,
  duration,
  scale,
  canvasChoose = null,
  moveBack = false
) {
  if (typeof canvasChoose === "boolean") {
    moveBack = canvasChoose;
    canvasChoose = null;
  }
  let currentScale = object.scale.clone();
  let originalScale = object.scale.clone();
  const totalFrames = duration * 60;
  const scaleChangePerFrame = scale / totalFrames;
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
        startAnimation(closestObject);
      }
    }
  }

  function startAnimation() {
    if (object.userData.currentAnimation) {
      object.userData.currentAnimation.stop();
    }

    if (!object.userData.originalPosition) {
      object.userData.originalPosition = object.scale.clone();
    }

    const animation = {
      stop: function () {
        if (moveBack) {
          object.scale.setScalar(originalScale.x);
          currentScale.x = originalScale.x;
        } else {
          originalScale.x = currentScale.x;
        }
        object.userData.currentAnimation = null;
      },
    };

    object.userData.currentAnimation = animation;

    currentFrame = 0;

    animate(animation);
  }

  function animate(currentAnimation) {
    if (currentAnimation !== object.userData.currentAnimation) {
      return;
    }

    if (currentFrame < totalFrames) {
      object.scale.addScalar(scaleChangePerFrame);
      currentScale.x += scaleChangePerFrame;
      currentFrame++;
      requestAnimationFrame(() => animate(currentAnimation));
    } else {
      if (moveBack === false) {
        object.scale.setScalar((originalScale.x += scale));
      } else {
        object.scale.setScalar(originalScale.x + scale);
        currentScale.x = originalScale.x.clone();
      }
      object.userData.currentAnimation = null;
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
