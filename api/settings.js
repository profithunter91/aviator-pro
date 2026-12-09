export default function handler(req, res) {
  return res.status(200).json({
    success: true,
    settings: {
      minDeposit: 400,
      minStake: 500,
      maxStake: 100000,
      siteName: "Aviator Pro"
    }
  });
}
