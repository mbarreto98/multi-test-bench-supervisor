import mqtt from 'mqtt';

const STORAGE_KEY = 'mqtt_broker_url';
const DEFAULT_URL = 'ws://localhost:9001';

function getBrokerUrl() {
  return localStorage.getItem(STORAGE_KEY) || DEFAULT_URL;
}

function setBrokerUrl(url) {
  localStorage.setItem(STORAGE_KEY, url);
}

let client = null;
let listeners = new Map();
let statusListeners = new Set();

function notifyStatus(status) {
  statusListeners.forEach((fn) => fn(status));
}

function safeEnd(c) {
  if (!c) return;
  try {
    // Graceful close (false) instead of force (true) to avoid
    // "WebSocket is closed before connection is established" race condition
    if (c.connected) {
      c.end(false);
    } else {
      // If not connected yet, force end after a short delay
      // to let the WebSocket handshake finish or fail naturally
      c.end(true);
    }
  } catch (e) {
    // Ignore errors during cleanup
  }
}

function connect() {
  if (client) {
    safeEnd(client);
    client = null;
  }

  const url = getBrokerUrl();
  client = mqtt.connect(url, {
    reconnectPeriod: 3000,
    connectTimeout: 10000,
    // Prevent race condition: let mqtt.js handle WebSocket lifecycle
    resubscribe: true,
  });

  client.on('connect', () => {
    console.log('[MQTT] Connected to', url);
    console.log('[MQTT] Active listeners:', [...listeners.keys()]);
    notifyStatus('connected');
    // Re-subscribe all active topics on (re)connect
    listeners.forEach((_cbs, topic) => {
      console.log('[MQTT] Subscribing to', topic);
      client.subscribe(topic);
    });
  });

  client.on('reconnect', () => notifyStatus('reconnecting'));
  client.on('offline', () => notifyStatus('offline'));
  client.on('error', (err) => {
    // Suppress WebSocket race condition errors — mqtt.js handles reconnect
    if (err?.message?.includes('WebSocket') || err?.type === 'error') {
      return;
    }
    notifyStatus('error');
  });
  client.on('close', () => notifyStatus('disconnected'));

  client.on('message', (topic, payload) => {
    const msg = payload.toString();
    console.log('[MQTT-RX]', topic, msg.substring(0, 60));
    const callbacks = listeners.get(topic);
    if (callbacks && callbacks.size > 0) {
      console.log('[MQTT-RX]', topic, 'dispatching to', callbacks.size, 'listener(s)');
      callbacks.forEach((cb) => {
        try { cb(msg, topic); }
        catch (e) { console.error('[MQTT-RX] callback error:', e); }
      });
    } else {
      console.warn('[MQTT-RX] No listeners for', topic, '| keys:', [...listeners.keys()]);
    }
  });

  return client;
}

function disconnect() {
  if (client) {
    safeEnd(client);
    client = null;
    notifyStatus('disconnected');
  }
}

function publish(topic, payload) {
  if (client && client.connected) {
    client.publish(topic, typeof payload === 'string' ? payload : JSON.stringify(payload));
  }
}

function subscribe(topic, callback) {
  if (!listeners.has(topic)) {
    listeners.set(topic, new Set());
    if (client && client.connected) {
      client.subscribe(topic);
    }
  }
  listeners.get(topic).add(callback);

  return () => {
    const cbs = listeners.get(topic);
    if (cbs) {
      cbs.delete(callback);
      if (cbs.size === 0) {
        listeners.delete(topic);
        if (client && client.connected) {
          client.unsubscribe(topic);
        }
      }
    }
  };
}

function onStatusChange(callback) {
  statusListeners.add(callback);
  return () => statusListeners.delete(callback);
}

function isConnected() {
  return client?.connected ?? false;
}

export default {
  connect,
  disconnect,
  publish,
  subscribe,
  onStatusChange,
  isConnected,
  getBrokerUrl,
  setBrokerUrl,
};
