import { app } from './app.js';

const port = process.env.PORT || 4000;
const server = app.listen(port, () => console.log(`API listening on http://localhost:${port}`));

// Bad requests that never reach Express, e.g. a URL that is too long.
server.on('clientError', (_error, socket) => {
  if (!socket.writable) return socket.destroy();

  const body = JSON.stringify({ success: false, message: 'Kërkesa nuk është e vlefshme.' });
  socket.end(
    [
      'HTTP/1.1 400 Bad Request',
      'Content-Type: application/json; charset=utf-8',
      `Content-Length: ${Buffer.byteLength(body)}`,
      'Connection: close',
      '',
      body,
    ].join('\r\n'),
  );
});
