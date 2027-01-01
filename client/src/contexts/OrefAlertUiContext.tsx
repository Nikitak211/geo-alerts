import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type FC,
  type ReactNode,
} from "react";
import type { AlertPayload } from "../types";

export type OrefAlertUiValue = {
  connected: boolean;
  alerts: AlertPayload[];
  blinking: Record<string, boolean>;
  soundEnabled: boolean;
  ready: boolean;
  testAlert: () => void | Promise<void>;
  clearAlerts: () => void;
  enableSound: () => void | Promise<void>;
  disableSound: () => void;
  unlockSound: () => void;
  /** Local Test Alert payload, so the map trajectory uses the same path as live alerts. */
  testTrajectoryAlert: AlertPayload | null;
  setTestTrajectoryAlert: (alert: AlertPayload | null) => void;
  /** Called by AlertTester to push live UI state. */
  publish: ( partial: Partial<Omit<OrefAlertUiValue, "publish" | "ready">> & {
    ready?: boolean;
  }) => void;
};

const noop = () => {};

const defaultValue: OrefAlertUiValue = {
  connected: false,
  alerts: [],
  blinking: {},
  soundEnabled: true,
  ready: false,
  testAlert: noop,
  clearAlerts: noop,
  enableSound: noop,
  disableSound: noop,
  unlockSound: noop,
  testTrajectoryAlert: null,
  setTestTrajectoryAlert: noop,
  publish: noop,
};

const OrefAlertUiContext = createContext<OrefAlertUiValue>(defaultValue);

export const OrefAlertUiProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<Omit<OrefAlertUiValue, "publish" | "testTrajectoryAlert" | "setTestTrajectoryAlert">>({
    connected: false,
    alerts: [],
    blinking: {},
    soundEnabled: true,
    ready: false,
    testAlert: noop,
    clearAlerts: noop,
    enableSound: noop,
    disableSound: noop,
    unlockSound: noop,
  });

  const [testTrajectoryAlert, setTestTrajectoryAlertState] = useState<AlertPayload | null>(null);
  const setTestTrajectoryAlert = useCallback(
    (alert: AlertPayload | null) => setTestTrajectoryAlertState(alert),
    []
  );

  const publish = useCallback(
    (partial: Partial<Omit<OrefAlertUiValue, "publish">>) => {
      setState((prev) => ({ ...prev, ...partial }));
    },
    []
  );

  const value = useMemo(
    () => ({ ...state, publish, testTrajectoryAlert, setTestTrajectoryAlert }),
    [state, publish, testTrajectoryAlert, setTestTrajectoryAlert]
  );

  return (
    <OrefAlertUiContext.Provider value={value}>
      {children}
    </OrefAlertUiContext.Provider>
  );
};

export function useOrefAlertUi(): OrefAlertUiValue {
  return useContext(OrefAlertUiContext);
}
