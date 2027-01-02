import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import { isZoneIconVisible, loadSavedZones, storeSavedZones } from "./zoneFilter";

type ZoneFilterContextValue = {
  /** Places saved with the Save button. Empty = no filter. */
  saved: string[];
  save: (places: string[]) => void;
  isIconVisible: (place: string) => boolean;
};

const defaultValue: ZoneFilterContextValue = {
  saved: [],
  save: () => {},
  isIconVisible: () => true,
};

const ZoneFilterContext = createContext<ZoneFilterContextValue>(defaultValue);

export function ZoneFilterProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState<string[]>(() => loadSavedZones());

  const save = useCallback((places: string[]) => {
    const next = Array.from(new Set(places));
    setSaved(next);
    storeSavedZones(next);
  }, []);

  const isIconVisible = useCallback(
    (place: string) => isZoneIconVisible(place, saved),
    [saved],
  );

  const value = useMemo(
    () => ({ saved, save, isIconVisible }),
    [saved, save, isIconVisible],
  );

  return (
    <ZoneFilterContext.Provider value={value}>
      {children}
    </ZoneFilterContext.Provider>
  );
}

/** Outside the provider (e.g. existing tests) no filter is active. */
export function useZoneFilter(): ZoneFilterContextValue {
  return useContext(ZoneFilterContext);
}
