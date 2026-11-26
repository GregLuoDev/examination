<template>
  <v-card>
    <!-- orders{{ orders }}
      editedItem{{ editedItem }}
          valid{{ valid }}, changed{{ changed }}-->
    <v-card-title>
      <span class="headline">Buy</span>

      <v-spacer />
      <v-btn icon color="error" @click="$emit('hideDialog')">
        <v-icon>mdi-close</v-icon>
      </v-btn>
    </v-card-title>

    <v-card-text>
      <v-row>
        <v-col cols="12">
          <div>
            Select Trial Test you want to buy
            <TTAutocomplete v-model="orders" :previous-orders="user.orders" />
          </div>
        </v-col>

        <v-col v-show="amount > 0" cols="12">
          <v-sheet elevation="4">
            <div id="sq-ccbox">
              <form id="nonce-form" novalidate>
                <div class="errorbox">
                  <ul v-for="error in errors" :key="error.message" class="pt-4">
                    <li class="error-msg">{{ error }}</li>
                  </ul>
                </div>
                <div id="card-tainer">
                  Your Card Number
                  <div id="sq-card-number" class="cardfields card-number"></div>
                  Expiration Date
                  <div
                    id="sq-expiration-date"
                    class="cardfields expiration-date"
                  ></div>
                  CVV
                  <div id="sq-cvv" class="cardfields cvv"></div>
                </div>
              </form>
            </div>
          </v-sheet>
        </v-col>

        <v-col cols="12" :sm="discountAmount > 0 ? 7 : 12">
          <v-text-field
            v-model.trim="refNo"
            dense
            outlined
            hide-details
            label="Your friend's Reference Number"
            :background-color="
              referredUserId ? 'green lighten-5' : 'red lighten-5'
            "
            rows="2"
            @change="onChangeRefNo"
          ></v-text-field>
          <div>
            Input your friend's "Reference Number" to get 10 credits discount
            for each quiz
          </div>
        </v-col>
        <v-col v-if="discountAmount > 0" cols="12" sm="5">
          You get discount:
          <span class="text-h5 green--text">${{ discountAmount }}</span>
          <div>
            Your friend will get
            <span class="text-h5 green--text">${{ discountAmount }}</span>
            credits
          </div>
        </v-col>

        <v-col cols="12" style="text-align: center">
          <div v-if="amount > 0">
            <v-btn
              rounded
              outlined
              color="primary"
              :disabled="orders.length === 0 || isPaying"
              @click="requestCardNonce($event)"
            >
              <v-icon>mdi-cash</v-icon>Buy and Pay ${{ amount }}
            </v-btn>

            <div v-if="amount > 0">
              Total Price ${{ totalPrice }} - Your Total Credits ${{
                credits
              }}
              - Your Discount ${{ discountAmount }} = Payment ${{ amount }}
            </div>
          </div>

          <div v-if="amount === 0">
            <v-btn
              rounded
              outlined
              color="primary"
              :disabled="orders.length === 0 || isPaying"
              @click="buyWithoutPayment($event)"
            >
              <v-icon>mdi-cash</v-icon>Buy without any payment
            </v-btn>
            <div>
              Total Price ${{ totalPrice }} &lt; ( Your Total Credits ${{
                credits
              }}
              + Your Discount ${{ discountAmount }} ), So you don't need to pay
            </div>
          </div>
        </v-col>

        <v-col cols="12">
          <hr />
          <div class="mt-6">Tip: <referenceMsg /></div>
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script>
//https://developer.squareup.com/docs/payment-form/payment-form-walkthrough
import { mapState, mapMutations, mapActions } from "vuex";
import axios from "axios";

export default {
  name: "PaymentForm",
  components: {
    TTAutocomplete: () => import("@/components/Shared/TTAutocomplete"),
    referenceMsg: () => import("@/components/Payment/referenceMsg"),
  },
  props: {
    id: Number,
  },
  data: function () {
    return {
      errors: [],
      paymentForm: null,
      orders: [],
      refNo: "",
      previousOrders: "",
      rules: {
        validRefNo: () => !!this.referredUserId,
      },

      isPaying: false,
      referredUserId: null,
    };
  },
  computed: {
    ...mapState({
      user: (state) => state.questions.user,
      setNo: (state) => state.questions.setNo,
    }),

    discountAmount() {
      let result = 0;
      if (this.referredUserId) {
        result = this.orders.length * 5;
      }
      return result;
    },
    totalPrice() {
      let result = 0;
      if (this.orders.length > 0) {
        result = this.orders.length * 32;
      }
      return result;
    },
    credits() {
      return this.user.credits || 0;
    },
    usedCredits() {
      if (this.credits > this.totalPrice - this.discountAmount) {
        return this.totalPrice - this.discountAmount;
      } else return this.credits;
    },

    amount() {
      return this.totalPrice - this.discountAmount - this.usedCredits;
    },
  },
  watch: {
    id() {
      this.init();
    },
    setNo(newVal) {
      if (!this.orders) {
        this.orders = [newVal];
      }
    },
  },
  mounted: function () {
    if (!this.orders) {
      this.orders = [this.setNo];
    }
    let locationId = "LKZFHRAK3HATM";
    let applicationId = "sq0idp-m5sikuWkVYv50gCnIiivTw";
    let that = this;
    this.paymentForm = new SqPaymentForm({
      autoBuild: false,
      applicationId: applicationId,
      locationId: locationId,
      inputClass: "sq-input",
      // Initialize the payment form elements

      // Customize the CSS for SqPaymentForm iframe elements
      inputStyles: [
        {
          fontSize: "1em",
        },
      ],

      // Initialize the credit card placeholders
      cardNumber: {
        elementId: "sq-card-number",
        placeholder: "Input your card number",
      },
      cvv: {
        elementId: "sq-cvv",
        placeholder: "3 digit number on your card",
      },
      expirationDate: {
        elementId: "sq-expiration-date",
        placeholder: "MM / YY",
      },

      postalCode: false,

      callbacks: {
        /*
         * Digital Wallet related functions
         */
        createPaymentRequest: function () {
          var paymentRequestJson;
          /* ADD CODE TO SET/CREATE paymentRequestJson */
          return paymentRequestJson;
        },
        validateShippingContact: function (contact) {
          var validationErrorObj;
          /* ADD CODE TO SET validationErrorObj IF ERRORS ARE FOUND */
          return validationErrorObj;
        },

        /*
         * callback function: cardNonceResponseReceived
         * Triggered when: SqPaymentForm completes a card nonce request
         */
        cardNonceResponseReceived: (errors, nonce, cardData) => {
          if (errors) {
            that.errors = [];
            errors.forEach(function (error) {
              that.errors.push(error.message);
            });
            this.isPaying = false;
            return;
          }
          //console.log("cardData", cardData);
          this.pay(nonce);
        },
        /*
         * callback function: paymentFormLoaded
         * Triggered when: SqPaymentForm is fully loaded
         */
        paymentFormLoaded: () => {
          this.paymentForm.focus("cardNumber");
          /* HANDLE AS DESIRED */
        },
      },
    });

    this.paymentForm.build();
    this.init();
  },
  methods: {
    ...mapMutations({
      setInfoMessage: "questions/setInfoMessage",
      setErrorMessage: "questions/setErrorMessage",
    }),
    ...mapActions({
      updatePerson: "questions/updatePerson",
      getUserById: "questions/getUserById",
      checkRefNo: "questions/checkRefNo",
      insertCreditHistory: "questions/insertCreditHistory",
      insertMessage: "questions/insertMessage",
    }),
    init() {
      let text = this.id;
      if (this.id < 9) text = "0" + text;
      this.orders = ["TT" + text];
      this.errors = [];
    },

    onChangeRefNo() {
      this.referredUserId = null;
      if (!this.refNo) return;

      let postBody = {};
      postBody.refNo = this.refNo;
      postBody.userId = this.user.id;
      this.checkRefNo(postBody)
        .then((res) => {
          if (res && res.length > 0) {
            this.referredUserId = res[0].id;
          }
        })
        .catch((e) => {
          this.setErrorMessage(e.response ? e.response.data : e.message);
        });
    },

    updateOrderForUser() {
      let postBody = {};
      let newOrders = this.orders.join(";").replace('"', "");
      postBody.orders = newOrders;
      postBody.id = this.user.id;
      postBody.usedCredits = this.usedCredits;
      this.updatePerson(postBody)
        .then(() => {
          this.$emit("hideDialog");

          this.getUserById({ id: this.user.id });
          //this.setInfoMessage("Your order complete successfully!");
        })
        .catch((e) => {
          this.setErrorMessage(e.response ? e.response.data : e.message);
        });

      postBody = {};
      postBody.userId = this.user.id;
      postBody.description = "Order: " + newOrders;
      if (this.usedCredits) {
        postBody.deductedCredits = this.usedCredits;
      }
      if (this.referredUserId && this.discountAmount) {
        postBody.addedCreditsToUserId = this.referredUserId;
      }
      this.insertCreditHistory(postBody).catch((e) => {
        this.setErrorMessage(e.response ? e.response.data : e.message);
      });

      if (this.referredUserId && this.discountAmount) {
        postBody = {};
        postBody.id = this.referredUserId;
        postBody.appendedCredits = this.discountAmount;
        this.updatePerson(postBody).catch((e) => {
          this.setErrorMessage(e.response ? e.response.data : e.message);
        });

        postBody = {};
        postBody.userId = this.referredUserId;
        postBody.addedCredits = this.discountAmount;
        postBody.addedCreditsFromUserId = this.user.id;
        this.insertCreditHistory(postBody).catch((e) => {
          this.setErrorMessage(e.response ? e.response.data : e.message);
        });

        this.insertMessage({
          text: "Good news: get credits (dollars) $" + this.discountAmount,
          fromId: 1,
          toId: this.referredUserId,
        })
          .then(() => {})
          .catch((e) => {
            this.setErrorMessage(e.response ? e.response.data : e.message);
          });
      }
    },

    pay(nonce) {
      //console.log("orders", this.orders);
      //this.updateOrderForUser();

      let idempotency_key = this.uuidv4();
      axios
        .post("/api/process-payment", {
          nonce: nonce,
          amount: this.amount * 100,
          idempotency_key: idempotency_key,
        })
        .then((data) => {
          console.log(data); //UPDATE HERE
          if (data.status === 200) {
            this.setInfoMessage("Payment complete successfully!");
            this.updateOrderForUser();
          }
        })
        .catch((err) => {
          if (err) {
            console.error(err);
          }

          this.setErrorMessage("Payment failed to complete!");
        })
        .finally(() => {
          this.isPaying = false;
        });
    },

    uuidv4() {
      return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(
        /[xy]/g,
        function (c) {
          var r = (Math.random() * 16) | 0,
            v = c == "x" ? r : (r & 0x3) | 0x8;
          return v.toString(16);
        }
      );
    },
    buyWithoutPayment() {
      this.updateOrderForUser();
    },
    requestCardNonce(event) {
      // Don't submit the form until SqPaymentForm returns with a nonce
      event.preventDefault();
      this.isPaying = true;
      // Request a nonce from the SqPaymentForm object
      this.paymentForm.requestCardNonce();
    },
  },
};
</script>

<!-- Add "scoped" attribute to limit CSS to this component only -->
<style>
.sq-input {
  border: 1px solid rgb(223, 223, 223) !important;
  outline-offset: -2px;
  margin-bottom: 5px;
  display: inline-block;
  color: #32325d;
  line-height: 24px;
  font-family: "Helvetica Neue", Helvetica, sans-serif;
  font-size: 16px;
  height: 33px;
  padding: 5px;
  -webkit-font-smoothing: antialiased;
}

.sq-input ::placeholder {
  color: #aab7c4;
  opacity: 0.5;
}

/* Define how SqPaymentForm iframes should look when they have focus */

/* Define how SqPaymentForm iframes should look when they contain invalid values */

.sq-input--error {
  outline: 3px auto rgb(255, 97, 97);
}

.errorbox {
  line-height: 14px;
  text-align: left;
}

.error-msg {
  font-size: 14px;
  color: rgb(164, 0, 30);

  display: inline-block;

  margin-top: -10px;
  font-weight: 400;
}

/* Customize the "Pay with Credit Card" button */

.button-credit-card {
  min-width: 200px;
  min-height: 20px;
  padding: 0;
  margin: 5px;
  line-height: 20px;
  box-shadow: 2px 2px 1px rgb(200, 200, 200);
  background: rgb(255, 255, 255);
  border-radius: 5px;
  border: 1px solid rgb(200, 200, 200);
  font-weight: bold;
  cursor: pointer;
}

.card-number {
  width: 100%;
}

.modal .payButton {
  margin-left: 0px;
  position: absolute;
  bottom: 0px;
  width: 400px;
}

/* Customize the "{{Wallet}} not enabled" message */

#sq-walletbox {
  text-align: center;
  vertical-align: top;
  font-weight: bold;
}

#sq-ccbox {
  margin: 5px;
  padding: 0px 10px;
  text-align: center;
  vertical-align: top;
  font-weight: bold;
}

.expiration-date,
.cvv,
.postal-code {
  width: 100%;
  display: inline-block;
}

#card-tainer {
  text-align: left;
  margin-top: 8px;
  background-color: white;
  height: 80px;
  padding: 10px 12px;
  border-radius: 4px;
  border-top-left-radius: 4px;
  border-top-right-radius: 4px;
  border-bottom-right-radius: 4px;
  border-bottom-left-radius: 4px;
  border: 1px solid transparent;
  -webkit-transition: box-shadow 150ms ease;
  transition: box-shadow 150ms ease;
  box-sizing: border-box;
  display: inline-table;
}
</style>

<style lang="stylus" scoped>
.invalid-refno
  border-color: #00000061;
  //border-bottom: 3px inset red;

.valid-refno
  border-bottom: 3px inset green;
</style>
