export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  if (req.method === "OPTIONS") return res.status(200).end();
  let { phone, amount, plan } = req.body || {};
  phone = String(phone || "").replace(/\s/g, "");
  if (phone.startsWith("+")) phone = phone.slice(1);
  if (phone.startsWith("0")) phone = "254" + phone.slice(1);
  amount = Number(amount);
  const response = await fetch("https://api.lipia.app/api/payments", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.LIPIA_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      phone: phone,
      phone_number: phone,
      amount: amount,
      reference: (plan || "plan") + "-" + Date.now()
    })
  });
  const data = await response.json();
  return res.json({ success: true, paymentId: data.id || data.payment_id, raw: data });
}
