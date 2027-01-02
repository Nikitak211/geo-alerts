/**
 * Map rendering: pins for all active trajectory alerts (each alert's impact areas).
 */

import * as Cesium from "cesium";
import { FC, memo } from "react";
import { BillboardGraphics, Entity } from "resium";
import { isValidPoint } from "../../../utils/coordinateGuard";
import { useOrefTrajectory } from "../context/OrefTrajectoryContext";
import { useZoneFilter } from "../../zoneFilter/ZoneFilterContext";

import Missile from "../../../components/Pin/missile.png";
import { PIN_BILLBOARD_SCALE } from "../../../components/Pin/pinDisplay";

const AlertPinsLayer: FC = memo(function AlertPinsLayer() {
  const { trajectoryAlerts } = useOrefTrajectory();
  const { isIconVisible } = useZoneFilter();

  return (
    <>
      {trajectoryAlerts.map((item) =>
        (item.alert?.areas ?? []).map((area, i) => isValidPoint(area?.point) && (
          <Entity
            key={`${item.id}-${area.name}-${i}`}
            position={Cesium.Cartesian3.fromDegrees(area.point[0], area.point[1])}
          >
            <BillboardGraphics
              image={Missile}
              scale={PIN_BILLBOARD_SCALE}
              color={
                isIconVisible(area.name)
                  ? Cesium.Color.WHITE
                  : Cesium.Color.WHITE.withAlpha(0)
              }
            />
          </Entity>
        ))
      )}
    </>
  );
});

export { AlertPinsLayer };
