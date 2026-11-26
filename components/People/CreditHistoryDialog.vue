<template>
  <v-dialog
    v-model="show"
    max-width="800px"
    width="unset"
    persistent
    @keydown.esc="$emit('hideDialog')"
  >
    <ValidationObserver v-slot="{ valid, changed }" ref="validator">
      <v-form v-model="isValid">
        <v-card>
          <v-card-title>
            <span class="text-h6"> New Credit History </span>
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
                    v-model="toId"
                    :people-list="People"
                    label="To"
                    :multiple="false"
                    :autofocus="true"
                  />
                  <span class="error--text v-messages">{{ errors[0] }}</span>
                </ValidationProvider>
              </v-col>

              <v-col cols="12">
                <ValidationProvider v-slot="{ errors }" rules="required">
                  <v-textarea
                    v-model="description"
                    dense
                    rows="1"
                    label="Description"
                    auto-grow
                    :error-messages="errors"
                  />
                </ValidationProvider>
              </v-col>
              <v-col cols="12">
                <ValidationProvider>
                  <v-text-field
                    v-model.number="adjustedCredits"
                    dense
                    type="number"
                    label="Adjusted Credits"
                  ></v-text-field>
                </ValidationProvider>
              </v-col>

              <v-col cols="12" class="text-center">
                <v-btn
                  color="secondary"
                  type="submit"
                  :disabled="!valid || !changed"
                  @click="saveCreditHistory"
                >
                  <v-icon>mdi-check</v-icon>Save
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
import { mapState, mapMutations, mapActions } from "vuex";
import { ValidationProvider, ValidationObserver } from "vee-validate";
import axios from "axios";

export default {
  components: {
    ValidationProvider,
    ValidationObserver,
    PeopleAutocomplete: () => import("@/components/Shared/PeopleAutocomplete"),
  },

  props: {},

  data: function () {
    return {
      show: true,
      isValid: true,

      toId: null,
      adjustedCredits: null,
      description:
        "TopLearning have transfered XXX dollars to your bank acount",
    };
  },
  computed: {
    ...mapState({
      project: (state) => state.questions.project,
      user: (state) => state.questions.user,
      people: (state) => state.questions.people,
    }),

    People() {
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
      insertCreditHistory: "questions/insertCreditHistory",
      updatePerson: "questions/updatePerson",
    }),

    saveCreditHistory() {
      this.$emit("hideDialog", {
        toId: this.toId,
        description: this.description,
        adjustedCredits: this.adjustedCredits,
      });
      /*try {
        let postBody = {};
        if (this.adjustedCredits && this.adjustedCredits != 0) {
          postBody = {};
          postBody.id = this.toId;
          postBody.appendedCredits = this.adjustedCredits;
          this.updatePerson(postBody)
            .then(() => {
              console.log("gggggggg");
            })
            .catch((e) => {
              this.setErrorMessage(e.response ? e.response.data : e.message);
            });
        }

        postBody = {};
        postBody.userId = this.user.id;
        postBody.description = this.description;
        postBody.addedCreditsToUserId = this.toId;
        this.insertCreditHistory(postBody)
          .then(() => {
            this.$emit("hideDialog");
          })
          .catch((e) => {
            this.setErrorMessage(e.response ? e.response.data : e.message);
          });
      } catch (e) {
        console.log(e);
      }*/
    },
  },
};
</script>
