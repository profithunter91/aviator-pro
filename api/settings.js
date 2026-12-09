export default function handler(req, res) {
  return res.status(200).json({
    success: true,
    settings: {
      minDeposit: 0,
      minStake: 0,
      maxStake: 100000,
      siteName: "Aviator Pro"
    }
  });
}
