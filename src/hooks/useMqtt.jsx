import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import mqttClient from '../services/mqttClient';

const MqttContext = createContext(null);

export function MqttProvider({ children }) {
  const [status, setStatus] = useState('disconnected');

  useEffect(() => {
    mqttClient.connect();
    const unsub = mqttClient.onStatusChange(setStatus);
    return () => {
      unsub();
      mqttClient.disconnect();
    };
  }, []);

  const publish = useCallback((topic, payload) => {
    mqttClient.publish(topic, payload);
  }, []);

  const subscribe = useCallback((topic, callback) => {
    return mqttClient.subscribe(topic, callback);
  }, []);

  return (
    <MqttContext.Provider value={{ status, publish, subscribe }}>
      {children}
    </MqttContext.Provider>
  );
}

export function useMqtt() {
  const ctx = useContext(MqttContext);
  if (!ctx) throw new Error('useMqtt must be used within MqttProvider');
  return ctx;
}

export function useMqttSubscription(topic, callback) {
  const { subscribe } = useMqtt();
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    if (!topic) return;
    const unsub = subscribe(topic, (msg, t) => callbackRef.current(msg, t));
    return unsub;
  }, [topic, subscribe]);
}
