import { FC } from "react";
import { Box, Link } from "@mui/material";
import { NewsStatusNotice } from "../../features/news/components/NewsStatusNotice";
import {
  MOBILE_ALERT_FEED_COLLAPSED_CLEARANCE,
  MOBILE_ALERT_FEED_EXPANDED_CLEARANCE,
} from "./layout";

type MapFooterChromeProps = {
  mobileAlertsExpanded: boolean;
};

/**
 * Legal links and the news status chip. On mobile they stack in one footer
 * above the alert sheet, and the sheet height is reserved so they never cover
 * Terms or an opened alert list.
 */
export const MapFooterChrome: FC<MapFooterChromeProps> = ({
  mobileAlertsExpanded,
}) => {
  return (
    <Box
      data-testid="map-footer-chrome"
      sx={{
        position: "absolute",
        left: { xs: "max(8px, env(safe-area-inset-left))", sm: 8 },
        right: { xs: "max(8px, env(safe-area-inset-right))", sm: 8 },
        maxWidth: "100%",
        boxSizing: "border-box",
        overflow: "hidden",
        bottom: {
          xs: mobileAlertsExpanded
            ? MOBILE_ALERT_FEED_EXPANDED_CLEARANCE
            : MOBILE_ALERT_FEED_COLLAPSED_CLEARANCE,
          sm: 32,
        },
        zIndex: 11,
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        alignItems: { xs: "stretch", sm: "flex-end" },
        justifyContent: "space-between",
        gap: 0.75,
        pointerEvents: "none",
        "& a, & [role='status']": { pointerEvents: "auto" },
      }}
    >
      <Box
        component="nav"
        aria-label="Site information"
        sx={{
          display: "flex",
          gap: 0.5,
          flexWrap: "wrap",
          maxWidth: "100%",
          "& a": {
            px: 1,
            py: 0.5,
            borderRadius: 1,
            bgcolor: "rgba(26,29,26,0.9)",
            color: "#e6ecdf",
            fontSize: 13,
          },
        }}
      >
        <Link href="/accessibility" underline="always">
          <span lang="he">נגישות</span> · Accessibility
        </Link>
        <Link href="/privacy" underline="always">
          Privacy
        </Link>
        <Link href="/terms" underline="always">
          Terms
        </Link>
      </Box>
      <NewsStatusNotice />
    </Box>
  );
};
