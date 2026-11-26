<template>
  <!--   QuestionCategories{{ QuestionCategories }} QuestionCategoriesOfType{{
      QuestionCategoriesOfType
    }}
    
    userQuestions_CorrectNumber{{ userQuestions_CorrectNumber }} -->

  <transition name="page">
    <div>
      <v-container>
        <v-row align="center">
          <v-col cols="12" sm="4" class="text-h5">
            Redo your wrong questions
          </v-col>
          <v-col cols="12" sm="4">
            <v-select
              v-model="type"
              dense
              :items="QuestionTypes"
              label="Select Question's Type"
              hide-details
              hide-selected
            ></v-select>
          </v-col>
          <v-col cols="12" sm="4">
            <v-autocomplete
              v-model="categoryId"
              dense
              :items="QuestionCategoriesOfType"
              label="Select Question's Category"
              hide-details
              hide-selected
              item-value="categoryId"
              item-text="category"
              :disabled="!type"
              @change="onChangeQuestionCategory"
            ></v-autocomplete>
          </v-col>
        </v-row>
      </v-container>

      <transition name="page">
        <TrialTest
          v-if="isStarted"
          :questions="questions"
          :common-contents="commonContents"
          :tt-set-no="null"
          :tt-type="trialTestType"
          :is-redo="true"
          :loading-finished="loadingFinished"
          @closeTrialTest="
            isStarted = false;
            prepUserData();
          "
        />
        <v-container v-else>
          <v-alert outlined type="success" prominent border="left">
            You have no any wrong questions. Please select questions' category.
          </v-alert>
        </v-container>
      </transition>
    </div>
  </transition>
</template>

<script>
import useShuffle from "@/composables/useShuffle";
import { toRefs, reactive, computed, onMounted } from "@vue/composition-api";
import { createNamespacedHelpers } from "vuex-composition-helpers";
import { QUESTION_TYPE } from "~/components/Shared/ConstantItems";
const {
  useActions,
  useMutations,
  useGetters,
  useState,
} = createNamespacedHelpers("questions"); // specific module name
import axios from "axios";
import { pluck } from "ramda";

export default {
  components: {
    TrialTest: () => import("@/components/TrialTest/TrialTest"),
  },

  setup(props, { root }) {
    const { shuffleArray } = useShuffle();

    const data = reactive({
      user: computed(() => root.$store.state.questions.user),
      setNo: computed(() => root.$store.state.questions.setNo),

      userQuestions_CorrectNumber: computed(
        () => root.$store.state.questions.userQuestions_CorrectNumber
      ),
      QuestionCategoriesOfType: computed(() =>
        data.QuestionCategories.filter((qc) => qc.type === data.type)
      ),

      ...useState(["randomOrder"]),
      ...useGetters(["userPermission", "canDoTrialTest"]),
      ...useMutations([
        "setErrorMessage",
        "setRandomOrder",
        "setSetNo",
        "setShowPaymentForm",
      ]),
      ...useActions([
        "getQuestions",
        "getCommonContents",
        "insertUpdateUserQuestion",
        "getUserQuestionSets",
        "getUserQuestions_CorrectNumber",
      ]),

      questions: [],
      commonContents: [],
      isStarted: false,
      isRedo: false,
      userQuestionSets: [],
      hasWrongMathsQuestions: false,
      hasWrongReadingQuestions: false,
      hasWrongTSQuestions: false,
      trialTestNumbers: [
        1,
        2,
        3,
        4,
        5,
        6,
        7,
        8,
        9,
        10,
        11,
        12,
        13,
        14,
        15,
        16,
        17,
        18,
        19,
        20,
      ],
      trialTestType: "",
      QUESTION_TYPE,
      quizTypes: [
        [QUESTION_TYPE.Reading, "mdi-library"],
        [QUESTION_TYPE.Maths, "mdi-calculator"],
        [QUESTION_TYPE.ThinkingSkills, "mdi-leaf"],
      ],
      QuestionTypes: [],
      QuestionCategories: [],
      categoryId: null,
      type: null,

      wrongQuestionOfChenyi: false,
      newQuestionOfChenyi: false,
      loadingFinished: false,
    });

    onMounted(() => {
      let handler = setInterval(() => {
        if (data.user) {
          if (data.user && data.user.token) {
            axios.defaults.headers.common["Authorization"] = data.user.token;
          }

          prepUserData();
          clearInterval(handler);

          let query = root.$route.query;
          if (query.type && query.category) {
            data.type = query.type;
            data.categoryId = Number(query.category);
            getSpecificQuestions(data.type, data.categoryId);
          }
        }
      }, 50);
    });

    function onChangeQuestionCategory() {
      getSpecificQuestions(data.type, data.categoryId);
    }

    function prepUserData() {
      axios
        .get("/api/getUserWrongQuestionTypes", {
          params: { userId: data.user.id },
        })
        .then((res) => {
          if (!res.data || res.data.length == 0) {
            return;
          } else {
            if (res.data) {
              var userWrongQuestionTypes = res.data;

              data.QuestionTypes = pluck("type", userWrongQuestionTypes);

              data.QuestionCategories = userWrongQuestionTypes;
            }
          }
        })
        .catch((error) => {
          console.log(error);
        })
        .finally(() => {});
    }

    async function getSpecificQuestions(type, categoryId) {
      data.setRandomOrder();

      try {
        data.loadingFinished = false;
        data.questions = [];
        let questions = await data.getQuestions({
          type,
          categoryId,
          isRedo: true,
        });

        if (type === QUESTION_TYPE.Reading) {
          data.questions = questions;
        } else {
          data.questions = shuffleArray(questions);
        }

        let questionsWithCommonContent = questions.filter(
          (q) => !!q.commonContentId
        );
        let questionIds = pluck("id", questionsWithCommonContent);
        data.commonContents = await data.getCommonContents({
          questionIds,
        });

        data.trialTestType = type;

        data.isStarted = true;
      } catch (e) {
        data.setErrorMessage(e.response ? e.response.data : e.message);
      } finally {
        data.loadingFinished = true;
      }
    }

    return {
      ...toRefs(data),
      getSpecificQuestions,
      prepUserData,
      onChangeQuestionCategory,
    };
  },

  head() {
    return {
      title: "Redo Wrong Questions",
    };
  },
};
</script>

<style lang="stylus" scoped>
.v-list-item
    max-height: 40px !important
</style>
