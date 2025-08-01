/**
 * Smoothly changes the intensity of the light.
 *
 * @param {THREE.Light} light - The light source whose intensity will be changed.
 * @param {number} duration - The total duration of the intensity change in seconds.
 * @param {number} intensityChange - The amount to add or decrease to the intensity for each frame.
 * @returns {Function} A function to stop the intensity change.
 */
export const changeLightIntensity = (light, duration, intensityChange) => {
  let lightIntensity = light.intensity;
  const startIntensity = lightIntensity;
  const totalFrames = duration * 60;
  const intensityChangePerFrame = intensityChange / totalFrames;
  let currentFrame = 0;

  const animate = () => {
    if (currentFrame < totalFrames) {
      lightIntensity = Math.max(0, lightIntensity + intensityChangePerFrame);
      light.intensity = lightIntensity;
      currentFrame++;
      requestAnimationFrame(animate);
    } else {
      light.intensity = startIntensity + intensityChange;
    }
  };

  requestAnimationFrame(animate);

  return () => {
    light.intensity = startIntensity;
  };
};
