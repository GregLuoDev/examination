<template>
  <div>
    <CreditHistoryDialog
      v-if="showDialog"
      :item="editedItem"
      :edited-index="editedIndex"
      @hideDialog="onHideDialog($event)"
    />

    <v-data-table
      dense
      light
      :search="searchText"
      :headers="headers"
      :items="creditHistories"
      class="mytable1 dense-column"
      item-key="id"
      :items-per-page="ITEMS_PER_PAGE"
      :footer-props="{
        'items-per-page-options': ITEMS_PER_PAGE_LIST,
        showFirstLastPage: true,
      }"
      max-width="800px"
    >
      <template #top>
        <v-toolbar flat dense>
          <v-toolbar-title>Credits History</v-toolbar-title>
          <v-divider class="mx-4" inset vertical></v-divider>

          <v-btn
            v-if="userPermission.canEditAll"
            icon
            color="secondary"
            @click="createNewItem"
          >
            <v-icon>mdi-table-column-plus-before</v-icon>
          </v-btn>

          <v-spacer />

          <v-text-field
            v-model="searchText"
            label="Search"
            style="max-width: 120px"
            single-line
            hide-details
          ></v-text-field>
          <v-icon>mdi-magnify</v-icon>
        </v-toolbar>
      </template>

      <template v-if="userPermission.canEditAll" #item.actions="{ item }">
        <v-icon small color="secondary" @click="deleteItem(item.id)">
          mdi-delete
        </v-icon>
      </template>
    </v-data-table>
  </div>
</template>

<script>
import { filter, map, clone, propEq } from "ramda";
import { mapState, mapGetters, mapMutations, mapActions } from "vuex";
import {
  ITEMS_PER_PAGE,
  ITEMS_PER_PAGE_LIST,
} from "@/components/Shared/ConstantItems.js";

export default {
  components: {
    CreditHistoryDialog: () =>
      import("@/components/People/CreditHistoryDialog"),
  },
  props: {},
  data: function () {
    return {
      show: true,
      ITEMS_PER_PAGE_LIST,
      ITEMS_PER_PAGE,

      searchText: "",

      dataTableClickCount: 0,
      clickTimer: null,
      showFileDialog: false,
      item: null,

      showDialog: false,
      toId: null,
    };
  },

  computed: {
    ...mapState({
      user: (state) => state.questions.user,
      creditHistories: (state) => state.questions.creditHistories,
    }),
    ...mapGetters({
      userPermission: "questions/userPermission",
    }),

    headers() {
      let result = [];
      if (this.userPermission.canEditAll) {
        result.push({
          text: "",
          value: "actions",
          sortable: false,
          groupable: false,
          width: "60px",
        });
      }

      result.push(
        ...[
          { text: "Person", value: "person" },
          { text: "Deducted Credits", value: "deductedCredits" },
          { text: "Added Credits", value: "addedCredits" },

          { text: "Get Credits From", value: "fromName" },
          { text: "Give Credits To", value: "toName" },
          { text: "Description", value: "description" },
          { text: "Time", value: "lastModifiedTime" },
        ]
      );
      return result;
    },
  },

  watch: {},

  mounted() {
    if (this.userPermission.canEditAll) {
      this.getCreditHistories({});
    } else {
      this.getCreditHistories({ userId: this.user.id });
    }
  },

  methods: {
    ...mapMutations({
      setErrorMessage: "questions/setErrorMessage",
    }),
    ...mapActions({
      deleteCreditHistory: "questions/deleteCreditHistory",
      getCreditHistories: "questions/getCreditHistories",
      insertCreditHistory: "questions/insertCreditHistory",
      updatePerson: "questions/updatePerson",
    }),

    async onHideDialog(data) {
      this.showDialog = false;
      await this.saveCreditHistory(data);
      this.getCreditHistories();
    },

    async saveCreditHistory(data) {
      try {
        let postBody = {};
        if (data.adjustedCredits && data.adjustedCredits != 0) {
          postBody = {};
          postBody.id = data.toId;
          postBody.appendedCredits = data.adjustedCredits;
          await this.updatePerson(postBody);
        }

        postBody = {};
        postBody.userId = this.user.id;
        postBody.description = data.description;
        postBody.addedCreditsToUserId = data.toId;
        await this.insertCreditHistory(postBody);
      } catch (e) {
        console.log(e);
      }
    },

    deleteItem(id) {
      const params = {
        text: "Are you sure you want to DELETE it?",
        onConfirm: () => {
          return this.onConfirmDeleting(id);
        },
      };
      this.$confirmModal.show(params);
    },
    onConfirmDeleting(id) {
      this.deleteCreditHistory({ id }).catch((e) => {
        this.setErrorMessage(e.response ? e.response.data : e.message);
      });
    },

    createNewItem() {
      this.editedItem = {};
      this.editedIndex = -1;
      this.showDialog = true;
    },
  },
};
</script>
