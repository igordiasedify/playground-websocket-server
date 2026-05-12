import { WebSocketServer } from 'ws';

interface WebSocketEnvelope {
  type: string;
  event: string;
  correlationId?: string;
  payload?: any;
  timestamp?: string;
}

const wss = new WebSocketServer({ port: 4000 });
wss.on('listening', () => {
  console.log('WebSocket server is running on port 4000');
});

wss.on('connection', function connection(ws, req) {
  ws.on('error', console.error);

  ws.on('message', function message(data) {
    try {
      const messageStr = data.toString();
      console.log('received: %s', messageStr);
      const envelope: WebSocketEnvelope = JSON.parse(messageStr);

      if (envelope.type === 'request') {
        // Handle request by sending a response
        const responseEnvelope: WebSocketEnvelope = {
          type: 'response',
          event: envelope.event,
          correlationId: envelope.correlationId,
          payload: { message: 'Request handled', originalPayload: envelope.payload },
          timestamp: new Date().toISOString()
        };
        ws.send(JSON.stringify(responseEnvelope));
      } else if (envelope.type === 'event') {
        // Handle event, perhaps broadcast or log
        console.log('Event received:', envelope.event, envelope.payload);
        // For now, echo back as event
        const echoEnvelope: WebSocketEnvelope = {
          type: 'event',
          event: envelope.event,
          payload: envelope.payload,
          timestamp: new Date().toISOString()
        };
        ws.send(JSON.stringify(echoEnvelope));
      }
    } catch (err) {
      console.error('Failed to parse message:', err);
    }
  });

  ws.send(JSON.stringify({ type: 'event', event: 'welcome', payload: { message: 'Welcome to the WebSocket server!' }, timestamp: new Date().toISOString() }));
//   console.log('A new client connected from ' + req.socket.remoteAddress);
//   console.log('Total connected clients: ' + wss.clients.size);
});