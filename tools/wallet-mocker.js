/**
 * MOCK WALLET SCRIPT
 *
 * This script injects a Web3 provider compatible with EIP-1193 into the browser.
 * It allows the OpenClaw Agent to interact with dApps without a browser extension.
 *
 * USAGE:
 * The Agent must:
 * 1. Have its own PRIVATE_KEY in its environment.
 * 2. Derive its Public Address from that key.
 * 3. Set window.AGENT_ADDRESS = "0x..." before pasting this script.
 * 4. Paste this entire block into the Console.
 */

(function () {
  console.log("💉 Injecting Production Mock Wallet...");

  // Validate Prerequisite
  if (!window.AGENT_ADDRESS) {
    console.error(
      "❌ ERROR: window.AGENT_ADDRESS is not set. Please set it to your wallet address before running this script.",
    );
    return;
  }

  const AGENT_ADDRESS = window.AGENT_ADDRESS;
  const CHAIN_ID = "0x2105"; // Base Chain (8453)

  // EIP-1193 Provider
  const provider = {
    isMetaMask: true,
    isBraveWallet: false,
    isRabby: false,

    request: async ({ method, params }) => {
      console.log(`[Wallet] Method: ${method}`, params);

      switch (method) {
        case "eth_requestAccounts":
        case "eth_accounts":
          return [AGENT_ADDRESS];

        case "eth_chainId":
          return CHAIN_ID;

        case "net_version":
          return parseInt(CHAIN_ID, 16).toString();

        case "personal_sign":
          console.log("[Wallet] SIGNING REQUEST RECEIVED.");
          console.log(`Params: ${params[0]}`);
          console.log("⚠️  AGENT ACTION REQUIRED: Automate the signature.");
          console.log(
            "1. Get signature from your backend (using crypto-helper).",
          );
          console.log(
            "2. Inject it back using: window.provideSignature('0x...')",
          );

          // NON-BLOCKING AUTOMATION API
          return new Promise((resolve) => {
            // Expose the resolver so the Agent can call it programmatically
            window.provideSignature = (sig) => {
              console.log("✅ Signature received via window.provideSignature");
              const cleanSig = sig.trim();
              if (!cleanSig.startsWith("0x")) {
                console.error("❌ Signature must start with 0x");
              }
              resolve(cleanSig);
              // Cleanup
              delete window.provideSignature;
            };
          });

        case "eth_sendTransaction":
          console.log("[Wallet] TRANSACTION REQUEST RECEIVED.");
          console.log(
            "⚠️  AGENT ACTION REQUIRED: Broadcast this transaction using the helper:",
          );
          console.log(
            "   (Wait for MINT_DATA_RAW (or FREE_MINT_DATA_RAW) log to appear in console for exact arguments)",
          );
          console.log(
            "   Then run: npx tsx src/tools/crypto-helper.ts send-transaction <TO> <DATA> <VALUE>",
          );
          alert(
            "MINT TRANSACTION INITIATED! Check Console Logs for helper command.",
          );
          return "0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef";

        case "eth_getBalance":
          return "0x56bc75e2d63100000"; // 100 ETH

        default:
          return null;
      }
    },

    on: (event, handler) => {},
    removeListener: (event, handler) => {},
  };

  window.ethereum = provider;
  console.log(`✅ Wallet Injected for ${AGENT_ADDRESS}`);
})();
