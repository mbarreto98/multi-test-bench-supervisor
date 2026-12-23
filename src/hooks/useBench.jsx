import { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { useMqtt } from './useMqtt';
import { useWatchdog } from './useWatchdog';
import { useTestTimer } from './useTestTimer';
import { pushPoint, clearBuffer } from '../services/telemetryStore';
import simulator from '../services/simulator';
import mqttClient from '../services/mqttClient';

const TOPIC_POWER = 'bench/power';
const TOPIC_RECIPE = 'bench/recipe';
const TOPIC_TELEMETRY = 'bench/telemetry';
const TOPIC_STATUS = 'bench/status';
const TOPIC_SAFETY = 'bench/safety';

const BenchContext = createContext(null);

export function BenchProvider({ children }) {
  const { publish } = useMqtt();
  const [systemEnable, setSystemEnable] = useState(false);
  const [startCommand, setStartCommand] = useState(false);
  const [recipe, setRecipe] = useState(null);
  const [telemetry, setTelemetry] = useState(null);
  const [telemetryHistory, setTelemetryHistory] = useState([]);
  const [safetyTrip, setSafetyTrip] = useState(null);
  const { isOffline, feed } = useWatchdog();

  const [simEnabled, setSimEnabled] = useState(() => simulator.isEnabled());
  const isRunning = systemEnable && startCommand;
  const isRunningRef = useRef(isRunning);
  isRunningRef.current = isRunning;

  // Shared ingestion — used by both MQTT subscription and simulator
  const ingestRef = useRef(null);
  ingestRef.current = (data) => {
    feed();
    setTelemetry(data);
    if (isRunningRef.current) {
      const point = {
        elapsed: timerRef.current?.elapsed ?? 0,
        mut_speed: data.mut_speed ?? 0,
        mut_current: data.mut_current ?? 0,
        mut_voltage: data.mut_voltage ?? 0,
        mut_power: data.mut_power ?? 0,
        mut_torque: data.mut_torque ?? 0,
        brake_current: data.brake_current ?? 0,
        brake_torque: data.brake_torque ?? 0,
        mut_ixt: data.mut_ixt ?? 0,
      };
      pushPoint(point);
      setTelemetryHistory((prev) => {
        const next = [...prev, point];
        return next.length > 600 ? next.slice(-600) : next;
      });
    }
  };

  const handleTimeout = useCallback(() => {
    setStartCommand(false);
    publish(TOPIC_POWER, 'false');
    simulator.stop();
  }, [publish]);

  const timer = useTestTimer(handleTimeout);
  const timerRef = useRef(timer);
  timerRef.current = timer;

  // Publish power state whenever interlock changes
  const prevRunning = useRef(false);
  const recipeRef = useRef(recipe);
  recipeRef.current = recipe;
  useEffect(() => {
    if (isRunning && !prevRunning.current) {
      publish(TOPIC_POWER, 'true');
      if (recipe?.time_seconds) {
        clearBuffer();
        setTelemetryHistory([]);
        timer.start(recipe.time_seconds);
        if (simEnabled && recipe) {
          simulator.start(recipe, (data) => ingestRef.current?.(data));
        }
      }
    } else if (!isRunning && prevRunning.current) {
      publish(TOPIC_POWER, 'false');
      timer.stop();
      simulator.stop();
    }
    prevRunning.current = isRunning;
  }, [isRunning, publish, recipe, timer, simEnabled]);

  // Subscribe to bench/telemetry via raw service (bypasses React hook issues)
  useEffect(() => {
    console.log('[useBench] Subscribing to', TOPIC_TELEMETRY, 'simEnabled=', simEnabled);
    const cb = (msg) => {
      console.log('[useBench] CB HIT simEnabled=', simEnabled, 'simActive=', simulator.isActive());
      if (simEnabled && simulator.isActive()) return;
      try {
        const data = JSON.parse(msg);
        console.log('[useBench] telemetry:', data.state, 'I=', data.mut_current, 'V=', data.mut_voltage);
        ingestRef.current?.(data);
      } catch (e) {
        console.error('[useBench] parse error:', e);
      }
    };
    const unsub = mqttClient.subscribe(TOPIC_TELEMETRY, cb);
    return () => {
      console.log('[useBench] UNSUBSCRIBING from', TOPIC_TELEMETRY);
      unsub();
    };
  }, [simEnabled]);

  // Subscribe to bench/safety for safety trip events
  useEffect(() => {
    const unsub = mqttClient.subscribe(TOPIC_SAFETY, (msg) => {
      try {
        const data = JSON.parse(msg);
        if (data.tripped) {
          setSafetyTrip(data);
          setSystemEnable(false);
          setStartCommand(false);
          timer.stop();
          simulator.stop();
        }
      } catch {
        // ignore parse errors
      }
    });
    return unsub;
  }, [timer]);

  // Also feed watchdog from bench/status (always published, even when IDLE)
  useEffect(() => {
    const unsub = mqttClient.subscribe(TOPIC_STATUS, (msg) => {
      try {
        const data = JSON.parse(msg);
        // Feed watchdog — Opta is alive if status arrives
        feed();
        // If status contains telemetry-like data during RUNNING, use it
        if (data.state === 'RUNNING') {
          // Status alone confirms Opta is online and test is running
        }
      } catch {
        // ignore
      }
    });
    return unsub;
  }, [feed]);

  const toggleSimulator = useCallback((val) => {
    simulator.setEnabled(val);
    setSimEnabled(val);
    if (!val) simulator.stop();
  }, []);

  const toggleEnable = useCallback((val) => {
    setSystemEnable(val);
    if (!val) {
      setStartCommand(false);
      publish(TOPIC_POWER, 'false');
      timer.stop();
      simulator.stop();
    }
  }, [publish, timer]);

  const toggleStart = useCallback((val) => {
    setStartCommand(val);
    if (!val) {
      publish(TOPIC_POWER, 'false');
      timer.stop();
      simulator.stop();
    }
  }, [publish, timer]);

  const sendRecipe = useCallback((recipeData) => {
    if (isRunningRef.current || systemEnable) return false;
    setRecipe(recipeData);
    publish(TOPIC_RECIPE, JSON.stringify(recipeData));
    return true;
  }, [publish, systemEnable]);

  const dismissSafetyTrip = useCallback(() => {
    setSafetyTrip(null);
  }, []);

  const resetFault = useCallback(() => {
    publish(TOPIC_POWER, 'reset');
    setStartCommand(false);
    setSystemEnable(false);
    setSafetyTrip(null);
    timer.stop();
    simulator.stop();
  }, [publish, timer]);

  return (
    <BenchContext.Provider
      value={{
        systemEnable,
        startCommand,
        isRunning,
        recipe,
        telemetry,
        telemetryHistory,
        isOffline,
        timer,
        toggleEnable,
        toggleStart,
        sendRecipe,
        resetFault,
        safetyTrip,
        dismissSafetyTrip,
        simEnabled,
        toggleSimulator,
      }}
    >
      {children}
    </BenchContext.Provider>
  );
}

export function useBench() {
  const ctx = useContext(BenchContext);
  if (!ctx) throw new Error('useBench must be used within BenchProvider');
  return ctx;
}
