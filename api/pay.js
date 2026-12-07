export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { phone, amount } = req.body;

  let clean = String(phone || "").replace(/\s+/g, "");
  if (clean.startsWith("+")) clean = clean.slice(1);
  if (clean.startsWith("0")) clean = "254" + clean.slice(1);
  if (!clean.startsWith("254")) {
    return res.status(400).json({ error: "Use format 0746845230" });
  }

  const payAmount = Number(amount) || 500;
  if (payAmount < 500) {
    return res.status(400).json({ error: "OptimaPay minimum is 500" });
  }

  const payload = {
    phone: clean,
    amount: payAmount,
    reference: "AVIATOR-" + Date.now(),
    description: "Aviator Access",
    callback_url: "https://aviator-pro-henna.vercel.app/api/callback"
  };

  const response = await fetch("https://global.optimapaybridge.co.ke/api/v2/collecto/initiate", {
    method: "POST",
    headers: {
      "X-API-KEY": process.env.OPTIMA_API_KEY,
      "X-API-SECRET": process.env.OPTIMA_API_SECRET,
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify(payload)
  });

  const text = await response.text();
  return res.status(response.status).json({ raw: text });
}
