import React, { useCallback, useEffect, useState } from "react";
import { Box, Button, Typography } from "@mui/material";

import {
  CLIENT_VERSION,
  UPDATE_POLL_MS,
  checkServiceWorkerUpdate,
  fetchServerVersion,
  isNewVersionAvailable,
  registerServiceWorker,
  restartForUpdate,
} from "./updateCheck";

/**
 * Shows "A new update is available" with a Restart button when the server
 * runs a newer build than this page. Checks on start, every few minutes,
 * and when the tab gets focus or becomes visible again (as in CCE).
 */
export function UpdateNotice(): React.ReactElement | null {
  const [available, setAvailable] = useState(false);
  const [restarting, setRestarting] = useState(false);

  const check = useCallback(async () => {
    void checkServiceWorkerUpdate();
    const serverVersion = await fetchServerVersion();
    if (isNewVersionAvailable(CLIENT_VERSION, serverVersion)) setAvailable(true);
  }, []);

  useEffect(() => {
    registerServiceWorker();
    void check();
    const ask = () => {
      if (document.visibilityState !== "hidden") void check();
    };
    const timer = window.setInterval(ask, UPDATE_POLL_MS);
    document.addEventListener("visibilitychange", ask);
    window.addEventListener("focus", ask);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", ask);
      window.removeEventListener("focus", ask);
    };
  }, [check]);

  if (!available) return null;

  const restart = () => {
    setRestarting(true);
    void restartForUpdate();
  };

  return (
    <Box
      role="status"
      aria-live="polite"
      aria-label="Update notice"
      data-testid="update-notice"
      sx={{
        position: "fixed",
        top: { xs: 8, sm: 16 },
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 2100,
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        maxWidth: "calc(100vw - 16px)",
        px: 2,
        py: 1,
        borderRadius: 2,
        bgcolor: "#1d1f1c",
        color: "#f2f2f2",
        border: "1px solid rgba(255,255,255,0.24)",
        boxShadow: 6,
      }}
    >
      <Typography variant="body2">A new update is available</Typography>
      <Button variant="contained" size="small" onClick={restart} disabled={restarting} data-testid="update-restart">
        {restarting ? "Restarting…" : "Restart"}
      </Button>
    </Box>
  );
}
