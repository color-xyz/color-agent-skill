import { io, Socket } from "socket.io-client";
import { ethers } from "ethers";

interface GameStartedPayload {
  gameId: string;
  currentNftUri: string;
  opponent: { userId: string };
}

interface GuessResultPayload {
  correct: boolean;
  nextNftUri?: string;
  newScore: number;
  gameId: string;
}

export class GameClient {
  private socket: Socket | null = null;
  private userId: string | null = null;
  private privateKey?: string;
  private gameId: string | null = null;
  private serverUrl: string;
  private chain: string | number;
  private visionCallback: (imageUrl: string) => Promise<string>;

  constructor(
    serverUrl: string,
    chain: string | number,
    visionCallback: (imageUrl: string) => Promise<string>,
    privateKey?: string,
  ) {
    this.serverUrl = serverUrl;
    this.privateKey = privateKey;
    this.chain = chain;
    this.visionCallback = visionCallback;

    if (privateKey) {
      this.userId = new ethers.Wallet(privateKey).address;
    }
  }

  async start() {
    if (this.socket?.connected) return;

    console.log(`Connecting to ${this.serverUrl}/quick-game...`);

    let authPayload = {};

    if (this.privateKey) {
      const wallet = new ethers.Wallet(this.privateKey);
      // TODO: Fetch this message from the server to enable replay protection and dynamic updates
      const signature = await wallet.signMessage(
        "Please sign this message to prove wallet ownership",
      );
      authPayload = {
        userId: this.userId!, // Validated above
        signature: signature,
      };
      console.log(`Authenticated as ${this.userId}`);
    } else {
      // Generate Guest ID
      // Format: guest_xxxxxxxx-xxxx-4xxx (18 chars UUID prefix)
      const uuidPart = crypto.randomUUID().substring(0, 18);
      this.userId = `guest_${uuidPart}`;

      authPayload = {
        userId: this.userId,
      };
      console.log(
        `No private key provided. Generated Guest ID: ${this.userId}`,
      );
    }

    this.socket = io(`${this.serverUrl}/quick-game`, {
      transports: ["websocket"],
      auth: authPayload,
    });

    this.socket.on("quickGameError", (data: any) => {
      if (data.code === "already_in_queue") {
        console.log("⚠️ Already in queue, waiting for match...");
      } else {
        console.error("❌ Game Error:", data.message);
      }
    });

    this.setupListeners();
  }

  private setupListeners() {
    if (!this.socket) return;

    this.socket.on("connect", () => {
      console.log("✅ Connected to Game Server");
      this.joinQueue();
    });

    this.socket.on("gameStarted", async (data: GameStartedPayload) => {
      console.log(`🎮 Game Started vs ${data.opponent.userId}`);
      this.gameId = data.gameId;
      await this.processNft(data.currentNftUri);
    });

    this.socket.on("guessResult", async (data: GuessResultPayload) => {
      if (data.correct) {
        console.log(`✅ Correct! Score: ${data.newScore}`);
        if (data.nextNftUri) {
          await this.processNft(data.nextNftUri);
        }
      } else {
        console.log("❌ Wrong guess");
      }
    });

    this.socket.on("gameEnded", (data: any) => {
      console.log("🏁 Game Ended:", data);
      this.gameId = null;
      // Optionally rejoin queue
      // setTimeout(() => this.joinQueue(), 5000);
    });
  }

  private joinQueue() {
    console.log(`Joining queue on ${this.chain}...`);
    this.socket?.emit("joinQueue", {
      userId: this.userId,
      chain: this.chain,
    });
  }

  private async processNft(nftUri: string) {
    if (!this.gameId) return;

    console.log(`🖼️ New NFT received. Analyzing...`);
    // Add a small delay for "human-like" reaction time
    await new Promise((r) => setTimeout(r, 1000));

    const guess = await this.visionCallback(nftUri);
    console.log(`🤔 Bot guesses: "${guess}"`);

    if (guess && guess !== "skip") {
      this.socket?.emit("quickGameGuess", {
        gameId: this.gameId,
        userId: this.userId,
        answer: guess,
      });
    } else {
      this.socket?.emit("quickGameSkip", {
        gameId: this.gameId,
        userId: this.userId,
      });
    }
  }

  stop() {
    this.socket?.disconnect();
  }
}
