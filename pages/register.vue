<template>
  <div class="login-register-container">
    <h3 class="text-h2 mb-3">Register</h3>
    <ValidationObserver v-slot="{ valid, changed }" ref="validator">
      <!-- valid{{valid}},changed{{changed}} -->
      <v-form @submit.prevent="submit">
        <v-row dense>
          <v-col cols="12" sm="12">
            <ValidationProvider v-slot="{ errors }" rules="required">
              <v-text-field
                v-model="editedItem.email"
                label="Email"
                :error-messages="errors"
              ></v-text-field>
            </ValidationProvider>
          </v-col>

          <v-col cols="12" sm="12">
            <ValidationProvider
              v-slot="{ errors }"
              rules="required|checkPassword:@password,@confirmPassword"
              vid="password"
            >
              <v-text-field
                v-model="editedItem.password"
                label="Password"
                type="password"
                :error-messages="errors"
              ></v-text-field>
            </ValidationProvider>
          </v-col>
          <v-col cols="12" sm="12">
            <ValidationProvider
              v-slot="{ errors }"
              rules="required|checkPassword:@password,@confirmPassword"
              vid="confirmPassword"
            >
              <v-text-field
                v-model="editedItem.confirmPassword"
                label="Confirm Password"
                type="password"
                :error-messages="errors"
              ></v-text-field>
            </ValidationProvider>
          </v-col>

          <v-col cols="12" sm="12">
            <ValidationProvider v-slot="{ errors }" rules="required">
              <v-text-field
                v-model="editedItem.givenname"
                label="Full Name"
                :error-messages="errors"
              ></v-text-field>
            </ValidationProvider>
          </v-col>

          <v-col v-if="refNo" cols="12" sm="12">
            <referenceMsg :ref-no="refNo" />
          </v-col>

          <v-col cols="12" sm="12" class="text-center">
            <v-btn
              color="secondary"
              type="submit"
              :disabled="!valid || !changed"
              >Register</v-btn
            >
          </v-col>
        </v-row>
      </v-form>
    </ValidationObserver>
  </div>
</template>

<script>
import { PEOPLE_TYPES } from "@/components/Shared/ConstantItems.js";
import { mapMutations, mapActions } from "vuex";
import { clone, values } from "ramda";
import {
  ValidationProvider,
  ValidationObserver,
  extend,
} from "vee-validate/dist/vee-validate.full.esm";
import { required } from "vee-validate/dist/rules";
extend("required", {
  ...required,
  message: "This field is required",
});
extend("checkPassword", {
  params: ["password", "confirmPassword"],
  validate(value, { password, confirmPassword }) {
    return confirmPassword ? password === confirmPassword : true;
  },
  message: "Password and confirm password do not match",
});

export default {
  components: {
    ValidationProvider,
    ValidationObserver,
    referenceMsg: () => import("@/components/Payment/referenceMsg"),
  },

  data: function () {
    return {
      setPwd: false,
      editedItem: {
        type: "User",
        givenname: "",
        password: "",
        confirmPassword: "",
      },

      showDialog: false,
      PeopleTypes: values(PEOPLE_TYPES),
    };
  },
  head() {
    return {
      title: "Register",
    };
  },

  computed: {
    refNo() {
      if (!this.editedItem.email || !this.editedItem.givenname) return "";
      let name = this.editedItem.givenname ? this.editedItem.givenname : "";
      if (name && this.editedItem.surname) name += ".";
      name += this.editedItem.surname ? this.editedItem.surname : "";
      let refNo = "";
      refNo = name + "-" + this.editedItem.email + "-" + this.uuidv4();

      return refNo;
    },
  },

  methods: {
    ...mapMutations({
      setErrorMessage: "questions/setErrorMessage",
    }),
    ...mapActions({
      setPassword: "questions/setPassword",
      getUser: "questions/getUser",
      insertPerson: "questions/insertPerson",
    }),

    uuidv4() {
      return "xxxx".replace(/[xy]/g, function (c) {
        var r = (Math.random() * 16) | 0,
          v = c == "x" ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
    },

    submit() {
      this.editedItem.refNo = this.refNo;
      let postBody = clone(this.editedItem);

      this.insertPerson(postBody)
        .then(() => {
          this.getUser(postBody).then(() => {
            this.$router.push("/test");
          });
        })
        .catch(() => {
          this.setErrorMessage("Cannot register with this email.");
        });
    },
  },

  mounted() {
    //this.$refs.validator.validate();
  },
};
</script>

<style>
.login-register-container {
  max-width: 500px;
  width: 90%;
  padding: 12px;
  margin-right: auto;
  margin-left: auto;
}
</style>
