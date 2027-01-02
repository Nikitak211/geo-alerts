import { Cartesian3, Color } from "cesium";
import { FC } from "react";
import { BillboardGraphics, Entity } from "resium";

import Uav from "./uav.png";
import Missile from "./missile.png";
import Warning from "./warning.png";
import Ended from "./ended.png";
import { isValidCoordinate } from "../../utils/coordinateGuard";
import { classifyAlertIcon } from "../../features/oref/utils/alertTitle";
import {
  PIN_BILLBOARD_SCALE,
  WARNING_PIN_BILLBOARD_SCALE,
} from "./pinDisplay";

export const Pin: FC<{
  center: { lat: number; lon: number };
  title: string;
  cat?: string;
}> = ({ center, title }) => {
  const kind = classifyAlertIcon(title);
  const image =
    kind === "ended"
      ? Ended
      : kind === "missile"
        ? Missile
        : kind === "uav"
          ? Uav
          : Warning;

  if (!isValidCoordinate(center.lon, center.lat)) return null;

  return (
    <Entity position={Cartesian3.fromDegrees(center.lon, center.lat)}>
      <BillboardGraphics
        color={Color.WHITE}
        image={image}
        scale={
          kind === "warning" ? WARNING_PIN_BILLBOARD_SCALE : PIN_BILLBOARD_SCALE
        }
      />
    </Entity>
  );
};
