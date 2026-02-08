import { ethers } from "ethers";
import * as dotenv from "dotenv";

console.error("DEBUG: Script starting...");

dotenv.config();

/**
 * CRYPTO HELPER TOOL
 *
 * This tool allows an Agent to perform cryptographic operations required by the Color Skill.
 * Usage:
 *   npx tsx src/tools/crypto-helper.ts [action] [args...]
 *
 * Actions:
 *   derive-address
 *   sign-message [message]
 *   send-transaction [to] [data] [value?]
 *   mint-nft [contract] [price] [name] [uri] [signature]
 */

const PRIVATE_KEY = process.env.PRIVATE_KEY;

if (!PRIVATE_KEY) {
  console.error("❌ ERROR: PRIVATE_KEY not found in .env");
  process.exit(1);
}

const wallet = new ethers.Wallet(PRIVATE_KEY);
// Provider and Wallet are initialized per-request in getWorkingProviderAndWallet()

const RPC_URLS = [
  "https://base-rpc.publicnode.com",
  "https://1rpc.io/base",
  "https://mainnet.base.org",
];

async function getWorkingProviderAndWallet() {
  for (const rpcUrl of RPC_URLS) {
    try {
      console.error(`🔄 Testing connection to: ${rpcUrl}`);
      const tempProvider = new ethers.JsonRpcProvider(rpcUrl);
      // Fast check: get block number with timeout
      await Promise.race([
        tempProvider.getBlockNumber(),
        new Promise((_, r) => setTimeout(() => r(new Error("Timeout")), 3000)),
      ]);
      console.error(`✅ Connected to ${rpcUrl}`);
      return {
        provider: tempProvider,
        wallet: wallet.connect(tempProvider),
      };
    } catch (e: any) {
      console.error(`⚠️  Skipping ${rpcUrl}: ${e.message}`);
    }
  }
  throw new Error("No working RPC provider found.");
}

async function main() {
  const action = process.argv[2];
  const args = process.argv.slice(3);

  switch (action) {
    case "derive-address":
      console.log(wallet.address);
      process.exit(0);
      break;

    case "sign-message":
      if (!args[0]) throw new Error("Message required");
      const message = args[0];
      let msgBytes: Uint8Array | string = message;
      if (message.startsWith("0x")) {
        try {
          msgBytes = ethers.getBytes(message);
        } catch {}
      }
      const signature = await wallet.signMessage(msgBytes);
      console.log(signature);
      process.exit(0);
      break;

    case "send-transaction": {
      if (args.length < 2)
        throw new Error("Usage: send-transaction <to> <data> [value]");
      const to = args[0];
      const data = args[1];
      const value = args[2] || "0";

      const { wallet: connectedWallet } = await getWorkingProviderAndWallet();

      console.error(`🚀 Preparing transaction...`);
      console.error(`   From: ${wallet.address}`);
      console.error(`   To: ${to}`);

      try {
        const tx = await connectedWallet.sendTransaction({
          to,
          data,
          value: ethers.parseEther(value),
          chainId: 8453,
        });
        console.error(`✅ Success!`);
        console.log(tx.hash);
        process.exit(0);
      } catch (err: any) {
        console.error(`❌ Transaction failed: ${err.message}`);
        process.exit(1);
      }
      break;
    }

    case "mint-nft": {
      if (args.length < 5)
        throw new Error(
          "Usage: mint-nft <contract> <price_wei> <name> <uri> <signature>",
        );
      const [contractAddr, priceWei, name, uri, sig] = args;
      const { wallet: connectedWallet } = await getWorkingProviderAndWallet();

      console.error(`🎨 Minting NFT '${name}'...`);
      const abi = [
        "function mint(string _name, string _uri, bytes _signature) payable returns (uint256)",
      ];
      const contract = new ethers.Contract(contractAddr, abi, connectedWallet);
      const mintTx = await contract.mint(name, uri, sig, { value: priceWei });
      console.log(mintTx.hash);
      process.exit(0);
      break;
    }

    case "list-owned": {
      const { wallet: connectedWallet } = await getWorkingProviderAndWallet();
      console.error("🔍 Querying owned NFTs...");
      const nftContract = new ethers.Contract(
        "0xCF4ac0E5220568629eec7FF6A76031a915952463",
        ["function getOwnedIds(address) view returns (uint256[])"],
        connectedWallet,
      );
      const ownedIds = await nftContract.getOwnedIds(wallet.address);
      console.log(JSON.stringify(ownedIds.map((id: BigInt) => id.toString())));
      process.exit(0);
      break;
    }

    case "list-staked": {
      const { wallet: connectedWallet } = await getWorkingProviderAndWallet();
      console.error("🔍 Querying staked NFTs...");
      const pouchContractForList = new ethers.Contract(
        "0x32B9d51Ce56774C2A251A1A0CFe1E599Bf88128A",
        ["function getOwnedIds(address) view returns (uint256[])"],
        connectedWallet,
      );
      const stakedIds = await pouchContractForList.getOwnedIds(wallet.address);
      console.log(JSON.stringify(stakedIds.map((id: BigInt) => id.toString())));
      process.exit(0);
      break;
    }

    case "stake-nft": {
      if (!args[0]) throw new Error("Usage: stake-nft <tokenId>");
      const stakeId = args[0];
      const { wallet: connectedWallet } = await getWorkingProviderAndWallet();

      const nftContractStake = new ethers.Contract(
        "0xCF4ac0E5220568629eec7FF6A76031a915952463",
        [
          "function safeTransferFrom(address from, address to, uint256 tokenId)",
        ],
        connectedWallet,
      );
      console.error(`🥩 Staking NFT #${stakeId}...`);
      const stakeTx = await nftContractStake.safeTransferFrom(
        wallet.address,
        "0x32B9d51Ce56774C2A251A1A0CFe1E599Bf88128A",
        stakeId,
      );
      console.log(stakeTx.hash);
      process.exit(0);
      break;
    }

    case "unstake-nft": {
      if (!args[0]) throw new Error("Usage: unstake-nft <tokenId>");
      const unstakeId = args[0];
      const { wallet: connectedWallet } = await getWorkingProviderAndWallet();

      const pouchContractUnstake = new ethers.Contract(
        "0x32B9d51Ce56774C2A251A1A0CFe1E599Bf88128A",
        ["function unstakeNft(uint256 _tokenId)"],
        connectedWallet,
      );
      console.error(`🔓 Unstaking NFT #${unstakeId}...`);
      const unstakeTx = await pouchContractUnstake.unstakeNft(unstakeId);
      console.log(unstakeTx.hash);
      process.exit(0);
      break;
    }

    default:
      console.log(
        "Usage: node agent-wallet.js <derive-address | sign-message | send-transaction | mint-nft | list-owned | list-staked | stake-nft | unstake-nft>",
      );
      process.exit(1);
  }
}

main().catch((err) => {
  console.error("❌ Crypto Error:", err.message);
  process.exit(1);
});
