/* Optional settings. Leave empty to use the free public PeerJS broker.
   To use your own PeerJS server and/or a TURN relay, edit and uncomment, then add your server's
   https:// and wss:// address to connect-src in the Content-Security-Policy tag in index.html.

window.GAME_CONFIG = {
  peer: {
    host: 'peer.example.com', port: 443, path: '/', secure: true,
    config: { iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'turn:turn.example.com:3478', username: 'USER', credential: 'PASS' }
    ] }
  }
};
*/
window.GAME_CONFIG = window.GAME_CONFIG || {};
