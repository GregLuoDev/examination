<template>
  <v-theme-provider :dark="dark">
    <div class="text-center">
      <base-info-card
        :title="title"
        :subtitle="subtitle"
        space="4"
        color="primary"
      />
      <v-overlay v-if="loading" :value="loading">
        <v-progress-circular indeterminate size="70" width="7" color="purple" />
      </v-overlay>

      <v-form v-model="isValid" class="mt-4">
        <v-row>
          <v-col v-if="!user" cols="12" sm="6">
            <v-text-field
              v-model="name"
              dense
              clearable
              :rules="[rules.subjectCounter]"
              label="Your Name"
            ></v-text-field>
          </v-col>
          <v-col v-if="!user" cols="12" sm="6">
            <v-text-field
              v-model="phone"
              dense
              clearable
              label="Phone Number"
            ></v-text-field>
          </v-col>
          <v-col v-if="!user" cols="12" sm="12">
            <v-text-field
              v-model="emailFrom"
              dense
              clearable
              type="email"
              label="Your Email *"
              :rules="[rules.required, rules.email]"
            ></v-text-field>
          </v-col>
          <v-col cols="12" sm="12">
            <v-textarea
              v-model="content"
              dense
              outlined
              rows="4"
              label="Your Need & Description"
              :rules="[rules.contentCounter]"
              auto-grow
              counter
            ></v-textarea>
          </v-col>
        </v-row>
      </v-form>

      <base-btn block outlined :disabled="!isValid" @click="sendingEmail">
        Send Online Enquiry
      </base-btn>
    </div>
  </v-theme-provider>
</template>

<script>
import { mapMutations, mapActions } from "vuex";
import {
  ref,
  watch,
  toRefs,
  reactive,
  computed,
  onMounted,
} from "@vue/composition-api";
import { isEmpty } from "ramda";
import { createNamespacedHelpers } from "vuex-composition-helpers";
const { useMutations, useActions } = createNamespacedHelpers("questions"); // specific module name

export default {
  name: "BaseContactForm",

  // Injected from the Vuetify Themeable mixin
  inject: ["theme"],

  props: {
    dark: Boolean,
    subtitle: String,
    title: {
      type: String,
      default: "SEND US YOUR MESSAGE",
    },
  },
  setup(props, { root, emit }) {
    const data = reactive({
      ...useMutations(["setErrorMessage", "setInfoMessage"]),
      ...useActions(["insertMessage", "updateMessage_isRead"]),

      user: computed(() => root.$store.state.questions.user),
      messages: computed(() => root.$store.state.questions.messages),

      loading: false,
      isValid: true,
      emailFrom: null,
      name: null,
      phone: null,
      content: "",
      rules: {
        required: (value) => !!value || "This is required.",
        subjectCounter: (value) =>
          !value || (value && value.length <= 100) || "Max 100 characters",
        contentCounter: (value) =>
          !value || (value && value.length <= 450) || "Max 450 characters",
        email: (value) => {
          const pattern = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
          return pattern.test(value) || "Invalid e-mail.";
        },
      },
    });

    onMounted(() => {});

    function updateMessage(id) {
      this.updateMessage_isRead({
        id: id,
      })
        .then(() => {})
        .catch((e) => {
          this.setErrorMessage(e.response ? e.response.data : e.message);
        });
    }

    function sendingEmail() {
      data.loading = true;
      let msg = data.content;
      if (!data.user) {
        msg = `Name: ${data.name}. ${
          data.phone ? "Phone: " + data.phone + ". " : ""
        }Email: ${data.emailFrom}. Content: ${data.content}`;
      }
      data
        .insertMessage({
          text: msg,
          fromId: data.user ? data.user.id : null,
          toId: 1,
        })
        .then(() => {
          data.conten = "";
          data.setInfoMessage(
            "Message sent successfully. We will contact you shortly."
          );
        })
        .catch(() => {
          data.setErrorMessage("Sorry, cannot send your message");
        })
        .finally(() => {
          data.loading = false;
        });

      /* SmtpJS.com - v3.0.0 */

      /*
      var Email = {
        send: function (a) {
          return new Promise(function (n, e) {
            (a.nocache = Math.floor(1e6 * Math.random() + 1)),
              (a.Action = "Send");
            var t = JSON.stringify(a);
            Email.ajaxPost("https://smtpjs.com/v3/smtpjs.aspx?", t, function (
              e
            ) {
              n(e);
            });
          });
        },
        ajaxPost: function (e, n, t) {
          var a = Email.createCORSRequest("POST", e);
          a.setRequestHeader(
            "Content-type",
            "application/x-www-form-urlencoded"
          ),
            (a.onload = function () {
              var e = a.responseText;
              null != t && t(e);
            }),
            a.send(n);
        },
        ajax: function (e, n) {
          var t = Email.createCORSRequest("GET", e);
          (t.onload = function () {
            var e = t.responseText;
            null != n && n(e);
          }),
            t.send();
        },
        createCORSRequest: function (e, n) {
          var t = new XMLHttpRequest();
          return (
            "withCredentials" in t
              ? t.open(e, n, !0)
              : "undefined" != typeof XDomainRequest
              ? (t = new XDomainRequest()).open(e, n)
              : (t = null),
            t
          );
        },
      };
      Email.send({
        Host: "smtp.qq.com",
        Username: "550285995",
        Password: "akoervokshzcbdad",
        To: "greg.luo@outlook.com",
        From: "550285995@qq.com",
        Subject: this.subject,
        Body: msg,
      })
        .then(() => {
          this.setInfoMessage(
            "Email sent successfully. We will contact you shortly."
          );
        })
        .catch((e) => {
          this.setErrorMessage(e.response ? e.response.data : e.message);
        })
        .finally(() => {
          this.loading = false;
        }); */
    }

    return {
      ...toRefs(data),
      sendingEmail,
      updateMessage,
    };
  },
};
</script>

<style lang="stylus" scoped>
.theme--dark.v-sheet {
    background-color: transparent;
    border-color: transparent;
}
</style>
