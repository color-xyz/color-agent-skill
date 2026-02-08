/**
 * ColorNftPouch ABI - Minimal version with only used functions
 * Contract: 0x32B9d51Ce56774C2A251A1A0CFe1E599Bf88128A (Base)
 */
export const ColorNftPouch = [
  {
    inputs: [{ internalType: "address", name: "_owner", type: "address" }],
    name: "getOwnedIds",
    outputs: [{ internalType: "uint256[]", name: "", type: "uint256[]" }],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [{ internalType: "uint256", name: "_tokenId", type: "uint256" }],
    name: "unstakeNft",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function"
  }
] as const;
