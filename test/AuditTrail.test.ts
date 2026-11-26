import { expect } from "chai";
import { ethers } from "hardhat";

describe("AuditTrail (Optimism L2 / EVM Federated Learning Audit)", function () {
  const HASH_1 = "0x" + "11".repeat(32);
  const HASH_2 = "0x" + "22".repeat(32);
  const ZERO_HASH = "0x" + "00".repeat(32);
  const CLIENT_1 = "0x" + "a1".repeat(32);
  const CLIENT_2 = "0x" + "b2".repeat(32);

  it("harus mencatat update model klien & model global serta memverifikasi integritasnya", async function () {
    const [gateway, attacker] = await ethers.getSigners();
    const AuditTrail = await ethers.getContractFactory("AuditTrail");
    const contract = await AuditTrail.deploy(gateway.address);
    await contract.waitForDeployment();

    // Catat update klien 1 pada ronde 1
    await expect(contract.submitModelUpdate(1, CLIENT_1, 1, HASH_1))
      .to.emit(contract, "ModelUpdateSubmitted");

    expect(await contract.verifyIntegrity(1, CLIENT_1, HASH_1)).to.equal(true);
    expect(await contract.verifyIntegrity(1, CLIENT_1, HASH_2)).to.equal(false);

    // Duplikat di ronde yang sama harus ditolak
    await expect(
      contract.submitModelUpdate(1, CLIENT_1, 1, HASH_2)
    ).to.be.revertedWithCustomError(contract, "AlreadyRecorded");

    // Hash nol harus ditolak
    await expect(
      contract.submitModelUpdate(1, CLIENT_2, 1, ZERO_HASH)
    ).to.be.revertedWithCustomError(contract, "ZeroHash");

    // Non-gateway harus ditolak
    await expect(
      contract.connect(attacker).submitModelUpdate(1, CLIENT_2, 1, HASH_2)
    ).to.be.revertedWithCustomError(contract, "NotGateway");

    // Catat model global ronde 1
    await expect(contract.submitGlobalModel(1, 1, HASH_2))
      .to.emit(contract, "GlobalModelSubmitted");
    expect(await contract.verifyGlobal(1, HASH_2)).to.equal(true);
  });
});
