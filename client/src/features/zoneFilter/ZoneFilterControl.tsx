import { FC, useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Checkbox,
  Dialog,
  TextField,
  Typography,
} from "@mui/material";
import { tactical } from "../../theme";
import { useZoneFilter } from "./ZoneFilterContext";
import {
  ZONE_FILTER_VISIBLE_ROWS,
  filterZonePlaces,
  placeNamesFromCities,
} from "./zoneFilter";

const CITIES_URL = "/data/cities.json";
const ROW_HEIGHT = 36;

const buttonSx = {
  borderColor: tactical.hairlineStrong,
  color: tactical.phosphor,
  textTransform: "none" as const,
  fontSize: "0.7rem",
  borderRadius: "2px",
  minHeight: { xs: 44, sm: 28 },
  minWidth: { xs: 44, sm: "auto" },
  px: 1,
  "&:hover": {
    borderColor: tactical.phosphor,
    bgcolor: "rgba(197, 208, 184, 0.08)",
  },
};

let cachedNames: string[] | null = null;

/** "Filter by zone" button and its form. Changes apply only when Save is pressed. */
export const ZoneFilterControl: FC = () => {
  const { saved, save } = useZoneFilter();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [names, setNames] = useState<string[]>(cachedNames ?? []);

  useEffect(() => {
    if (!open || cachedNames) return;
    let cancelled = false;
    fetch(CITIES_URL, { headers: { Accept: "application/json" } })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        cachedNames = placeNamesFromCities(data);
        if (!cancelled) setNames(cachedNames);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [open]);

  const openForm = () => {
    setDraft(saved);
    setQuery("");
    setOpen(true);
  };

  const closeForm = () => setOpen(false);

  const saveAndClose = () => {
    save(draft);
    setOpen(false);
  };

  const toggle = (name: string) =>
    setDraft((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name],
    );

  // Saved places that are not in the list (if any) stay listed so they can be unchecked.
  const allNames = useMemo(() => {
    const extra = draft.filter((n) => !names.includes(n));
    return extra.length ? [...extra, ...names] : names;
  }, [names, draft]);

  const shown = useMemo(() => filterZonePlaces(allNames, query), [allNames, query]);
  const active = saved.length > 0;

  return (
    <>
      <Button
        size="small"
        variant="outlined"
        onClick={openForm}
        aria-haspopup="dialog"
        aria-pressed={active}
        data-testid="zone-filter-button"
        sx={
          active
            ? {
                ...buttonSx,
                bgcolor: "rgba(197, 208, 184, 0.18)",
                border: `1px solid ${tactical.hairlineStrong}`,
                "&:hover": { bgcolor: "rgba(197, 208, 184, 0.28)" },
              }
            : buttonSx
        }
      >
        {active ? `Filter by zone (${saved.length})` : "Filter by zone"}
      </Button>

      <Dialog
        open={open}
        onClose={closeForm}
        aria-labelledby="zone-filter-title"
        sx={{ zIndex: 2200 }}
        slotProps={{
          paper: {
            sx: {
              width: 320,
              maxWidth: "calc(100vw - 24px)",
              maxHeight: "calc(100dvh - 24px)",
              m: 1.5,
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              bgcolor: "background.paper",
              backgroundImage: "none",
              border: `1px solid ${tactical.hairlineStrong}`,
              borderRadius: "2px",
              color: tactical.phosphor,
            },
          },
        }}
      >
        <Box
          data-testid="zone-filter-form"
          sx={{
            display: "flex",
            flexDirection: "column",
            minHeight: 0,
            overflow: "hidden",
            p: 1.25,
            gap: 1,
          }}
        >
          <Typography
            id="zone-filter-title"
            component="h2"
            sx={{
              fontSize: "0.75rem",
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: tactical.phosphor,
              m: 0,
            }}
          >
            Filter by zone
          </Typography>

          <TextField
            size="small"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search (regex)"
            inputProps={{
              "aria-label": "Search places",
              dir: "auto",
              autoComplete: "off",
              spellCheck: false,
            }}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "2px",
                fontSize: "0.75rem",
                color: tactical.phosphor,
                "& fieldset": { borderColor: tactical.hairlineStrong },
                "&:hover fieldset": { borderColor: tactical.phosphor },
              },
              "& .MuiInputBase-input": { py: 0.75 },
            }}
          />

          <Box
            component="ul"
            role="group"
            aria-label="Places"
            data-testid="zone-filter-list"
            sx={{
              listStyle: "none",
              m: 0,
              p: 0,
              height: ZONE_FILTER_VISIBLE_ROWS * ROW_HEIGHT,
              maxHeight: "50dvh",
              overflowY: "auto",
              overflowX: "hidden",
              flexShrink: 1,
              minHeight: 0,
              border: `1px solid ${tactical.hairline}`,
            }}
          >
            {shown.map((name) => {
              const checked = draft.includes(name);
              return (
                <Box
                  component="li"
                  key={name}
                  sx={{
                    height: ROW_HEIGHT,
                    display: "flex",
                    alignItems: "center",
                    borderBottom: `1px solid ${tactical.hairline}`,
                  }}
                >
                  <Box
                    component="label"
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      width: "100%",
                      height: "100%",
                      px: 0.5,
                      cursor: "pointer",
                      minWidth: 0,
                    }}
                  >
                    <Checkbox
                      size="small"
                      checked={checked}
                      onChange={() => toggle(name)}
                      sx={{
                        p: 0.5,
                        color: tactical.phosphorMuted,
                        "&.Mui-checked": { color: tactical.phosphor },
                      }}
                    />
                    <Typography
                      component="span"
                      dir="auto"
                      sx={{
                        fontSize: "0.75rem",
                        color: tactical.phosphor,
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                        flex: 1,
                        minWidth: 0,
                      }}
                    >
                      {name}
                    </Typography>
                  </Box>
                </Box>
              );
            })}
          </Box>

          <Typography
            sx={{ fontSize: "0.65rem", color: tactical.phosphorMuted }}
            data-testid="zone-filter-draft-count"
          >
            Selected: {draft.length}
          </Typography>

          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 0.75 }}>
            <Button size="small" variant="outlined" onClick={saveAndClose} sx={buttonSx}>
              Save
            </Button>
            <Button
              size="small"
              variant="outlined"
              onClick={() => setDraft([])}
              sx={buttonSx}
            >
              Clear selection
            </Button>
            <Button size="small" variant="outlined" onClick={closeForm} sx={buttonSx}>
              Close
            </Button>
          </Box>
        </Box>
      </Dialog>
    </>
  );
};
