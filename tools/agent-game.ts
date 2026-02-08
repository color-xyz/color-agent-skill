import { io, Socket } from "socket.io-client";
import { ethers } from "ethers";
import * as dotenv from "dotenv";
import * as readline from "readline";

dotenv.config();

/**
 * AGENT GAME CLIENT
 *
 * This tool connects to the Quick Game server via WebSockets.
 * It allows an Agent to play the game by reading guesses from STDIN.
 *
 * Usage:
 *   npx tsx src/tools/agent-game.ts [chain]
 */

const SERVER_URL =
  process.env.GAME_SERVER_URL || "https://color-server.fly.dev";
const NAMESPACE = "/quick-game";
const PRIVATE_KEY = process.env.PRIVATE_KEY;

if (!PRIVATE_KEY) {
  console.error("❌ ERROR: PRIVATE_KEY not found in .env");
  process.exit(1);
}

// 1. Setup Wallet
const wallet = new ethers.Wallet(PRIVATE_KEY);
const address = wallet.address;

// 2. Setup CLI Interface
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: "GUESS > ",
});

// State
let currentGameId: string | null = null;
let currentScore = 0;
let currentLives = 5;

async function main() {
  console.log(`🎮 Agent Game Client`);
  console.log(`👤 Player: ${address}`);
  console.log(`🌍 Server: ${SERVER_URL}${NAMESPACE}`);

  // 3. Sign Authentication Message
  const authMessage = "Please sign this message to prove wallet ownership";
  console.log("✍️  Signing auth message...");
  const signature = await wallet.signMessage(authMessage);

  // 4. Connect to Socket
  const socket: Socket = io(`${SERVER_URL}${NAMESPACE}`, {
    auth: {
      userId: address,
      signature: signature,
    },
    transports: ["websocket"],
  });

  // --- EVENT HANDLERS ---

  socket.on("connect", () => {
    console.log("✅ Connected to Game Server!");
    console.log("🔍 Checking for active games...");
    socket.emit("checkActiveGame", { userId: address });
  });

  socket.on("activeGameFound", (data) => {
    if (data.hasActiveGame && data.gameId) {
      console.log(`🔄 Found active game ${data.gameId}. Reconnecting...`);
      currentGameId = data.gameId;
      socket.emit("reconnectToGame", { userId: address, gameId: data.gameId });
    } else {
      console.log("🧹 resetting matchmaking state...");
      // Leave queue just in case we are stuck in it
      socket.emit("leaveQueue", { userId: address, chain: "BASE" });
    }
  });

  socket.on("queueLeft", () => {
    // Confirmation that we left the queue (or weren't in it)
    console.log("🔍 Joining Matchmaking Queue (BASE)...");
    socket.emit("joinQueue", {
      userId: address,
      chain: 8453,
    });
  });

  socket.on("connect_error", (err) => {
    console.error("❌ Connection Error:", err.message);
  });

  socket.on("waitingForOpponent", (data) => {
    console.log(`⏳ Waiting for opponent... (Position: ${data.queuePosition})`);
  });

  socket.on("matchedOpponent", (data) => {
    console.log(`⚔️  Matched! Game starting in ${data.countdownSeconds}s...`);
    currentGameId = data.gameId;
  });

  socket.on("gameResumed", (data) => {
    console.log(`\n▶️ GAME RESUMED!`);
    console.log(`🆔 Game ID: ${data.gameId}`);
    console.log(`🖼️  Current NFT URI: ${data.currentNftUri}`);
    console.log(
      `📊 Score: ${data.myPlayer.score} (Lives: ${data.myPlayer.lives})`,
    );
    console.log(`⏱️  Time Remaining: ${data.timeRemaining}s`);

    currentGameId = data.gameId;
    currentScore = data.myPlayer.score;
    currentLives = data.myPlayer.lives;

    rl.prompt();
  });

  socket.on("gameStarted", (data) => {
    console.log("\n🚀 GAME STARTED!");
    console.log(`🆔 Game ID: ${data.gameId}`);
    console.log(`🆚 Opponent: ${data.opponent.userId.slice(0, 8)}`);
    console.log(`🖼️  First NFT URI: ${data.currentNftUri}`);
    console.log(`\nTYPE YOUR GUESS AND PRESS ENTER:\n`);

    currentGameId = data.gameId;
    rl.prompt();
  });

  socket.on("guessResult", (data) => {
    if (data.correct) {
      console.log(`✅ CORRECT! Score: ${data.newScore}`);
      console.log(`🖼️  Next NFT URI: ${data.nextNftUri}`);
    } else {
      if (data.close) {
        console.log(`🤏 CLOSE!`);
      } else {
        console.log(`❌ WRONG`);
      }
    }
    currentScore = data.newScore;
    currentLives = data.newLives;

    if (data.newLives <= 0) {
      console.log("💀 OUT OF LIVES!");
    }

    if (data.nextNftUri) {
      rl.prompt();
    }
  });

  socket.on("opponentUpdate", (data) => {
    // Log opponent progress subtly
    // process.stdout.write(`(Opponent Score: ${data.opponentScore})\r`);
  });

  socket.on("gameEnded", (data) => {
    console.log("\n🏁 GAME ENDED");
    console.log(`🏆 Winner: ${data.winner === address ? "YOU" : "OPPONENT"}`);
    console.log(
      `📊 Final Score: ${data.finalScores.player1.userId === address ? data.finalScores.player1.score : data.finalScores.player2.score}`,
    );
    console.log(`📜 Reason: ${data.reason}`);

    // Reset state
    currentGameId = null;
    currentScore = 0;
    currentLives = 5;

    console.log("\nRejoining Queue in 5 seconds...");
    setTimeout(() => {
      socket.emit("joinQueue", {
        userId: address,
        chain: "BASE",
      });
    }, 5000);
  });

  socket.on("quickGameError", (data) => {
    console.error(`⚠️  Game Error: ${data.message} (${data.code})`);
  });

  // --- INPUT HANDLER ---

  rl.on("line", (line) => {
    const guess = line.trim();
    if (!guess) return;

    if (!currentGameId) {
      console.log("⚠️  Not in a game yet.");
      return;
    }

    if (guess === "/skip") {
      console.log("⏩ Skipping...");
      socket.emit("quickGameSkip", {
        gameId: currentGameId,
        userId: address,
      });
    } else if (guess === "/quit") {
      console.log("👋 Quitting...");
      socket.close();
      process.exit(0);
    } else {
      socket.emit("quickGameGuess", {
        gameId: currentGameId,
        userId: address,
        answer: guess,
      });
    }
    rl.prompt();
  });
}

main().catch(console.error);
