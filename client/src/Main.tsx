import { FC, useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import { visuallyHidden } from "@mui/utils";
import { StatusStrip } from "./components/StatusStrip/StatusStrip";
import { AlertFeed } from "./components/AlertFeed/AlertFeed";
import { MapFooterChrome } from "./components/MapFooterChrome/MapFooterChrome";
import { getApiBase } from "./utils/helper";
import { MainMap } from "./components/MainMap/MainMap";
import { useSignalRConnection } from "./contexts/SignalRConnectionContext";
import { useOrefAlerts } from "./features/oref/hooks/useOrefAlerts";
import { OrefAlertUiProvider } from "./contexts/OrefAlertUiContext";
import { ZoneFilterProvider } from "./features/zoneFilter/ZoneFilterContext";

/** Toolbar visibility: from runtime /api/config (Docker) or build-time REACT_APP_ACTIVE_TOOLBAR (local dev). */
function useActiveToolbar(): boolean {
  const [active, setActive] = useState(() =>
    !!process.env?.REACT_APP_ACTIVE_TOOLBAR
  );
  useEffect(() => {
    const base = getApiBase();
    fetch(`${base}/api/config`)
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data && typeof data.activeToolbar === "boolean")
          setActive(data.activeToolbar);
      })
      .catch(() => {});
  }, []);
  return active;
}

export const Main: FC = () => {
  const showToolbar = useActiveToolbar();

  const signalR = useSignalRConnection();
  const { lastUpdate, connected: orefConnected } = useOrefAlerts();
  const [lastPollAt, setLastPollAt] = useState<Date | null>(null);

  useEffect(() => {
    if (lastUpdate?.id != null) {
      setLastPollAt(new Date());
    }
  }, [lastUpdate?.id]);

  const alertCount = lastUpdate?.data?.length ?? 0;
  const [mobileAlertsExpanded, setMobileAlertsExpanded] = useState(false);

  return (
    <Box
      sx={{
        height: "100vh",
        "@supports (height: 100dvh)": {
          height: "100dvh",
        },
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.default",
        overflow: "hidden",
      }}
    >
      {showToolbar ? (
        <StatusStrip
          connectionState={signalR?.connectionState ?? null}
          connected={orefConnected}
          alertCount={alertCount}
          lastPollAt={lastPollAt}
        />
      ) : null}

      <OrefAlertUiProvider>
      <ZoneFilterProvider>
      <Box
        component="main"
        id="main-content"
        sx={{
          position: "relative",
          flex: 1,
          display: "flex",
          minHeight: 0,
          overflow: "hidden",
        }}
      >
        <Typography component="h1" sx={visuallyHidden}>Geo Alerts – live Home Front Command alert map</Typography>
        <AlertFeed onMobileExpandedChange={setMobileAlertsExpanded} />

        <Box role="region" aria-label="Alert map" sx={{ position: "relative", flex: 1, minWidth: 0, minHeight: 0 }}>
          <MainMap toolbarVisible={showToolbar} />
          <MapFooterChrome mobileAlertsExpanded={mobileAlertsExpanded} />
        </Box>
      </Box>
      </ZoneFilterProvider>
      </OrefAlertUiProvider>
    </Box>
  );
};
