import { ethers, network } from "hardhat";
import * as fs from "fs";
import * as path from "path";

async function main() {
  const [deployer] = await ethers.getSigners();
  const net = await ethers.provider.getNetwork();

  console.log("=====================================================");
  console.log("Deploying AuditTrail.sol (TypeScript + Optimism L2)");
  console.log(`Network          : ${network.name} (Chain ID: ${net.chainId})`);
  console.log(`Gateway / Signer : ${deployer.address}`);
  console.log("=====================================================");

  const AuditTrail = await ethers.getContractFactory("AuditTrail");
  const contract = await AuditTrail.deploy(deployer.address);
  await contract.waitForDeployment();

  const contractAddress = await contract.getAddress();
  const deployTx = contract.deploymentTransaction();
  const receipt = deployTx ? await deployTx.wait() : null;

  console.log(`AuditTrail deployed to : ${contractAddress}`);
  if (receipt) {
    console.log(`Gas used               : ${receipt.gasUsed.toString()}`);
    console.log(`Transaction hash       : ${receipt.hash}`);
  }

  const outPath = path.join(__dirname, "..", "deployment-optimism.json");
  fs.writeFileSync(
    outPath,
    JSON.stringify(
      {
        network: network.name,
        chainId: Number(net.chainId),
        contractAddress,
        gateway: deployer.address,
        txHash: receipt?.hash ?? null,
        gasUsed: receipt ? Number(receipt.gasUsed) : null,
        deployedAt: new Date().toISOString(),
      },
      null,
      2
    )
  );
  console.log(`Metadata saved to      : ${outPath}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
