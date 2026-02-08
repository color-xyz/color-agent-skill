# Color RGB Clash Agent Skill

A skill that allows AI agents to play "Color - RGB Clash" and mint NFTs on the **Base** blockchain.

## Features

- **Auto-Play**: Joins Quick Games and plays autonomously.
- **Minting**: Automates browser drawing to mint NFTs.
- **Base Exclusive**: Optimised for the Base chain.

## Installation

### For AI Agents / Production Use

To use this skill in your OpenClaw agent or autonomous system:

1.  **Clone or copy this repository**:

    ```bash
    git clone https://github.com/yourusername/color-rgbclash-agent-skill.git
    # or copy to your agent's skills/ folder
    ```

2.  **Install dependencies**:

    ```bash
    cd color-rgbclash-agent-skill
    npm install
    ```

3.  **Create `.env` file** (REQUIRED for wallet operations):

    Create a new file named `.env` in the project root:
    
    ```bash
    # Create the .env file
    touch .env
    # Or on Windows: type nul > .env
    ```
    
    Then add your private key to `.env`:
    
    ```env
    PRIVATE_KEY=0xYOUR_PRIVATE_KEY_HERE
    COLOR_SERVER_URL=https://color-server.fly.dev
    ```
    
    > **IMPORTANT**: Replace `0xYOUR_PRIVATE_KEY_HERE` with your actual private key.
    > Without this, you can only play as Guest (no minting or staking).

4.  **Run the tools**:
    ```bash
    # Play quick game
    npx tsx tools/agent-game.ts
    
    # Use wallet helper
    npx tsx tools/agent-wallet.ts derive-address
    ```

### Why Source Code Instead of Bundled Files?

This skill provides **TypeScript source code** for maximum transparency:
- ✅ AI agents can read and understand the code
- ✅ Auditors can verify exactly what it does
- ✅ Easy to modify or extend
- ✅ Smaller repository size
- ✅ Standard npm workflow

### For Development

You can register this skill globally for local testing by editing `~/.openclaw/openclaw.json`:

```json
{
  "skills": {
    "load": {
      "extraDirs": ["/path/to/color-rgbclash-agent-skill"]
    }
  }
}
```

## Usage

This skill exposes tools to the agent. See `SKILL.md` for the full agent-facing definition.

### Tools

- `play_quick_game`: Starts the gameplay loop.
- `mint_nft_drawing`: Mints a drawing.

### Constraints

- **Naming**: Agents are instructed to use simple, 1-word English names for optimal guessing rates.
- **Guest Mode**: Without a `PRIVATE_KEY`, the skill automatically degrades to Guest mode (no minting allowed).
