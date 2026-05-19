const Razorpay = require("razorpay");
const crypto = require("crypto");
const pool = require("../config/db");

// Initialize Razorpay
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

exports.createOrder = async (req, res) => {
  try {
    const { amount } = req.body; // Amount in INR (e.g., 99)
    const userId = req.user.id;

    if (!amount) {
      return res.status(400).json({ error: "Amount is required" });
    }

    const options = {
      amount: amount * 100, // Razorpay works in paise
      currency: "INR",
      receipt: `receipt_order_${new Date().getTime()}`,
    };

    const order = await razorpay.orders.create(options);

    if (!order) {
      return res.status(500).json({ error: "Failed to create Razorpay order" });
    }

    // Save initial transaction state
    const insertQuery = `
      INSERT INTO transactions (user_id, razorpay_order_id, amount, currency, status)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const values = [userId, order.id, amount, "INR", "created"];

    await pool.query(insertQuery, values);

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Error in createOrder:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;
    const userId = req.user.id;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: "Missing required parameters" });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;

    // Verify signature
    const shasum = crypto.createHmac("sha256", secret);
    shasum.update(`${razorpay_order_id}|${razorpay_payment_id}`);
    const expectedSignature = shasum.digest("hex");

    const isSignatureValid = expectedSignature === razorpay_signature;

    if (isSignatureValid) {
      // Update transaction status to successful
      const updateQuery = `
        UPDATE transactions
        SET razorpay_payment_id = $1, razorpay_signature = $2, status = $3
        WHERE razorpay_order_id = $4 AND user_id = $5
        RETURNING *
      `;
      const values = [
        razorpay_payment_id,
        razorpay_signature,
        "successful",
        razorpay_order_id,
        userId,
      ];

      const result = await pool.query(updateQuery, values);

      if (result.rowCount === 0) {
        return res
          .status(404)
          .json({ error: "Transaction not found or unauthorized" });
      }

      // Update user to premium
      await pool.query("UPDATE users SET is_premium = true WHERE id = $1", [
        userId,
      ]);

      res
        .status(200)
        .json({ success: true, message: "Payment verified successfully" });
    } else {
      // Update transaction status to failed
      const updateQuery = `
        UPDATE transactions
        SET status = $1
        WHERE razorpay_order_id = $2 AND user_id = $3
      `;
      await pool.query(updateQuery, ["failed", razorpay_order_id, userId]);

      res
        .status(400)
        .json({ success: false, error: "Invalid payment signature" });
    }
  } catch (error) {
    console.error("Error in verifyPayment:", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

exports.processDemoPayment = async (req, res) => {
  try {
    const { plan_name, amount, payment_mode } = req.body;
    const userId = req.user.id;

    console.log("ðŸŽ¯ Demo Payment Request:", {
      userId,
      plan_name,
      amount,
      payment_mode,
      timestamp: new Date().toISOString(),
    });

    if (!plan_name || !amount || !payment_mode) {
      return res.status(400).json({ error: "Missing required parameters" });
    }

    if (!userId) {
      return res.status(401).json({ error: "User not authenticated" });
    }

    // Check if user already has an active subscription for this exact plan
    const checkActivePlanQuery = `
      SELECT id, plan_name, expiry_date 
      FROM payment_info 
      WHERE user_id = $1 
        AND plan_name = $2 
        AND is_payment = true 
        AND expiry_date > CURRENT_TIMESTAMP
    `;
    const checkResult = await pool.query(checkActivePlanQuery, [
      userId,
      plan_name,
    ]);

    if (checkResult.rowCount > 0) {
      console.log("âš ï¸ Active plan already exists:", checkResult.rows[0]);
      return res.status(400).json({
        error: "You already have an active subscription for this exact plan.",
      });
    }

    // Calculate expiry date based on plan name
    const now = new Date();
    let expiryDate;

    switch (plan_name) {
      case "1 Month":
        expiryDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        break;
      case "7 Months":
        expiryDate = new Date(now.getTime() + 210 * 24 * 60 * 60 * 1000);
        break;
      case "1 Year":
        expiryDate = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        // Default to 30 days for unknown plans
        expiryDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
        console.log("âš ï¸ Unknown plan name, defaulting to 30 days");
    }

    console.log("ðŸ“… Calculated expiry date:", expiryDate.toISOString());

    // Insert into payment_info table with expiry_date
    const insertQuery = `
      INSERT INTO payment_info (user_id, is_payment, payment_mode, plan_name, amount, expiry_date)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *
    `;
    const values = [userId, true, payment_mode, plan_name, amount, expiryDate];

    console.log("ðŸ’¾ Inserting payment with values:", values);
    const insertResult = await pool.query(insertQuery, values);
    console.log("âœ… Payment inserted successfully:", insertResult.rows[0]);

    // Update user to premium
    const updateResult = await pool.query(
      "UPDATE users SET is_premium = true WHERE id = $1 RETURNING id, is_premium",
      [userId],
    );
    console.log("âœ… User updated to premium:", updateResult.rows[0]);

    res.status(200).json({
      success: true,
      message: "Demo payment processed successfully",
      payment: insertResult.rows[0],
    });
  } catch (error) {
    console.error("âŒ Error in processDemoPayment:", error);
    res
      .status(500)
      .json({ error: "Internal server error", details: error.message });
  }
};


exports.cancelPlan = async (req, res) => {
  try {
    const userId = req.user.id;

    await pool.query(
      `UPDATE payment_info
       SET expiry_date = CURRENT_TIMESTAMP
       WHERE user_id = $1 AND expiry_date > CURRENT_TIMESTAMP`,
      [userId]
    );

    await pool.query('UPDATE users SET is_premium = false WHERE id = $1', [userId]);

    res.status(200).json({ message: 'Subscription cancelled successfully.' });
  } catch (error) {
    console.error('Error in cancelPlan:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
exports.getUserTransactions = async (req, res) => {
  try {
    const userId = req.user.id;

    console.log("ðŸ“‹ Fetching transactions for user:", userId);

    const query = `
      SELECT id, plan_name, amount, payment_mode, is_payment, created_date, expiry_date
      FROM payment_info
      WHERE user_id = $1
      ORDER BY created_date DESC
    `;
    const result = await pool.query(query, [userId]);

    console.log("âœ… Transactions found:", result.rows.length);
    console.log("ðŸ“Š Transaction data:", result.rows);

    res.status(200).json({
      success: true,
      transactions: result.rows,
      count: result.rows.length,
    });
  } catch (error) {
    console.error("âŒ Error fetching transactions:", error);
    res
      .status(500)
      .json({ error: "Internal server error", details: error.message });
  }
};
