const { buildModule } = require("@nomicfoundation/hardhat-ignition/modules");

module.exports = buildModule("EchoChainModule", (m) => {
const echoChain = m.contract("EchoChain");
6
return { echoChain };
});