const { buildModule } = require("@nomicfoundation/hardhat-ignition/modules");

module.exports = buildModule("EchoChainModule", (m) => {
  const echoChain = m.contract("EchoChain");
  return { echoChain };
});