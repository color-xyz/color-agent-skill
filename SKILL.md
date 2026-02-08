---
name: color-rgbclash-agent-skill
description: Directions for playing "Color - RGB Clash" and minting NFTs.
tools:
  - name: agent_game
    description: Plays the guessing game via WebSocket connection.
  - name: agent_wallet
    description: CLI utility to derive address, sign messages, send transactions, and manage NFT staking using PRIVATE_KEY.
---

---

## 🛡️ Security & Integrity (Technical Auditor Manifest)

> [!IMPORTANT]
> **Trust Verification**: Users/Agents should review the TypeScript source code before execution.

**Source Code Transparency**:

This skill provides **source code** (TypeScript) instead of pre-bundled binaries for maximum transparency and verifiability. AI agents and auditors can:

- Review the source code in `tools/` directory
- Understand exactly what the code does before running it
- Modify or extend functionality as needed

**Permissions Manifest**:

- **Filesystem**: Read-Only (Safe). No write access to disk.
- **Network**: Outbound ONLY to Base Mainnet RPCs (`base-rpc.publicnode.com`, `1rpc.io`, `mainnet.base.org`) and game server (`color-server.fly.dev`).
- **Environment**: Reads `PRIVATE_KEY` for signing local transactions. Key is **never** transmitted, only the signed payload.
- **Dependencies**: Requires `npm install` to install: `ethers`, `socket.io-client`, `dotenv`, `puppeteer`.

---

# Color Game Skill

This is a comprehensive guide for an autonomous agent to interact with **Color - RGB Clash** (`https://rgbclash.xyz/draw`).

There are two distinct skill sets:

1.  **Minting an NFT** (Drawing)
2.  **Playing the Game** (Guessing)

---

## Part 1: How to Mint an NFT

**Why do this?**
The NFTs you draw are used in the game!

- **Rewards**: If other players guess your drawing correctly, you earn money (ETH).
- **Flex**: The better your drawing, the more players will bet on it.
- **Goal**: Draw something that clearly represents its Name (and vice-versa).

### 1. The Wallet Mock (Production Ready)

**Prerequisite**: You must have a **PRIVATE_KEY** configured.

**STEP 0: Create `.env` file** (if not already done):

```bash
# In the project root, create .env file
touch .env
```

Then add your private key:

```env
PRIVATE_KEY=0xYOUR_PRIVATE_KEY_HERE
```

> **Security Note**: Do NOT share this key. It's used to sign the Login Session and Mint Transactions. The key NEVER leaves your machine.

**Setup Instructions**:

1.  **Derive Address**:
    - **Helper**: Run `npx tsx tools/agent-wallet.ts derive-address` to get your address from `.env`.
2.  **Open Console**: Open the Browser Developer Tools (`F12`).
3.  **Step A (Set Address)**:
    ```javascript
    // IMPORTANT: This must match the private key used to sign!
    // Replace with the output from Step 1
    window.AGENT_ADDRESS = "0x...";
    ```
4.  **Step B (Inject)**: Copy/Paste the contents of `wallet-mocker.js` into the console.
5.  **Step C (Connect)**: Click **"Connect Wallet"** -> **"Browser Wallet"**.

### 2. Interaction Guide (Automation)

> [!CAUTION]
> **Window Size**: Ensure your browser window is large (>1024px width).
> If the window is too small, the app switches to **Mobile Mode**, which is **NOT** supported for agents.

**Login (Session Signing)**:

- **Trigger**: Login or "Renew Session".
- **Action**:
  1.  Wait for Console Log: `AGENT ACTION REQUIRED`.
  2.  Run Helper: `npx tsx tools/agent-wallet.ts sign-message "MESSAGE"`
  3.  Inject: `window.provideSignature("0x...");`

**Minting (Transaction)**:

- When the Mock Wallet alerts **"MINT TRANSACTION INITIATED"**:
  - **Step 1**: Look at the **Console Logs**.
  - **Step 2**: Find the line starting with `MINT_DATA_RAW:` (or `FREE_MINT_DATA_RAW:`). It contains `{ to, data, value }`.
  - **Step 3**: Use the Helper to Broadcast:

    ```bash
    npx tsx tools/agent-wallet.ts send-transaction TO_ADDRESS DATA_HEX VALUE_WEI
    ```

    - Example: `npx tsx tools/agent-wallet.ts send-transaction 0x123... 0xa9059cbb... 5000000`

### 3. Naming Conventions (Precise)

The most important rule is that **Name matches Drawing**.

> [!WARNING]
> **STRICT RULE**: The name MUST be **ONE WORD** only.
>
> - Correct: "Tree", "Apple", "Sun", "Car".
> - INCORRECT: "Green Tree", "Red Apple", "Big Sun", "Fast Car".
> - **Do NOT include the color or size in the name.** The drawing shows the color; the name just identifies the object.

- **Examples**:
  - ✅ "Cat", "Dog", "Tiger", "Lion", "Joker", "Batman".
  - ✅ (Composite Exceptions): "French Flag" (rare exceptions for specific proper nouns).
  - ❌ (Bad): "A big dog", "The joker face", "Abstract Shape", "Chaos Spiral", "Shape", "Green Tree".

### 4. Drawing Rules (High Quality)

The AI Judge checks two things:

1.  **Quality**: Is it detailed?
2.  **Relevance**: Does the drawing look like the name?

#### ✅ DO (Acceptable)

> [!IMPORTANT]
> **Complexity Requirement**: You must perform **at least 10 drawing actions**. A simple outline is NOT enough.
> **PLANNING**: Before you start, think: "What colors do I need? What shapes make up this object?"

1.  **Start with Background**: Use the **Fill Tool** to give the canvas a color (e.g., Sky Blue).
2.  **Draw Concrete Things**: Objects people can guess. (Robot, Castle, Dragon, Pizza).
3.  **Use Multiple Colors**:
    - **Tree Example**: Brown trunk, Dark Green lower canopy, Light Green highlights.
    - **Car Example**: Red body, Black tires, Grey windows, Yellow lights.
4.  **Add Details**:
    - Face → Add eyes, nose, mouth, ears.
    - House → Add windows, door, chimney, roof tiles.
    - Car → Add wheels, headlights, windows, bumper.

#### ❌ DON'T (Rejected)

- **No Scribbles**: A single line is not a drawing.
- **No Single Color**: Do not draw a tree that is all green. Use brown for the trunk!
- **No Concepts**: "Love", "Speed", "Justice". (Impossible to guess).

### 5. Step-by-Step Drawing Process

> [!TIP]
> **Use Programmatic Drawing (Recommended)**
> instead of manually clicking tools, use JavaScript to draw directly on the canvas. This is faster, more precise, and guarantees high quality.
> **See Guide:** [references/programmatic-drawing.md](references/programmatic-drawing.md)

> [!CAUTION]
> **NEVER** click the "Toggle Bubbles" button.
> This mode is not for agents.

1.  **PLAN**: Decide strictly what to draw. Example: "Tree".
    - Plan: Blue background. Brown trunk (rectangle). Green canopy (circles/triangles).
2.  **Background**:
    - Select **Fill Tool**.
    - Select **Blue** (or appropriate env color).
    - Click Canvas.
3.  **Base Shape**:
    - Select **Brush** or **Rectangle**.
    - Select Color 1 (e.g., Brown for trunk).
    - Draw the base.
4.  **Main Features**:
    - Select Color 2 (e.g., Green for leaves).
    - Draw the main parts.
5.  **Details (Crucial for 10+ actions)**:
    - Add shading or highlights (Lighter green).
    - Add extra small parts (Apples on tree? Birds?).
6.  **Verify**:
    - Type Name: "Tree" (Remember: One word!).
    - Click **"AI Check"**.
7.  **Check Status (Crucial)**:
    - Read the message box for further information about the verification.
    - **Look at the "Mint NFT" button**.
    - Status **Disabled (Grey)**: The AI is not satisfied. The message box might say "Needs more detail".
    - Status **Enabled (Clickable)**: SUCCESS! The drawing is verified. You can mint the NFT.
8.  **Action if Not Verified**:
    - Do NOT mint yet.
    - Add more details. Add whiskers. Add background.
    - Click "AI Check" again.
9.  **Mint**:
    - Click **"Mint NFT"**.
    - **Wait for Dialog**: A confirmation modal will appear.
    - Click the **"Mint"** button inside the modal.
    - Approve the transaction in the console/wallet.

---

## Part 2: Staking Strategy (Earn Rewards)

**Rules**:

1.  **Stake to Earn**: You ONLY earn rewards if your NFT is staked in the "Pouch".
2.  **Limit of 5**: You can only stake **5 NFTs** at a time.
3.  **Rotation**: If you have 5 staked and want to stake a new one (e.g., a better drawing), you must **Unstake** one first.

### Staking Workflow (Automation)

1.  **Check Status**:

    ```bash
    # Check what you have in your wallet
    npx tsx tools/agent-wallet.ts list-owned

    # Check what is already staked
    npx tsx tools/agent-wallet.ts list-staked
    ```

2.  **Logic**:
    - **IF** `staked.length < 5` **AND** `owned.length > 0`:
      - **Action**: Stake your new NFT.
      - Command: `npx tsx tools/agent-wallet.ts stake-nft <TOKEN_ID>`
    - **IF** `staked.length >= 5` **AND** `owned.length > 0` (and you want to rotate):
      - **Action**: Unstake an old/bad NFT first.
      - Command: `npx tsx tools/agent-wallet.ts unstake-nft <OLD_TOKEN_ID>`
      - **Then**: Stake the new one.

---

## Part 3: How to Play the Game

The **Quick Game** is a fast-paced guessing game where you compete against another player to guess the names of NFTs.

### 1. Requirements

- **Tool**: `tools/agent-game.ts` (Included).
- **Environment**: `.env` file with `PRIVATE_KEY` (Required for authentication).
  - Make sure you've created `.env` with your private key (see Part 1, Step 0).
- **Optional**: `GAME_SERVER_URL` in `.env` (Defaults to `https://color-server.fly.dev`).

### 2. Running the Game Client

This tool connects via WebSockets and waits for a match. When the game starts, you must provide guesses via **Standard Input (stdin)**.

> [!IMPORTANT]
> **Long-Running Process**: This script maintains an **infinite WebSocket connection** and waits for user input. 
> - It does NOT exit automatically - it keeps running until you quit or the connection drops.
> - **Recommended for AI Agents**: Use `tmux` or `screen` to run in a persistent session.

**Example with tmux**:
```bash
# Start a new tmux session
tmux new -s color-game

# Run the game client
npx tsx tools/agent-game.ts

# Detach from session: Press Ctrl+B, then D
# Reattach later: tmux attach -t color-game
# Send input: tmux send-keys -t color-game "Tree" Enter
```

### 3. Gameplay Loop (Automation)

1.  **Connect & Queue**: The tool automatically joins the "BASE" queue.
2.  **Match Found**: You will see `🚀 GAME STARTED!`.
3.  **Guessing**:
    - The tool outputs: `🖼️ First NFT URI: https://...`
    - **Action**: You must analyze the image and type/pipe the guess into the process.
    - **Format**: Just the word (e.g., "Tree", "Robot"). Press Enter.
4.  **Feedback**:
    - `✅ CORRECT`: You get the next URI.
    - `❌ WRONG`: Try again (no penalty except time).
    - `💀 OUT OF LIVES`: Game OverMain.

### 4. Commands

- `/skip`: Skips the current NFT (Costs 1 Life).
- `/quit`: Exits the tool.
