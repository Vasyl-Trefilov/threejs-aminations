/**
 * Smoothly changes the intensity of the light.
 *
 * @param {THREE.Light} light - The light source whose intensity will be changed.
 * @param {number} duration - The total duration of the intensity change in seconds.
 * @param {number} setIntensity - The intensity that will be set at the end of duration.
 * @returns {Function} A function to stop the intensity change.
 */

export const changeLightIntensityTo = (light, duration, setIntensity) => {
  let lightIntensity = light.intensity;
  const startIntensity = lightIntensity;
  const intensityChangePerFrame =
    (setIntensity - startIntensity) / (duration * 60);
  let currentFrame = 0;
  const totalFrames = duration * 60;

  const animate = () => {
    if (currentFrame < totalFrames) {
      lightIntensity += intensityChangePerFrame;
      light.intensity = Math.max(0, lightIntensity);
      currentFrame++;
      requestAnimationFrame(animate);
    } else {
      light.intensity = setIntensity;
    }
  };

  requestAnimationFrame(animate);

  return () => {
    light.intensity = startIntensity;
  };
};
