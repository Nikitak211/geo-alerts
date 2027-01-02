/** Previous map billboard scale. New alert icons render at half that size. */
export const PREVIOUS_PIN_BILLBOARD_SCALE = 0.1;

export const PIN_BILLBOARD_SCALE = PREVIOUS_PIN_BILLBOARD_SCALE / 2;

/** Native pixel size of the missile, drone, and ended icons. */
export const PIN_ICON_PIXEL_SIZE = 512;

/**
 * Native pixel size of the warning artwork, including the transparent margin
 * that keeps Cesium from clipping the outline. Cesium scale shrinks this image;
 * the bitmap itself stays at full resolution.
 */
export const WARNING_ICON_PIXEL_SIZE = 1040;

/** On-screen size shared by every alert pin, in Cesium billboard pixels. */
export const PIN_BILLBOARD_SIZE_PX = PIN_ICON_PIXEL_SIZE * PIN_BILLBOARD_SCALE;

/** Cesium scale that draws the full-resolution warning icon at the shared pin size. */
export const WARNING_PIN_BILLBOARD_SCALE =
  PIN_BILLBOARD_SIZE_PX / WARNING_ICON_PIXEL_SIZE;

/** Previous Leaflet screenshot icon size, in pixels. */
export const PREVIOUS_RENDER_ICON_SIZE = 32;

export const RENDER_ICON_SIZE = PREVIOUS_RENDER_ICON_SIZE / 2;
