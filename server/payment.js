module.exports = function (app, conn, jwt, squareConnect) {
  let checkAuthorization = require("./accessDatabase/checkAuthorization.js");

  app.post("/api/process-payment", async (req, res) => {
    if (!(await checkAuthorization(req, conn, jwt))) {
      res.status(401).send("Unauthorized");
      return;
    }

    const request_params = req.body;

    // Charge the customer's card
    const payments_api = new squareConnect.PaymentsApi();
    const request_body = {
      source_id: request_params.nonce,
      //location_id: request_params.location_id,
      amount_money: {
        amount: request_params.amount, // 100 = $1 charge
        currency: "AUD",
      },
      idempotency_key: request_params.idempotency_key,
    };

    try {
      const response = await payments_api.createPayment(request_body);
      console.log("Payment Successful:", request_params.amount);
      res.status(200).json({
        title: "Payment Successful",
        result: response,
      });
    } catch (error) {
      console.log("Payment Failure:", request_params.amount);
      res.status(500).json({
        title: "Payment Failure",
        result: error.response.text,
      });
    }
  });
};
