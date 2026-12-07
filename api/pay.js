export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { phone } = req.body;

  let clean = String(phone || "").replace(/\s+/g, "");
  if (clean.startsWith("0")) clean = "+254" + clean.slice(1);
  if (clean.startsWith("254")) clean = "+" + clean;
  if (!clean.startsWith("+254")) {
    return res.status(400).json({ error: "Use format 0746845230" });
  }

  const payload = {
    amount: 10,
    callback_url: "https://aviator-pro-henna.vercel.app/api/callback",
    channel_id: "CH_5DD0B06B",
    phone_number: clean,
    api_ref: "AVIATOR-" + Date.now()
  };

  const response = await fetch("https://pay.lipwa.app/api/payments", {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + process.env.LIPIA_API_KEY,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  const text = await response.text();
  return res.status(response.status).json({ raw: text });
}
