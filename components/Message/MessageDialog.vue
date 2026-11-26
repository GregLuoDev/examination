<template>
  <v-dialog
    v-model="show"
    max-width="100%"
    width="unset"
    persistent
    @keydown.esc="$emit('hideDialog')"
  >
    <ValidationObserver v-slot="{ valid, changed }" ref="validator">
      <v-form v-model="isValid">
        <v-card>
          <v-card-title>
            <span class="text-h6"> Send Message </span>
            <v-spacer />
            <v-btn icon color="error" @click="$emit('hideDialog')">
              <v-icon>mdi-close</v-icon>
            </v-btn>
          </v-card-title>
          <v-card-text>
            <!-- editedItem{{ editedItem }} valid {{ valid }} changed {{ changed }} -->
            <v-row>
              <v-col cols="12">
                <ValidationProvider v-slot="{ errors }" rules="required">
                  <PeopleAutocomplete
                    v-model="editedItem.toIds"
                    :people-list="Employees"
                    label="To"
                    :autofocus="true"
                  />
                  <span class="error--text v-messages">{{ errors[0] }}</span>
                </ValidationProvider>
              </v-col>

              <v-col cols="12">
                <ValidationProvider v-slot="{ errors }" rules="required">
                  <v-textarea
                    v-model="editedItem.text"
                    dense
                    rows="1"
                    label="Message"
                    auto-grow
                    :error-messages="errors"
                  />
                </ValidationProvider>
              </v-col>

              <v-col cols="12" class="text-center">
                <v-btn
                  color="secondary"
                  type="submit"
                  :disabled="!valid || !changed"
                  @click="sendMessage"
                >
                  <v-icon>mdi-check</v-icon>Send
                </v-btn>
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>
      </v-form>
    </ValidationObserver>
  </v-dialog>
</template>

<script>
import { filter, forEach } from "ramda";
import { mapState, mapMutations, mapActions } from "vuex";
import { ValidationProvider, ValidationObserver } from "vee-validate";
import moment from "moment";

export default {
  components: {
    ValidationProvider,
    ValidationObserver,
    PeopleAutocomplete: () => import("@/components/Shared/PeopleAutocomplete"),
  },

  props: {
    toId: { default: null, type: Number },
    projectId: { default: null, type: Number },
    projectNo: { default: "", type: String },
  },

  data: function () {
    return {
      show: true,
      isValid: true,
      editedItem: {
        text: "",
        toIds: [],
      },
    };
  },
  computed: {
    ...mapState({
      project: (state) => state.questions.project,
      user: (state) => state.questions.user,
      people: (state) => state.questions.people,
    }),

    Employees() {
      // const filterPeople = (person) => person.type == "User";
      // return filter(filterPeople)(this.people) || [];
      return this.people;
    },
  },
  mounted() {
    if (this.toId) {
      this.editedItem.toIds = [this.toId];
    }
    setTimeout(() => {
      this.$refs.validator?.validate();
      this.$refs.validator?.reset();
    }, 1000);
  },

  methods: {
    ...mapMutations({
      setErrorMessage: "questions/setErrorMessage",
    }),
    ...mapActions({
      insertMessage: "questions/insertMessage",
    }),

    sendMessage() {
      forEach((toId) => {
        this.insertMessage({
          text: this.editedItem.text,
          fromId: this.user.id,
          toId: toId,
        })
          .then(() => {})
          .catch((e) => {
            this.setErrorMessage(e.response ? e.response.data : e.message);
          });
      }, this.editedItem.toIds);
      this.$emit("hideDialog");
    },
  },
};
</script>
