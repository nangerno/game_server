const round1 = () => {
  const getRandomPosition = (min, max) =>
    Math.floor(Math.random() * (max - min + 1)) + min;

  let revealedPositions = [];
  let mysteryTilePos;
  let playerBlueClickedPos = [];
  let playerRedClickedPos = [];
  let trapPos, trapPos2;

  const getRandomTrapValue = () => {
    const randomNum = Math.floor(Math.random() * 100);

    if (randomNum < 25) {
      const negativePoints = Math.floor(Math.random() * 3) - 2;
      // Random number between -2 and 0
      return { type: "NP", value: negativePoints };
    } else if (randomNum < 50) {
      const givePoints = -(Math.floor(Math.random() * 2) + 1);
      // Random number between 1 and 2
      return { type: "RGP", value: givePoints };
    } else if (randomNum < 75) {
      // 25% chance: Lose 1 random ability
      return { type: "X", value: "X" };
    } else {
      // 25% chance: Poisoned - Lose 1 point each turn
      return { type: "P", value: "P" };
    }
  };

  const getRandomRewardValue = () => {
    const randomNum = Math.floor(Math.random() * 100);

    if (randomNum < 25) {
      const highPoints = Math.floor(Math.random() * 3) + 6;
      // Random number between 6 and 8
      return { type: "HP", value: highPoints };
    } else if (randomNum < 50) {
      // 25% chance: Gain 1 Trap Protection (Persist between rounds)
      return { type: "TP", value: "TP" };
    } else if (randomNum < 75) {
      const stealPoints = Math.floor(Math.random() * 2) + 1;
      // Random number between 1 and 2
      return { type: "SP", value: stealPoints };
    } else {
      // 25% chance: Double points next turn
      return { type: "DP", value: "x2" };
    }
  };

  const getRandomMysteryValue = () => {
    const randomNum = Math.floor(Math.random() * 100);

    if (randomNum < 10) {
      // 10% chance: No Effect
      return { type: "NE", value: 0 };
    } else if (randomNum < 40) {
      const mysteryValue = Math.floor(Math.random() * 5) - 2;
      // Random number from -2 to 2
      return { type: "M", value: mysteryValue };
    } else if (randomNum < 70) {
      // 30% chance: Random Trap
      return { type: "T", value: getRandomTrapValue() };
    } else {
      // 30% chance: Random Reward
      return { type: "R", value: getRandomRewardValue() };
    }
  };

  while (revealedPositions.length < 2) {
    const randomPos = getRandomPosition(0, 15);
    if (!revealedPositions.includes(randomPos)) {
      revealedPositions.push(randomPos);
    }
  }

  do {
    mysteryTilePos = getRandomPosition(0, 15);
  } while (
    revealedPositions.includes(mysteryTilePos) ||
    playerBlueClickedPos.includes(mysteryTilePos) ||
    playerRedClickedPos.includes(mysteryTilePos) ||
    trapPos === mysteryTilePos ||
    trapPos === mysteryTilePos
  );

  do {
    trapPos = getRandomPosition(0, 15);
  } while (
    revealedPositions.includes(trapPos) ||
    playerBlueClickedPos.includes(trapPos) ||
    playerRedClickedPos.includes(trapPos) ||
    mysteryTilePos === trapPos ||
    trapPos2 === trapPos
  );

  do {
    trapPos2 = getRandomPosition(0, 15);
  } while (
    revealedPositions.includes(trapPos2) ||
    playerBlueClickedPos.includes(trapPos2) ||
    playerRedClickedPos.includes(trapPos2) ||
    mysteryTilePos === trapPos2 ||
    trapPos == trapPos2
  );

  let mysteryValue = getRandomMysteryValue();
  let trapValue = getRandomTrapValue();
  let trapValue2 = getRandomTrapValue();
  let gridValue = Array.from({ length: 16 }, () => getRandomPosition(2, 5));
  let isHeads = Math.random() > 0.5;


  const data = {
    playerBlueClickedPos: playerBlueClickedPos,
    playerRedClickedPos: playerRedClickedPos,
    mysteryTilePos: mysteryTilePos,
    mysteryValue: mysteryValue,
    trapPos: trapPos,
    trapPos2: trapPos2,
    trapValue: trapValue,
    trapValue2: trapValue2,
    revealedPositions: revealedPositions,
    gridValue: gridValue,
    isHeads: isHeads,
  };
  return data;
};

module.exports = round1;
