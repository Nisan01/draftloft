/* Helpers the page needs before (or without) Three.js. Keep this file free of three imports. */

export function supportsWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}
