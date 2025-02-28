const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const redis = require("redis");

const round1 = require("./round1.js");
const round2 = require("./round2.js");
const round5 = require("./round5.js");

const app = express();
app.use(
  cors({
    origin: "*",
    method: ["GET", "POST"],
    allowedHeaders: ["Content-Type"],
    credentials: true,
  })
);
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    method: ["GET", "POST"],
    allowedHeaders: ["Content-Type"],
  }
});

const PORT = 3000;

const client = redis.createClient({
  url: "redis://66.29.133.148:6379",
});

client.connect().then(() => {
  console.log('Connected to Redis');
});

client.on("error", (err) => {
  console.error("Redis Client Error:", err);
});

let waitingPlayers = [];
let activePairs = {};
let round1Data = [];
let round2Data = {};
let round2GetData = false;
let round5Data = {};
let round5GetData = false;
let confirmations = {};
let first_player
let totalClicked = 0;

let gameState = {
  playerBlueClickedPos: [],
  playerRedClickedPos: [],
  currentPlayer: "",
  currentPlayerScore: 0
};

const userSockets = {};

io.on("connection", async (socket) => {
  socket.on('join', (data) => {
    userSockets[data.userID] = socket.id;
    console.log(`User ${data.userID} connected with socket ID: ${socket.id}`);
  });

  socket.on("play_request", () => {
    console.log(`${socket.id} requested to play`);
    waitingPlayers.push(socket);
    if (waitingPlayers.length >= 2) {
      let player1 = waitingPlayers.shift();
      let player2 = waitingPlayers.shift();

      activePairs[player1.id] = player2.id;
      activePairs[player2.id] = player1.id;

      let pre_data = round1();
      round1Data[player1.id] = pre_data;
      round1Data[player2.id] = pre_data;

      first_player = pre_data.isHeads?player1.id:player2.id;

      player1.emit("paired", { player1: player1.id, player2: player2.id, first_player: first_player });
      player2.emit("paired", { player1: player1.id, player2: player2.id, first_player: first_player });

      console.log(`Paired: ${player1.id} & ${player2.id}`);
    }
  });

  socket.on("message", (data) => {
    let opponentId = activePairs[socket.id];
    if (opponentId && io.sockets.sockets.get(opponentId)) {
      let pre_data = round1Data[socket.id];
      io.to(socket.id).emit("message", {
        from: opponentId,
        text: data.text,
        pre_data: pre_data,
      });
      io.to(opponentId).emit("message", {
        from: socket.id,
        text: data.text,
        pre_data: pre_data,
      });
    }
  });
 
  socket.on("confirm_to_start", () => {
    
    let opponentId = activePairs[socket.id];

    if (!opponentId) return;

    confirmations[socket.id] = true;
  
    if (confirmations[socket.id] && confirmations[opponentId]) {
      totalClicked = 0;
      io.to(socket.id).emit("game_start");
      io.to(opponentId).emit("game_start");
      // delete confirmations[socket.id];
      // delete confirmations[opponentId];
    }
  });

  socket.on("round2", (round1Data) => {
    let opponentId = activePairs[socket.id];
    if (opponentId && io.sockets.sockets.get(opponentId)) {
      if(!round2GetData) {
        round2Data = round2(round1Data.round1Data);
        if(round2Data.getRound2Data && !round2GetData) {
          round2GetData = true;
        }
      }

      io.to(socket.id).emit("round2", {
        from: opponentId,
        text: round1Data.text,
        round2Data: round2Data,
      });
      io.to(opponentId).emit("round2", {
        from: socket.id,
        text: round1Data.text,
        round2Data: round2Data,
      });
    }
  });

  socket.on("round5", (round4Data) => {
    let opponentId = activePairs[socket.id];
    if (opponentId && io.sockets.sockets.get(opponentId)) {
      if(!round5GetData) {
        round5Data = round5(round4Data.round4Data);
        if(round5Data.getRound5Data && !round5GetData) {
          round5GetData = true;
        }
      }

      io.to(socket.id).emit("round5", {
        from: opponentId,
        text: round4Data.text,
        round5Data: round5Data,
      });
      io.to(opponentId).emit("round5", {
        from: socket.id,
        text: round4Data.text,
        round5Data: round5Data,
      });
    }
  });

  socket.on("clicked_tile", (data) => {
    gameState.updatedGridValue = data.updatedGridValue;
    gameState.playerRedClickedPos = data.playerRedClickedPos;
    gameState.playerBlueClickedPos = data.playerBlueClickedPos;
    gameState.currentPlayer = data.currentPlayer;
    gameState.currentPlayerScore = data.currentPlayerScore;
    gameState.currentAnnouncer = data.currentAnnouncer;
    gameState.whichPlayer = data.whichPlayer;
    gameState.announcerState = data.announcerState;
    gameState.prevID = data.prevID;
    
    let opponentId = activePairs[socket.id];
    if (!opponentId) return;
    totalClicked += data.totalClicked;
    
    gameState.totalClicked = totalClicked;
    gameState.isYourTurnID = first_player===socket.id?opponentId:first_player;
    io.to(socket.id).emit("update_game_state", gameState);
    io.to(opponentId).emit("update_game_state", gameState);
    if(totalClicked == 2) totalClicked = 0;
  })
  
  socket.on("gameResult", (data) => {
    console.log('Received game result:', data);
    client.set("gameResult", JSON.stringify(data));
  })

  socket.on("getGameResult", (data) => {
    client.get("gameResult").then((result) => {
      if(result) console.log(JSON.parse(result))
      else console.log("No result");
    })
  })

  socket.on("disconnect", () => {
    console.log(`Player disconnected: ${socket.id}`);

    let opponentId = activePairs[socket.id];

    if (opponentId && io.sockets.sockets.get(opponentId)) {
      io.to(opponentId).emit("opponent_left");
      io.to(opponentId).emit("reset_game");
    }

    delete activePairs[socket.id];
    delete activePairs[opponentId];
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Game Server is running on ${PORT} port`);
});

