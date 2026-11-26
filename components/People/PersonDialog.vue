<template>
  <div v-if="userPermission.canEditAll || isHimself">
    <v-dialog
      v-model="show"
      width="unset"
      max-width="1100px"
      persistent
      @keydown.esc="$emit('hideDialog')"
    >
      <ValidationObserver v-slot="{ valid, changed }" ref="validator">
        <v-form>
          <v-card class="mytable1">
            <!-- userPermission{{ userPermission }} 
            editedItem{{ editedItem }} valid:{{ valid }} changed:{{ changed }}-->
            <v-card-title>
              <span class="headline">{{ formTitle }}</span>
              <v-btn
                icon
                color="secondary"
                class="mx-9"
                :disabled="!valid || !changed"
                @click="save"
              >
                <v-icon>mdi-content-save</v-icon>
              </v-btn>
              <v-spacer />

              <v-btn icon color="error" @click="$emit('hideDialog')">
                <v-icon>mdi-close</v-icon>
              </v-btn>
            </v-card-title>

            <v-card-text>
              <v-row dense>
                <v-col cols="12" sm="4">
                  <ValidationProvider v-slot="{ errors }" rules="email">
                    <v-text-field
                      v-model="editedItem.email"
                      dense
                      outlined
                      label="Email"
                      disabled
                      :error-messages="errors"
                    ></v-text-field>
                  </ValidationProvider>
                </v-col>
                <v-col cols="12" sm="4">
                  <ValidationProvider
                    v-slot="{ errors }"
                    :rules="{
                      required: true,
                    }"
                  >
                    <v-text-field
                      v-model="editedItem.givenname"
                      dense
                      outlined
                      label="Full Name"
                      :error-messages="errors"
                    ></v-text-field>
                  </ValidationProvider>
                </v-col>

                <v-col cols="12" sm="4">
                  <ValidationProvider>
                    <v-text-field
                      v-model="editedItem.mobile"
                      dense
                      outlined
                      label="Mobile"
                    ></v-text-field>
                  </ValidationProvider>
                </v-col>
                <v-col v-if="!userPermission.canEditAll" cols="12" sm="4">
                  Your Credits:
                  <span>
                    <v-chip class="ma-2 text-h5" color="secondary">
                      {{ editedItem.credits || 0 }}
                    </v-chip>
                  </span>
                  <div>(1 Credit = $1)</div>
                </v-col>
                <v-col v-if="!userPermission.canEditAll" cols="12" sm="8">
                  Your Orders:
                  <span v-if="!editedItem.orders">No any order</span>
                  <span v-if="editedItem.orders">
                    <b>
                      {{ editedItem.orders }}
                    </b>
                  </span>
                </v-col>
                <v-col cols="12" sm="12">
                  <referenceMsg :ref-no="editedItem.refNo" />
                </v-col>

                <v-col v-if="userPermission.canEditAll" cols="12" sm="12">
                  <ValidationProvider>
                    <v-textarea
                      v-model="editedItem.note"
                      dense
                      outlined
                      rows="1"
                      label="Note"
                      auto-grow
                    ></v-textarea>
                  </ValidationProvider>
                </v-col>
              </v-row>

              <ValidationProvider v-if="userPermission.canEditAll">
                <div v-if="editedItem.id != user.id">
                  Orders
                  <div class="py-4">
                    <TTAutocomplete v-model="editedItem.orders" />
                  </div>
                </div>

                <div class="pt-4">
                  Permission
                  <PermissionForm v-model="editedItem.permission" />
                </div>
              </ValidationProvider>

              <hr class="mt-4" />
              <CreditHistoryTable />
              <hr class="mt-4" />
              <MessageTable
                @hideDialog="showMessageTable = false"
              ></MessageTable>
            </v-card-text>
          </v-card>
        </v-form>
      </ValidationObserver>
    </v-dialog>
  </div>
</template>

<script>
import { filter, propEq, clone, values, map } from "ramda";
import ConstantItems from "../Shared/ConstantItems.js";
import { PEOPLE_TYPES } from "@/components/Shared/ConstantItems.js";
import { mapState, mapGetters, mapMutations, mapActions } from "vuex";
import { ValidationProvider, ValidationObserver } from "vee-validate";

export default {
  components: {
    ValidationProvider,
    ValidationObserver,
    TTAutocomplete: () => import("@/components/Shared/TTAutocomplete"),
    PermissionForm: () => import("@/components/People/PermissionForm"),
    referenceMsg: () => import("@/components/Payment/referenceMsg"),
    CreditHistoryTable: () => import("@/components/People/CreditHistoryTable"),
    MessageTable: () => import("@/components/Message/MessageTable"),
  },
  props: {
    item: { default: () => {}, type: Object },
    editedIndex: { default: null, type: Number },
  },

  data: () => ({
    isClient: false,
    show: true,

    PeopleTypes: values(PEOPLE_TYPES),
    Languages: ConstantItems.Languages,

    editedItem: null,
    StatusList: [],
    nothing: 0,
  }),

  computed: {
    ...mapState({
      people: (state) => state.questions.people,
      categoriesOfPeople: (state) => state.questions.categoriesOfPeople,
      suburbs: (state) => state.questions.suburbs,
      user: (state) => state.questions.user,
    }),
    ...mapGetters({
      userPermission: "questions/userPermission",
      CommonRoom: "questions/CommonRoom",
    }),

    isHimself() {
      return this.item?.id === this.user?.id;
    },

    filteredPeople() {
      if (this.filterType)
        return filter(propEq("type", this.filterType))(this.people);
      else return this.people;
    },

    formTitle() {
      switch (this.editedIndex) {
        case -1:
          return "New Person";
        case 0:
          return "My Profile";
        default:
          return "Edit Person";
      }
    },
  },

  watch: {},

  created() {
    this.editedItem = Object.assign({}, this.item);
  },
  mounted() {
    setTimeout(() => {
      this.$refs.validator?.validate();
      this.$refs.validator?.reset();
    }, 1000);
  },

  methods: {
    ...mapMutations({
      setErrorMessage: "questions/setErrorMessage",
      getPerson: "questions/getPerson",
    }),
    ...mapActions({
      insertPerson: "questions/insertPerson",
      updatePerson: "questions/updatePerson",
      getUserById: "questions/getUserById",
    }),

    onChangeSatusSetting(statusSetting) {
      this.editedItem.statusParams = statusSetting.statusParams;
    },

    checkValidation() {
      if (this.editedItem.type == "Client") {
        this.isClient = true;
      } else this.isClient = false;
    },

    save() {
      let postBody = clone(this.editedItem);
      if (Array.isArray(this.editedItem.language)) {
        postBody.language = this.editedItem.language.join(",");
      }
      if (Array.isArray(this.editedItem.orders)) {
        postBody.orders = this.editedItem.orders.join(";").replace('"', "");
      }

      if (this.editedIndex >= 0) {
        postBody.updateAll = true;
        this.updatePerson(postBody)
          .then(() => {
            this.$emit("hideDialog");
            this.getUserById({ id: this.user.id });
          })
          .catch((e) => {
            this.setErrorMessage(e.response ? e.response.data : e.message);
          });
      } else {
        this.insertPerson(postBody)
          .then(() => {
            this.$emit("hideDialog");
          })
          .catch((e) => {
            this.setErrorMessage(e.response ? e.response.data : e.message);
          });
      }
    },
  },
};
</script>
