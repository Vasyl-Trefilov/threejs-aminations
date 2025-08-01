/**
 * Smoothly moves an object to a new position when clicked.
 *
 * @param {THREE.Object3D} object - The 3D object to be moved.
 * @param {THREE.Camera} camera - The camera used to determine the click position in the scene.
 * @param {number} duration - The duration of the movement animation in seconds.
 * @param {Array<number>} move - The target movement offsets [x, y, z] relative to the current position.
 * @param {HTMLCanvasElement|null} [canvasChoose] - (Optional) A specific canvas element to listen for click events.
 *                                                  If null, the first `<canvas>` element in the document is used.
 * @param {boolean} [moveBack] - (Optional) If true, the object will move back to its original position after being clicked.
 *                               Defaults to `false`.
 * @returns {Function} A function to stop the movement animation.
 * This function listens for a click event and checks if the clicked object matches the provided object.
 * If matched, it animates the object's position smoothly over the specified duration.
 *
 * Notes:
 * - The `move` parameter specifies the relative offset for each axis.
 * - Only the clicked object will execute the animation.
 */

import * as THREE from "three";

const clickableObjectsMove = [];

export function clickMove(
  object,
  camera,
  duration,
  move,
  canvasChoose = null,
  moveBack = true
) {
  if (typeof canvasChoose === "boolean") {
    moveBack = canvasChoose;
    canvasChoose = null;
  }
  let currentPosition = object.position.clone();
  let originalPosition = object.position.clone();
  const totalFrames = duration * 60;
  let x = object.position.x;
  let y = object.position.y;
  let z = object.position.z;

  let xChangePerFrame = move[0] / totalFrames;
  let yChangePerFrame = move[1] / totalFrames;
  let zChangePerFrame = move[2] / totalFrames;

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
  clickableObjectsMove.push(object);

  function initClickHandler() {
    window.addEventListener("click", onMouseClick, false);
  }

  function onMouseClick(event) {
    const rect = canvas.getBoundingClientRect();

    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(clickableObjectsMove);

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

    if (!obj.userData.originalPosition) {
      obj.userData.originalPosition = obj.position.clone();
    }

    const animation = {
      stop: function () {
        if (moveBack) {
          x = originalPosition.x;
          y = originalPosition.y;
          z = originalPosition.z;
          currentPosition = originalPosition.clone();
        } else {
          originalPosition = currentPosition.clone();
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
      obj.position.set(x, y, z);
      currentPosition.x += xChangePerFrame;
      currentPosition.y += yChangePerFrame;
      currentPosition.z += zChangePerFrame;
      currentFrame++;
      requestAnimationFrame(() => animate(currentAnimation, obj));
    } else {
      if (moveBack === false) {
        obj.position.set(
          (originalPosition.x += move[0]),
          (originalPosition.y += move[1]),
          (originalPosition.z += move[2])
        );
      } else {
        obj.position.set(
          originalPosition.x + move[0],
          originalPosition.y + move[1],
          originalPosition.z + move[2]
        );
        x = originalPosition.x;
        y = originalPosition.y;
        z = originalPosition.z;
        currentPosition = originalPosition.clone();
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
