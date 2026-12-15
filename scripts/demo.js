// start the node and deploy with ignition first, then run:
//   npx hardhat run scripts/demo.js --network localhost
const fs = require("fs");
const path = require("path");
const { ethers, network } = require("hardhat");

const ADDRESS_FILE = path.join(
  __dirname, "..", "ignition", "deployments", "chain-31337", "deployed_addresses.json"
);

async function main() {
  if (network.name !== "localhost") {
    throw new Error("Run this with --network localhost");
  }
  if (!fs.existsSync(ADDRESS_FILE)) {
    throw new Error("No deployed address found. Deploy with Ignition first.");
  }
  const address = JSON.parse(fs.readFileSync(ADDRESS_FILE, "utf8"))["EchoChainModule#EchoChain"];
  if ((await ethers.provider.getCode(address)) === "0x") {
    throw new Error("No contract at the saved address. If you restarted the node, deploy again.");
  }

  // The first local account deployed the contract, so it is the owner.
  const [owner, studentA, studentB, council] = await ethers.getSigners();
  const echoChain = await ethers.getContractAt("EchoChain", address);
  console.log("EchoChain at:", address);

  // 1. Two students submit feedback from different accounts.
  const textA = "The library needs more power outlets.";
  const textB = "Please post exam schedules earlier.";
  const firstId = await echoChain.getFeedbackCount();
  const secondId = firstId + 1n;

  await (await echoChain.connect(studentA).submitFeedback("Facilities", textA)).wait();
  await (await echoChain.connect(studentB).submitFeedback("Academics", textB)).wait();
  console.log("\nTotal feedback:", await echoChain.getFeedbackCount());
  await printFeedback(echoChain, firstId);
  await printFeedback(echoChain, secondId);

  // 2. The owner adds a reviewer.
  await (await echoChain.connect(owner).addReviewer(council.address)).wait();
  console.log("\nReviewer added:", council.address, await echoChain.reviewers(council.address));

  // 3. The new reviewer marks the first feedback as reviewed.
  await (await echoChain.connect(council).markReviewed(firstId)).wait();
  console.log("\nAfter markReviewed:");
  await printFeedback(echoChain, firstId);

  // 4. Verify the original text, then an altered copy.
  const altered = "The library needs fewer power outlets.";
  console.log("\nVerify original text:", await echoChain.verifyFeedback(firstId, textA));
  console.log("Verify altered text: ", await echoChain.verifyFeedback(firstId, altered));
}

async function printFeedback(echoChain, id) {
  const feedback = await echoChain.getFeedback(id);
  const status = feedback.status === 0n ? "Submitted" : "Reviewed";
  console.log(`  #${feedback.id} [${feedback.category}] "${feedback.content}" from ${feedback.submitter} (${status})`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
