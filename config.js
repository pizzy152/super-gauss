/* Optional settings. Leave empty to use the free public PeerJS broker and Google STUN.
   To add a TURN relay (helps players on strict networks) and/or your own PeerJS server, edit and uncomment,
   then add the server's https:// and wss:// address to connect-src in the CSP tag in index.html.

window.GAME_CONFIG = {
  peer: {
    // host: 'peer.example.com', port: 443, path: '/', secure: true,   // only if you run your own PeerJS server
    config: { iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'turn:turn.example.com:3478', username: 'USER', credential: 'PASS' }
    ] }
  }
};
*/
window.GAME_CONFIG = window.GAME_CONFIG || {};
