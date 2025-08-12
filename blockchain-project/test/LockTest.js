const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Lock", function () {
  let lock, unlockTime, owner, otherAccount;

  beforeEach(async function () {
    [owner, otherAccount] = await ethers.getSigners();

    unlockTime = (await ethers.provider.getBlock("latest")).timestamp + 365 * 24 * 60 * 60;

    const Lock = await ethers.getContractFactory("Lock");
    lock = await Lock.deploy(unlockTime, { value: ethers.parseEther("1") });
    await lock.waitForDeployment();
  });

  it("Should set the correct unlock time", async function () {
    expect(await lock.unlockTime()).to.equal(unlockTime);
  });

  it("Should store the correct owner", async function () {
    expect(await lock.owner()).to.equal(owner.address);
  });

  it("Should not allow withdrawal before unlock time", async function () {
    await expect(lock.withdraw()).to.be.revertedWith("You can't withdraw yet");
  });

  it("Should allow withdrawal after unlock time", async function () {
   
    await ethers.provider.send("evm_increaseTime", [365 * 24 * 60 * 60]);
    await ethers.provider.send("evm_mine");

    const initialBalance = await ethers.provider.getBalance(owner.address);
    const tx = await lock.withdraw();
    const receipt = await tx.wait();

    const gasUsed = receipt.gasUsed * receipt.gasPrice;
    const finalBalance = await ethers.provider.getBalance(owner.address);

    expect(finalBalance).to.be.closeTo(initialBalance + ethers.parseEther("1"), gasUsed);
  });
});
