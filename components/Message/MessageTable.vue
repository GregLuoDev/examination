<template>
  <div>
    <MessageDialog
      v-if="showMessageDialog"
      :to-id="toId"
      @hideDialog="showMessageDialog = false"
    />

    <!-- 
          projectId{{ projectId }} project{{ project }}
          unreadMessages{{unreadMessages}} 
          -->
    <v-data-table
      v-model="unreadMessages"
      dense
      light
      :search="searchText"
      :headers="headers"
      :items="MessagesList"
      class="mytable1 dense-column"
      item-key="id"
      :items-per-page="ITEMS_PER_PAGE"
      :footer-props="{
        'items-per-page-options': ITEMS_PER_PAGE_LIST,
        showFirstLastPage: true,
      }"
      max-width="800px"
      @click:row="updateMessage"
    >
      <template #top>
        <v-toolbar flat dense>
          <v-toolbar-title>Messages</v-toolbar-title>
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

      <template #item.actions="{ item }">
        <v-icon color="primary" @click.stop="replyMessage(item)">
          mdi-reply
        </v-icon>
        <v-icon v-if="!item.isRead" color="secondary">mdi-eye</v-icon>
        <v-icon v-if="item.isRead" color="grey">mdi-eye-off</v-icon>
        <v-icon
          v-if="!item.disabled"
          small
          color="secondary"
          @click="deleteItem(item.id)"
          >mdi-delete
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
    MessageDialog: () => import("@/components/Message/MessageDialog"),
  },
  props: {
    ttSetNo: { default: null, type: Number },
    ttType: { default: null, type: String },
  },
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

      unreadMessages: [],
      headers: [
        {
          text: "",
          value: "actions",
          sortable: false,
          groupable: false,
          width: "80px",
        },
        { text: "From", value: "fromName" },
        { text: "To", value: "toName" },
        { text: "Message", value: "text" },
        { text: "Time", value: "lastModifiedTime" },
      ],

      MessagesList: [],
      showMessageDialog: false,
      toId: null,
    };
  },

  computed: {
    ...mapState({
      projects: (state) => state.questions.projects,
      user: (state) => state.questions.user,
      messages: (state) => state.questions.messages,
    }),
    ...mapGetters({
      userPermission: "questions/userPermission",
    }),

    project() {
      return ""; // filter(propEq("id", this.projectId), this.projects)[0];
    },
    title() {
      return "Messages";
    },
  },

  watch: {
    ttSetNo() {
      this.refineMesssages();
    },
    ttType() {
      this.refineMesssages();
    },
    messages() {
      this.refineMesssages();
    },
  },

  mounted() {
    this.refineMesssages();
  },

  methods: {
    ...mapMutations({
      setErrorMessage: "questions/setErrorMessage",
    }),
    ...mapActions({
      deleteMessage: "questions/deleteMessage",
      updateMessage_isRead: "questions/updateMessage_isRead",
    }),

    deleteItem(id) {
      this.$confirm("Do you really want to DELETE this message?").then(
        (res) => {
          if (res) {
            this.deleteMessage({ id }).catch((e) => {
              this.setErrorMessage(e.response ? e.response.data : e.message);
            });
          }
        }
      );
    },

    replyMessage(item) {
      this.toId = item.fromId;
      // this.projectId = item.projectId;
      // this.projectNo = item.projectNo;
      this.showMessageDialog = true;
    },

    refineMesssages() {
      let messages = [];
      if (this.ttSetNo && this.ttType) {
        messages = this.messages.filter(
          (m) => m.setNo === this.ttSetNo && m.type === this.ttType
        );
      } else {
        messages = this.messages.filter((m) => m.questionId == null);
      }

      this.MessagesList = clone(messages);
      this.unreadMessages = filter((m) => !m.isRead, this.MessagesList);
    },

    updateMessage(item) {
      if (item.isRead) return;
      if (item.toId != this.user.id) return;

      this.updateMessage_isRead({ id: item.id })
        .then(() => {
          this.unreadMessages = filter((m) => !m.isRead, this.MessagesList);
        })
        .catch((e) => {
          this.setErrorMessage(e.response ? e.response.data : e.message);
        });
    },

    createNewItem() {
      this.toId = null;
      this.showMessageDialog = true;
    },
  },
};
</script>
