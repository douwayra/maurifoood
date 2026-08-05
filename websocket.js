const http = require('http');
const WebSocket = require('ws');

const server = http.createServer((req, res) => {
    // Enable CORS for Laravel HTTP calls
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    if (req.method === 'POST' && req.url === '/broadcast') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                const { channel, event, data } = JSON.parse(body);
                console.log(`[Broadcast] Channel: ${channel}, Event: ${event}`);
                
                // Broadcast to all websocket clients subscribed to this channel
                let count = 0;
                wss.clients.forEach(client => {
                    if (client.readyState === WebSocket.OPEN && client.channel === channel) {
                        client.send(JSON.stringify({ event, data }));
                        count++;
                    }
                });
                
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, broadcasted_to: count }));
            } catch (err) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Invalid payload: ' + err.message }));
            }
        });
    } else {
        res.writeHead(404);
        res.end();
    }
});

const wss = new WebSocket.Server({ server });

wss.on('connection', (ws) => {
    console.log('[WS] Client connected');
    ws.channel = null;

    ws.on('message', (message) => {
        try {
            const msg = JSON.parse(message);
            if (msg.action === 'subscribe') {
                ws.channel = msg.channel;
                console.log(`[WS] Client subscribed to channel: ${ws.channel}`);
                ws.send(JSON.stringify({ event: 'subscription_confirmed', channel: ws.channel }));
            }
        } catch (err) {
            console.error('[WS] Error processing message:', err.message);
        }
    });

    ws.on('close', () => {
        console.log('[WS] Client disconnected');
    });
});

server.listen(3000, '0.0.0.0', () => {
    console.log('[Server] WebSocket & Broadcast server running on port 3000');
});
