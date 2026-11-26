<template>
  <div class="login-register-container">
    <h3 class="text-h2 mb-3">Login</h3>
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
              :rules="{
                required: setPwd ? false : true,
              }"
              vid="password"
            >
              <v-text-field
                v-model="editedItem.password"
                :label="setPwd ? 'Current Password' : 'Password'"
                type="password"
                :error-messages="errors"
              ></v-text-field>
            </ValidationProvider>
          </v-col>

          <v-col cols="12" sm="12">
            <v-checkbox
              v-model="setPwd"
              dense
              hide-details
              label="Set New Password"
            ></v-checkbox>
          </v-col>

          <v-col v-if="setPwd" cols="12" sm="12">
            <ValidationProvider
              v-slot="{ errors }"
              rules="required|checkPassword:@password,@confirmPassword"
              vid="password"
            >
              <v-text-field
                v-model="editedItem.newPassword"
                label="New Password"
                type="password"
                :error-messages="errors"
              ></v-text-field>
            </ValidationProvider>
          </v-col>
          <v-col v-if="setPwd" cols="12" sm="12">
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
          <v-col cols="12" sm="12" class="text-center">
            <v-btn
              v-if="setPwd"
              color="secondary"
              type="submit"
              :disabled="!valid || !changed"
              >Set Password</v-btn
            >
            <v-btn
              v-else
              color="secondary"
              type="submit"
              :disabled="!valid || !changed"
              >Login</v-btn
            >
          </v-col>
        </v-row>
      </v-form>
    </ValidationObserver>
  </div>
</template>

<script>
import { PEOPLE_TYPES } from "@/components/Shared/ConstantItems.js";
import { mapMutations, mapActions, mapGetters } from "vuex";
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
  },

  data: function () {
    return {
      setPwd: false,
      editedItem: {
        type: "User",
        givenname: "",
        surname: "",
        company: "",
        password: "",
        newPassword: "",
        confirmPassword: "",
      },

      showDialog: false,
      PeopleTypes: values(PEOPLE_TYPES),
    };
  },

  head() {
    return {
      title: "Login",
    };
  },

  computed: {
    ...mapGetters({
      userPermission: "questions/userPermission",
    }),
  },

  mounted() {},

  methods: {
    ...mapMutations({
      setErrorMessage: "questions/setErrorMessage",
    }),
    ...mapActions({
      setPassword: "questions/setPassword",
      getUser: "questions/getUser",
      insertPerson: "questions/insertPerson",
      getPeople: "questions/getPeople",
    }),

    submit() {
      if (this.setPwd) this.setNewPassword();
      else this.login();
    },
    createNewItem() {
      this.editedItem = Object.assign({}, {});
      this.editedIndex = -2;
      this.showDialog = true;
    },

    setNewPassword() {
      let postBody = clone(this.editedItem);
      this.setPassword(postBody)
        .then(() => {
          this.$router.push("/test");
        })
        .catch((e) => {
          this.setErrorMessage(e.response ? e.response.data : e.message);
        });
    },

    login() {
      let postBody = clone(this.editedItem);
      this.getUser(postBody)
        .then(() => {
          this.$router.push("/test");
          if (this.userPermission.canEditAll) this.getPeople();
        })
        .catch((e) => {
          this.setErrorMessage(e.response ? e.response.data : e.message);
        });
    },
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
