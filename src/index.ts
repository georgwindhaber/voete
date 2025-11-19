/**
 * SIMPLE WEBSOCKET CHAT SERVER
 * * Setup:
 * 1. Make sure you have Node.js installed.
 * 2. Run: npm init -y
 * 3. Run: npm install ws
 * 4. Run: node server.js
 * 5. Open http://localhost:8080 in your browser
 */

import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import WebSocket, { WebSocketServer } from "ws";

// Fix for __dirname in ES modules/TypeScript
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create HTTP server to serve the client.html
const server = http.createServer((req, res) => {
  if (req.url === "/") {
    fs.readFile(path.join(__dirname, "../client.html"), (err, data) => {
      if (err) {
        res.writeHead(500);
        res.end("Error loading client.html");
        return;
      }
      res.writeHead(200, { "Content-Type": "text/html" });
      res.end(data);
    });
  } else {
    res.writeHead(404);
    res.end("Not found");
  }
});

// Create WebSocket server in "noServer" mode
// (We will handle the upgrade manually below)
const wss = new WebSocketServer({ noServer: true });

wss.on("connection", (ws, req) => {
  const ip = req.socket.remoteAddress;
  console.log(`New client connected from ${ip}`);

  // Send a welcome message
  const welcomeMsg = {
    type: "system",
    text: "Welcome to the chat room!",
    timestamp: Date.now(),
  };
  ws.send(JSON.stringify(welcomeMsg));

  // Handle incoming messages
  ws.on("message", (message) => {
    try {
      // Parse the incoming message
      const parsedMessage = JSON.parse(message);

      // Add server timestamp
      parsedMessage.timestamp = Date.now();

      // Broadcast to everyone
      const broadcastData = JSON.stringify(parsedMessage);

      wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(broadcastData);
        }
      });
    } catch (e) {
      console.error("Error processing message:", e);
    }
  });

  ws.on("close", () => {
    console.log("Client disconnected");
  });
});

// Manually handle the protocol upgrade
// This ensures requests from external IPs are correctly handed off to the WebSocket server
server.on("upgrade", (request, socket, head) => {
  console.log(`Upgrade request received from ${request.socket.remoteAddress}`);

  wss.handleUpgrade(request, socket, head, (ws) => {
    wss.emit("connection", ws, request);
  });
});

// Start the server on 0.0.0.0 to listen on all interfaces
server.listen(8080, "0.0.0.0", () => {
  console.log("---------------------------------------");
  console.log("Server running on port 8080");
  console.log("Local Access:   http://localhost:8080");
  console.log("Network Access: http://<YOUR-PC-IP>:8080");
  console.log("---------------------------------------");
});
