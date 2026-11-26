<template>
  <div>
    <QuestionDialog
      v-if="showDialog"
      :question-id="questionId"
      :questions="editItemWithinTable ? filteredQuestions : null"
      :edited-index="editItemWithinTable ? editedIndex : null"
      @hideDialog="showDialog = false"
    />

    <v-data-table
      v-model="selectedQuestion"
      dense
      :headers="headers"
      :items="filteredQuestions"
      class="elevation-5 mytable1 limit-height"
      :items-per-page="100"
      :footer-props="{
        'items-per-page-options': ITEMS_PER_PAGE_LIST,
        showFirstLastPage: true,
      }"
      single-select
      :loading="loading"
      group-by="type"
      @click:row="singleOrDoubleRowClick"
    >
      <template #top>
        <v-toolbar flat>
          <v-btn icon color="secondary" @click="createNewItem">
            <v-icon>mdi-table-column-plus-before</v-icon>
          </v-btn>

          <v-spacer />
          <v-checkbox
            v-model="editItemWithinTable"
            dense
            hide-details
            class="mx-6"
            style="margin-top: 0"
            label="Within Table"
          >
          </v-checkbox>

          <v-select
            v-model="filterType"
            dense
            clearable
            :items="QuestionsTypes"
            label="Type"
            hide-selected
            hide-details
          ></v-select>

          <v-text-field
            v-model="searchText"
            class="ml-4"
            clearable
            dense
            label="Search"
            style="max-width: 300px"
            single-line
            hide-details
            @change="onChangeSearchText"
          ></v-text-field>
          <v-icon>mdi-magnify</v-icon>
        </v-toolbar>
      </template>

      <template #item.actions="{ item }">
        <v-icon @click="editItem(item)">mdi-pencil</v-icon>
        <v-icon small color="secondary" @click="deleteItem(item)"
          >mdi-delete</v-icon
        >
      </template>
    </v-data-table>
  </div>
</template>

<script>
import { filter, propEq, pluck, values } from "ramda";
import { QUESTION_TYPE, ITEMS_PER_PAGE_LIST } from "../Shared/ConstantItems.js";
import { mapState, mapMutations, mapActions } from "vuex";
import { ref, reactive, computed, onMounted } from "@vue/composition-api";
import { createNamespacedHelpers } from "vuex-composition-helpers";
const { useActions, useMutations } = createNamespacedHelpers("questions"); // specific module name
import axios from "axios";

export default {
  components: {
    QuestionDialog: () => import("@/components/Question/QuestionDialog"),
  },
  model: {
    prop: "value",
    event: "update",
  },
  props: [],

  setup(props, { root, emit }) {
    const state = reactive({
      user: computed(() => root.$store.state.questions.user),
    });

    const { getQuestions } = useActions(["getQuestions"]);
    const { getCommonContents } = useActions(["getCommonContents"]);

    onMounted(() => {
      if (state.user && state.user.token) {
        axios.defaults.headers.common["Authorization"] = state.user.token;
      }

      init();
    });

    async function init() {
      let questions = await getQuestions({});

      let questionsWithCommonContent = questions.filter(
        (q) => !!q.commonContentId
      );
      let questionIds = pluck("id", questionsWithCommonContent);

      let commonContents = await getCommonContents({
        questionIds,
      });
      if (commonContents.length == 0) {
        await getCommonContents({});
      }
    }
  },

  data: () => ({
    ITEMS_PER_PAGE_LIST,
    isValid: true,

    QuestionsTypes: values(QUESTION_TYPE),

    searchText: "",
    selectedQuestion: [{}],
    filterType: "",

    showDialog: false,

    questionId: -1,

    dataTableClickCount: 0,
    clickTimer: null,

    loading: false,
    debounce: true,
    editedIndex: -1,
    editItemWithinTable: false,
  }),

  computed: {
    ...mapState({
      questions: (state) => state.questions.questions,
      categoriesOfQuestions: (state) => state.questions.categoriesOfQuestions,
      subCategories: (state) => state.questions.subCategories,
      brands: (state) => state.questions.brands,
    }),

    filteredQuestions() {
      var result = this.questions;
      if (this.filterType)
        result = filter(propEq("type", this.filterType))(this.questions);

      return result;
    },

    headers() {
      let result = [];

      result.push({
        text: "",
        value: "actions",
        sortable: false,
        groupable: false,
      });

      result.push(
        ...[
          { text: "Id", value: "id", groupable: false },
          { text: "Timestamp", value: "lastModifiedTime", groupable: false },
          { text: "Set No", value: "setNo" },
          { text: "Type", value: "type", align: "start" },
          { text: "CategoryId", value: "categoryId", align: "start" },
          { text: "Category", value: "category", align: "start" },
          { text: "小熠错题", value: "wrongQuestionOfChenyi" },
          { text: "小熠新题", value: "newQuestionOfChenyi" },
          { text: "Source", value: "source" },
          { text: "Correct Answer", value: "correctAnswer", groupable: false },
          { text: "CommonContent Id", value: "commonContentId" },
          { text: "Content", value: "content", groupable: false },
          { text: "Answer A", value: "answerA", groupable: false },
          { text: "Answer B", value: "answerB", groupable: false },
          { text: "Answer C", value: "answerC", groupable: false },
          { text: "Answer D", value: "answerD", groupable: false },
          { text: "Answer E", value: "answerE", groupable: false },
        ]
      );
      return result;
    },
  },

  watch: {
    value(newVal) {
      if (!newVal) {
        this.selectedQuestion = [{}];
      }
    },
  },

  created() {},
  mounted() {
    // this.loading = true;
  },

  methods: {
    ...mapMutations({
      setErrorMessage: "questions/setErrorMessage",
    }),
    ...mapActions({
      getQuestions: "questions/getQuestions",
      getCommonContents: "questions/getCommonContents",
      insertQuestion: "questions/insertQuestion",
      updateQuestion: "questions/updateQuestion",
      deleteQuestion: "questions/deleteQuestion",
    }),

    async onChangeSearchText(newVal) {
      if (this.debounce) {
        this.debounce = false;

        let questions = await this.getQuestions({
          filter: newVal?.toLowerCase(),
        });

        let questionsWithCommonContent = questions.filter(
          (q) => !!q.commonContentId
        );
        let questionIds = pluck("id", questionsWithCommonContent);
        await this.getCommonContents({
          questionIds,
        });

        this.debounce = true;
      }
    },

    singleOrDoubleRowClick(item, row) {
      this.dataTableClickCount++;

      if (this.dataTableClickCount === 1) {
        this.clickTimer = setTimeout(() => {
          this.dataTableClickCount = 0;
        }, 250);
        row.select(true);
      } else if (this.dataTableClickCount === 2) {
        clearTimeout(this.clickTimer);
        this.dataTableClickCount = 0;
        if (!this.value) {
          //cannot edit Material in popup from Quotation table
          this.editItem(item);
        }
      }
    },

    editItem(item) {
      this.questionId = item.id;
      this.editedIndex = this.filteredQuestions.indexOf(item);
      this.showDialog = true;
    },

    deleteItem(item) {
      this.$confirm("Are you sure you want to DELETE this item?").then(() => {
        this.deleteQuestion({ id: item.id }).catch((e) => {
          this.setErrorMessage(e.response ? e.response.data : e.message);
        });
      });
    },

    createNewItem() {
      this.questionId = 0;
      this.showDialog = true;
    },
  },
};
</script>
