const express = require('express');
const midtransClient = require('midtrans-client');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

let snap = new midtransClient.Snap({
  isProduction: false,
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY
});

app.post('/create-transaction', async (req, res) => {
  const { name, email, service, amount } = req.body;

  if (!name || !email || !service || !amount) {
    return res.status(400).json({ message: "Data tidak lengkap" });
  }

  if (amount < 10000) {
    return res.status(400).json({ message: "Minimal pembayaran Rp10.000" });
  }

  let orderId = "JASA-" + Date.now();

  let parameter = {
    transaction_details: {
      order_id: orderId,
      gross_amount: parseInt(amount)
    },
    customer_details: {
      first_name: name,
      email: email
    },
    item_details: [{
      id: orderId,
      price: parseInt(amount),
      quantity: 1,
      name: service
    }]
  };

  try {
    const transaction = await snap.createTransaction(parameter);
    res.json({ token: transaction.token });
  } catch (error) {
    res.status(500).json({ message: "Gagal membuat transaksi", error });
  }
});

app.get('/', (req, res) => {
  res.send("Backend Midtrans Aktif");
});

app.listen(process.env.PORT || 3000, () => {
  console.log("Server berjalan...");
});
