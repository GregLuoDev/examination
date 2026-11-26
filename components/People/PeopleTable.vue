<template>
  <div>
    <PersonDialog
      v-if="showDialog"
      :item="editedItem"
      :edited-index="editedIndex"
      @hideDialog="
        showDialog = false;
        getPeople();
      "
    ></PersonDialog>

    <v-data-table
      dense
      :search="searchText"
      :headers="headers"
      :items="filteredPeople"
      sort-by="type"
      class="elevation-5 mytable1 limit-height"
      :items-per-page="100"
      :footer-props="{
        'items-per-page-options': ITEMS_PER_PAGE_LIST,
        showFirstLastPage: true,
      }"
      group-by="type"
      single-select
      show-group-by
      @click:row="singleOrDoubleRowClick"
    >
      <template #top>
        <v-toolbar flat>
          <v-toolbar-title>People</v-toolbar-title>
          <v-divider class="mx-4" inset vertical></v-divider>

          <v-btn icon color="secondary" @click="refreshData">
            <v-icon>mdi-refresh</v-icon>
          </v-btn>

          <v-spacer />
          <v-select
            v-model="filterType"
            dense
            clearable
            :items="PeopleTypes"
            label="Type"
            hide-selected
            hide-details
          ></v-select>

          <v-text-field
            v-model="searchText"
            class="ml-4"
            dense
            label="Search"
            style="max-width: 300px"
            single-line
            hide-details
          ></v-text-field>
          <v-icon>mdi-magnify</v-icon>
        </v-toolbar>
      </template>

      <template #item.actions="{ item }">
        <v-icon @click="editItem(item)">mdi-pencil</v-icon>
        <v-icon
          v-if="userPermission.canEditAll || userPermission.canEditDatabase"
          small
          color="secondary"
          @click="deleteItem(item)"
          >mdi-delete</v-icon
        >
      </template>
    </v-data-table>
  </div>
</template>

<script>
import { filter, propEq, clone, values } from "ramda";
import ConstantItems from "../Shared/ConstantItems.js";
import {
  PEOPLE_TYPES,
  DEFAULT_PERSON,
  ITEMS_PER_PAGE_LIST,
} from "@/components/Shared/ConstantItems.js";
import { mapState, mapGetters, mapMutations, mapActions } from "vuex";
import { ref, computed, onMounted } from "@vue/composition-api";
import { createNamespacedHelpers } from "vuex-composition-helpers";
const { useActions, useMutations } = createNamespacedHelpers("questions"); // specific module name

export default {
  components: {
    PersonDialog: () => import("@/components/People/PersonDialog"),
  },
  props: [],

  setup(props, { emit }) {
    const { getPeople } = useActions(["getPeople"]);
    onMounted(() => {});
    return {
      getPeople,
    };
  },

  data: () => ({
    ITEMS_PER_PAGE_LIST,
    showDialog: false,
    isValid: true,

    PeopleTypes: values(PEOPLE_TYPES),
    Languages: ConstantItems.Languages,

    searchText: "",
    filterType: "",
    headers: [
      { text: "", value: "actions", sortable: false, groupable: false },
      { text: "Timestamp", value: "lastModifiedTime", groupable: false },
      { text: "Id", value: "id", groupable: false },
      { text: "Email", value: "email", groupable: false },
      { text: "Full Name", value: "givenname", groupable: false },
      { text: "Orders", value: "orders", groupable: false },
      //{ text: "Mobile", value: "mobile", groupable: false },
      { text: "Note", value: "note", groupable: false },
      { text: "Type", value: "type", align: "start" },
      { text: "Ref No", value: "refNo", groupable: false },
      { text: "credits", value: "credits", groupable: false },
    ],

    editedIndex: -1,

    editedItem: clone(DEFAULT_PERSON),
    defaultItem: clone(DEFAULT_PERSON),

    dataTableClickCount: 0,
    clickTimer: null,
  }),

  computed: {
    ...mapState({
      people: (state) => state.questions.people,
      categoriesOfPeople: (state) => state.questions.categoriesOfPeople,
      suburbs: (state) => state.questions.suburbs,
    }),
    ...mapGetters({
      userPermission: "questions/userPermission",
    }),

    nameCompanyRule() {
      return [
        () =>
          this.editedItem.givenname != "" ||
          this.editedItem.surname != "" ||
          this.editedItem.company != "" ||
          "Please give a givenname or surname or company",
      ];
    },
    filteredPeople() {
      if (this.filterType)
        return filter(propEq("type", this.filterType))(this.people);
      else return this.people;
    },
    suburbRule() {
      if (this.editedItem.type == "Client") {
        return [() => !!this.editedItem.suburb || "This is required"];
      }
      return [];
    },

    formTitle() {
      return this.editedIndex === -1 ? "New Person" : "Edit Person";
    },
  },

  watch: {},

  created() {},
  mounted() {},

  methods: {
    ...mapMutations({
      setErrorMessage: "questions/setErrorMessage",
      getPerson: "questions/getPerson",
    }),
    ...mapActions({
      deletePerson: "questions/deletePerson",
    }),

    refreshData() {
      this.getPeople();
    },

    singleOrDoubleRowClick(item, row) {
      this.dataTableClickCount++;

      if (this.dataTableClickCount === 1) {
        this.clickTimer = setTimeout(() => {
          this.dataTableClickCount = 0;
        }, 250);
        row.select(true);
        this.getPerson(item.id);
      } else if (this.dataTableClickCount === 2) {
        clearTimeout(this.clickTimer);
        this.dataTableClickCount = 0;
        this.editItem(item);
      }
    },

    editItem(item) {
      this.editedIndex = this.people.indexOf(item);
      this.editedItem = Object.assign({}, item);
      if (typeof item.language === "string" && item.language) {
        this.editedItem.language = item.language?.split(",");
      }
      this.showDialog = true;
    },

    deleteItem(item) {
      const params = {
        text: "Are you sure you want to DELETE this Person?",
        onConfirm: () => {
          return this.onConfirmDeleting(item.id);
        },
      };
      this.$confirmModal.show(params);
    },

    onConfirmDeleting(id) {
      this.deletePerson({ id }).catch((e) => {
        this.setErrorMessage(e.response ? e.response.data : e.message);
      });
    },
  },
};
</script>
