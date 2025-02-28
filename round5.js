const round5 = (round4Data) => {
    const getRandomPosition = (min, max) =>
      Math.floor(Math.random() * (max - min + 1)) + min;
  
    let round5RewardPos;
    let round5RewardValue;
  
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
      round5RewardPos = getRandomPosition(0, 15);
    } while (
      round4Data.revealedPositions.includes(round5RewardPos) ||
      round4Data.playerBlueClickedPos.includes(round5RewardPos) ||
      round4Data.playerRedClickedPos.includes(round5RewardPos) ||
      round4Data.round2RewardPos === round5RewardPos ||
      round4Data.mysteryTilePos === round5RewardPos ||
      round4Data.trapPos === round5RewardPos ||
      round4Data.trapPos2 === round5RewardPos
    );

    round5RewardValue = getRandomRewardValue();
    
    const data = {
      round5RewardPos: round5RewardPos,
      round5RewardValue: round5RewardValue,
      getRound5Data: true
    };
    return data;
  };
  
  module.exports = round5;
  