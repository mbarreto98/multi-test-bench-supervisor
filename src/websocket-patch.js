// ── WebSocket race condition fix for mqtt.js ──
// mqtt.js calls WebSocket.close() while readyState is still CONNECTING (0),
// causing "WebSocket is closed before the connection is established".
// This patch queues the close until the handshake completes or fails.
//
// MUST be imported before any module that uses WebSocket (mqtt.js).

const _NativeWebSocket = window.WebSocket;

window.WebSocket = class PatchedWebSocket extends _NativeWebSocket {
  close(code, reason) {
    if (this.readyState === _NativeWebSocket.CONNECTING) {
      // Socket still handshaking — queue close for after open
      this.addEventListener('open', () => {
        super.close(code, reason);
      }, { once: true });
      // If handshake fails, the socket closes on its own — no action needed
      this.addEventListener('error', () => {}, { once: true });
    } else if (this.readyState === _NativeWebSocket.OPEN) {
      super.close(code, reason);
    }
    // readyState CLOSING (2) or CLOSED (3) — do nothing
  }
};

console.log('[WS-Patch] WebSocket race condition fix applied');
