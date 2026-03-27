export interface GameRule {
  title: string;
  rules: string[];
  bettingOptions: string[];
  payouts: string[];
}

export const GAME_RULES: Record<string, GameRule> = {
  "aviator": {
    title: "Aviator Rules",
    rules: [
      "Place one or more bets before the round starts.",
      "Watch the plane take off and the multiplier increase.",
      "Cash out at any time to win your bet multiplied by the current multiplier.",
      "If the plane flies away before you cash out, you lose your bet."
    ],
    bettingOptions: [
      "Single Bet: Place one bet per round.",
      "Double Bet: Place two independent bets per round.",
      "Auto Bet: Automatically place bets for future rounds.",
      "Auto Cash Out: Automatically cash out at a predefined multiplier."
    ],
    payouts: [
      "Payout = Bet Amount × Multiplier at the moment of Cash Out.",
      "Minimum Multiplier: 1.00x",
      "Maximum Multiplier: Unlimited (theoretically)"
    ]
  },
  "crash": {
    title: "Crash Rules",
    rules: [
      "Place your bet before the round begins.",
      "The multiplier starts at 1.00x and grows exponentially.",
      "Click 'Cash Out' to secure your winnings at the current multiplier.",
      "If the game 'Crashes' before you cash out, your bet is lost."
    ],
    bettingOptions: [
      "Standard Bet: Manual entry of bet amount.",
      "Quick Bets: Preset amounts for faster play."
    ],
    payouts: [
      "Winnings = Bet × Multiplier at Cash Out.",
      "House Edge: 1% (Game can crash at 1.00x)"
    ]
  },
  "mines": {
    title: "Mines Rules",
    rules: [
      "Select the number of mines (1-24) to be hidden on the 5x5 grid.",
      "Click on tiles to reveal gems or mines.",
      "Each gem revealed increases your current multiplier.",
      "Cash out at any time to take your winnings.",
      "If you hit a mine, the round ends and you lose your bet."
    ],
    bettingOptions: [
      "Adjustable Mines: Change risk by increasing/decreasing mine count.",
      "Random Pick: Let the system pick a tile for you."
    ],
    payouts: [
      "Payout increases with each gem found.",
      "Higher mine counts result in much higher multipliers per gem."
    ]
  },
  "roulette": {
    title: "Roulette Rules",
    rules: [
      "Place bets on numbers, colors, or groups of numbers.",
      "The wheel spins and the ball lands on a random number (0-36).",
      "If the ball lands on a number covered by your bet, you win."
    ],
    bettingOptions: [
      "Straight Up: Single number bet.",
      "Red/Black: Bet on the color of the winning number.",
      "Even/Odd: Bet on whether the number is even or odd.",
      "Dozens: Bet on groups of 12 numbers (1-12, 13-24, 25-36)."
    ],
    payouts: [
      "Straight Up: 35 to 1",
      "Red/Black or Even/Odd: 1 to 1",
      "Dozens or Columns: 2 to 1"
    ]
  },
  "teen-patti": {
    title: "Teen Patti Rules",
    rules: [
      "A simplified version where you bet on which hand will be stronger.",
      "Hands are ranked: Trail (Three of a kind) > Pure Sequence > Sequence > Color > Pair > High Card.",
      "Compare Player A and Player B hands."
    ],
    bettingOptions: [
      "Bet on Player A",
      "Bet on Player B",
      "Bet on Tie"
    ],
    payouts: [
      "Player A/B Win: 1.9x (approx)",
      "Tie: 8x or higher"
    ]
  },
  "dragon-tiger": {
    title: "Dragon vs Tiger Rules",
    rules: [
      "Two cards are dealt: one to the Dragon and one to the Tiger.",
      "The side with the higher card value wins (King is highest, Ace is lowest).",
      "If both cards have the same value, it's a Tie."
    ],
    bettingOptions: [
      "Bet on Dragon",
      "Bet on Tiger",
      "Bet on Tie"
    ],
    payouts: [
      "Dragon/Tiger Win: 1 to 1",
      "Tie: 8 to 1"
    ]
  },
  "high-low": {
    title: "High/Low Rules",
    rules: [
      "A card is dealt face up.",
      "Predict if the next card will be Higher or Lower than the current one.",
      "Correct predictions allow you to continue or cash out."
    ],
    bettingOptions: [
      "Higher",
      "Lower",
      "Same (Tie)"
    ],
    payouts: [
      "Multipliers vary based on the probability of the outcome."
    ]
  },
  "lucky-number": {
    title: "Lucky Number Rules",
    rules: [
      "Pick a number between 0 and 99.",
      "A random number is generated.",
      "If your number matches or falls within the winning range, you win."
    ],
    bettingOptions: [
      "Single Number",
      "Range Bets (Under/Over)"
    ],
    payouts: [
      "Exact Match: High payout (e.g., 90x)",
      "Range Match: Lower payout based on range size."
    ]
  },
  "ludo": {
    title: "Ludo Rules",
    rules: [
      "Bet on which color (Red, Green, Blue, Yellow) the dice will 'favor' or land on.",
      "The dice is rolled, and the winning color is determined."
    ],
    bettingOptions: [
      "Color Bet: Pick one of the four colors."
    ],
    payouts: [
      "Winning Color: 3.8x (approx)"
    ]
  }
};
