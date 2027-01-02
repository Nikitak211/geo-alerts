import {
  PIN_BILLBOARD_SCALE,
  PREVIOUS_PIN_BILLBOARD_SCALE,
  PREVIOUS_RENDER_ICON_SIZE,
  RENDER_ICON_SIZE,
} from "./pinDisplay";

it("draws alert icons at half the previous map size", () => {
  expect(PIN_BILLBOARD_SCALE).toBe(PREVIOUS_PIN_BILLBOARD_SCALE / 2);
  expect(PIN_BILLBOARD_SCALE).toBe(0.05);
  expect(RENDER_ICON_SIZE).toBe(PREVIOUS_RENDER_ICON_SIZE / 2);
  expect(RENDER_ICON_SIZE).toBe(16);
});
