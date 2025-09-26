const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying DrugTracker contract...");

  const DrugTracker = await ethers.getContractFactory("DrugTracker");
  const drugTracker = await DrugTracker.deploy();

  await drugTracker.deployed();

  console.log("DrugTracker deployed to:", drugTracker.address);

  // Register some sample participants for demo
  const [deployer, manufacturer, distributor, pharmacy] = await ethers.getSigners();

  console.log("\nRegistering participants...");
  
  await drugTracker.registerParticipant(
    manufacturer.address,
    "PharmaCorp Manufacturing",
    "manufacturer"
  );
  console.log("Manufacturer registered:", manufacturer.address);

  await drugTracker.registerParticipant(
    distributor.address,
    "MedDistribution Inc",
    "distributor"
  );
  console.log("Distributor registered:", distributor.address);

  await drugTracker.registerParticipant(
    pharmacy.address,
    "HealthPlus Pharmacy",
    "pharmacy"
  );
  console.log("Pharmacy registered:", pharmacy.address);

  console.log("\nContract deployment and setup completed!");
  console.log("Contract Address:", drugTracker.address);
  console.log("Network:", (await ethers.provider.getNetwork()).name);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
