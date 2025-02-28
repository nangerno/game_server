const round2 = (round1Data) => {
    const getRandomPosition = (min, max) =>
      Math.floor(Math.random() * (max - min + 1)) + min;

    let round2RewardPos;
    let round2RewardValue;
    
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
  
    do {
      round2RewardPos = getRandomPosition(0, 15);
    } while (
      round1Data.revealedPositions.includes(round2RewardPos) ||
      round1Data.playerBlueClickedPos.includes(round2RewardPos) ||
      round1Data.playerRedClickedPos.includes(round2RewardPos) ||
      round1Data.mysteryTilePos === round2RewardPos ||
      round1Data.trapPos === round2RewardPos ||
      round1Data.trapPos2 === round2RewardPos
    );
  
    round2RewardValue = getRandomRewardValue();

    const data = {
      round2RewardPos: round2RewardPos,
      round2RewardValue: round2RewardValue,
      getRound2Data: true
    };

    return data;
  };
  
  module.exports = round2;
  