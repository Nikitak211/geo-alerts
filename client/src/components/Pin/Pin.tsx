import { Cartesian3, Color } from "cesium";
import { FC } from "react";
import { BillboardGraphics, Entity } from "resium";

import Uav from "./uav.png";
import Missile from "./missile.png";
import Warning from "./warning.png";
import WarningWhite from "./warning-white.png";
import { classifyAlertIcon } from "../../features/oref/utils/alertTitle";

export const Pin: FC<{
  center: { lat: number; lon: number };
  title: string;
  cat?: string;
}> = ({ center, title }) => {
  const kind = classifyAlertIcon(title);

  // Event ended: white triangle, always shown (checked first).
  if (kind === "ended") {
    return (
      <Entity position={Cartesian3.fromDegrees(center.lon, center.lat)}>
        <BillboardGraphics color={Color.WHITE} image={WarningWhite} scale={0.1} />
      </Entity>
    );
  }

  const image = kind === "missile" ? Missile : kind === "uav" ? Uav : Warning;

  return (
    <Entity position={Cartesian3.fromDegrees(center.lon, center.lat)}>
      <BillboardGraphics color={Color.RED} image={image} scale={0.1} />
    </Entity>
  );
};
