<template>
  <div :class="$vuetify.breakpoint.mobile ? '' : 'pa-4'">
    <!--  messages{{ messages }} messagesCount{{ messagesCount }}
    
    userQuestions_CorrectNumber{{ userQuestions_CorrectNumber }} -->
    <v-dialog
      v-model="showReport"
      max-width="1000px"
      width="unset"
      @keydown.esc="showReport = false"
    >
      <v-card light>
        <v-card-title>
          <span class="text-h6">
            Report of Trial Test {{ theSetNo }} - {{ theType }}
          </span>
          <v-spacer />
          <v-btn icon color="error" @click="showReport = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-card-text>
          <TTReport :tt-set-no="theSetNo" :tt-type="theType" />
        </v-card-text>
      </v-card>
    </v-dialog>

    <v-dialog
      v-model="showMessageTable"
      max-width="100%"
      width="unset"
      @keydown.esc="showMessageTable = false"
    >
      <v-card light>
        <v-card-title>
          <span class="text-h6">Messages</span>
          <v-spacer />
          <v-btn icon color="error" @click="showMessageTable = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>
        <v-card-text>
          <MessageTable :tt-set-no="theSetNo" :tt-type="theType" />
        </v-card-text>
      </v-card>
    </v-dialog>

    <transition name="page">
      <TrialTest
        v-if="isStarted"
        :questions="questions"
        :common-contents="commonContents"
        :tt-set-no="setNo"
        :tt-type="trialTestType"
        :is-redo="isRedo"
        :loading-finished="loadingFinished"
        @closeTrialTest="
          isStarted = false;
          prepUserData();
        "
      />
    </transition>

    <transition name="page">
      <v-container
        v-if="!isStarted"
        :style="$vuetify.breakpoint.mobile ? 'padding: 12px 0;' : ''"
      >
        <v-toolbar v-if="userPermission.canEditAll" flat dense>
          <v-row align="center">
            <v-col cols="2">
              <v-checkbox v-model="limitTime" dense hide-details>
                <template #label>
                  <span class="red--text">限两天之前</span>
                </template>
              </v-checkbox>
            </v-col>

            <v-col cols="2">
              <v-combobox
                v-model="source"
                dense
                clearable
                :items="SourceList"
                label="Source"
                height="25px"
                hide-details
              ></v-combobox>

              <!-- <v-text-field
                v-model="source"
                dense
                clearable
                label="Source"
                height="25px"
                hide-details
              /> -->
            </v-col>

            <v-col cols="2">
              <v-checkbox v-model="wrongQuestionOfChenyi" dense hide-details>
                <template #label>
                  <span class="red--text">小熠错题</span>
                </template>
              </v-checkbox>
            </v-col>
            <v-col cols="2">
              <v-checkbox v-model="newQuestionOfChenyi" dense hide-details>
                <template #label>
                  <span class="red--text">小熠新题</span>
                </template>
              </v-checkbox>
            </v-col>
            <v-col cols="2">
              <v-btn
                rounded
                color="secondary"
                class="mx-9"
                :disabled="!newQuestionOfChenyi && !wrongQuestionOfChenyi"
                @click="
                  getSpecificQuestions(
                    null,
                    null,
                    true,
                    wrongQuestionOfChenyi,
                    newQuestionOfChenyi
                  )
                "
              >
                Redo All
              </v-btn>
            </v-col>
          </v-row>
        </v-toolbar>

        <v-expansion-panels v-model="openPanels" focusable multiple>
          <v-expansion-panel
            v-for="(i, index) in trialTestNumbers"
            :id="'tt' + index"
            :key="index"
          >
            <v-expansion-panel-header>
              <span class="text-h5">
                {{ $vuetify.breakpoint.mobile ? "TT " : "Trial Test "
                }}{{ i < 10 ? "0" + i : i }}
              </span>

              <v-btn
                v-if="!canDoTrialTest(i)"
                rounded
                outlined
                max-width="130px"
                color="secondary"
                style="float: right"
                @click.stop="buyThis(i)"
              >
                <v-icon>mdi-cart</v-icon>
                Buy This
              </v-btn>
            </v-expansion-panel-header>
            <v-expansion-panel-content v-if="openPanels.includes(index)">
              <v-row v-for="([quizType, icon], k) in quizTypes" :key="k" dense>
                <v-col
                  cols="6"
                  sm="2"
                  @click.stop="
                    userPermission.canEditAll ? onClickBadge(i, quizType) : ''
                  "
                >
                  <v-icon v-text="icon"></v-icon>
                  <v-badge
                    :content="
                      messagesCount && messagesCount[i + '#' + quizType]
                        ? messagesCount[i + '#' + quizType].length
                        : null
                    "
                    :value="
                      messagesCount && messagesCount[i + '#' + quizType]
                        ? messagesCount[i + '#' + quizType].length
                        : null
                    "
                    offset-x="-5"
                    color="green"
                    overlap
                  >
                    {{ quizType }}
                  </v-badge>
                </v-col>

                <v-col
                  cols="6"
                  sm="3"
                  :style="isFinished(i, quizType) ? 'cursor: pointer' : ''"
                  @click.stop="
                    isFinished(i, quizType) ? onClickScore(i, quizType) : ''
                  "
                >
                  {{ $vuetify.breakpoint.mobile ? "" : "Score: " }}
                  <span :class="isFinished(i, quizType) ? 'orange--text' : ''">
                    <b>
                      {{ getScore(i, quizType) }}
                    </b>
                  </span>
                </v-col>
                <v-col cols="6" sm="2">
                  <v-btn
                    rounded
                    text
                    :disabled="isFinished(i, quizType)"
                    color="secondary"
                    @click="getSpecificQuestions(i, quizType, false)"
                  >
                    <v-icon>mdi-run</v-icon>
                    Start Quiz
                  </v-btn>
                </v-col>
                <v-col cols="6" sm="1">
                  <v-btn
                    rounded
                    text
                    :disabled="
                      isFinishedWithin1Day(i, quizType) ||
                      !isFinished(i, quizType) ||
                      noWrongQuestions(i, quizType)
                    "
                    color="secondary"
                    @click="getSpecificQuestions(i, quizType, true)"
                  >
                    <v-icon>mdi-redo-variant</v-icon>
                    Redo
                  </v-btn>
                </v-col>
                <v-col cols="12" sm="4">
                  <span
                    v-if="
                      isFinishedWithin1Day(i, quizType) &&
                      isFinished(i, quizType) &&
                      !noWrongQuestions(i, quizType)
                    "
                  >
                    Redo is available after 1 day of
                  </span>
                  <span>
                    {{ getLastModifiedTime(i, quizType) }}
                  </span>
                  <span
                    v-if="
                      isFinished(i, quizType) && noWrongQuestions(i, quizType)
                    "
                    class="ml-3"
                  >
                    No wrong questions to redo
                  </span>
                </v-col>
              </v-row>
            </v-expansion-panel-content>
          </v-expansion-panel>
        </v-expansion-panels>
      </v-container>
    </transition>
  </div>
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
import { clone, pluck, isEmpty, filter, propEq, find, groupBy } from "ramda";

export default {
  components: {
    TrialTest: () => import("@/components/TrialTest/TrialTest"),
    TTReport: () => import("@/components/TrialTest/TTReport"),
    MessageTable: () => import("@/components/Message/MessageTable"),
  },

  props: {},

  setup(props, { root }) {
    const { shuffleArray } = useShuffle();

    const data = reactive({
      user: computed(() => root.$store.state.questions.user),
      setNo: computed(() => root.$store.state.questions.setNo),

      userQuestions_CorrectNumber: computed(
        () => root.$store.state.questions.userQuestions_CorrectNumber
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
        "getMessages",
      ]),

      questions: [],
      commonContents: [],
      isStarted: false,
      isRedo: false,
      userQuestionSets: [],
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

      wrongQuestionOfChenyi: false,
      newQuestionOfChenyi: false,

      messages: computed(() => root.$store.state.questions.messages),
      showMessageTable: false,
      showReport: false,
      messagesCount: computed(() => {
        if (!data.user) return [];
        let newMessages = filter(
          (m) => !m.isRead && m.toId === data.user.id,
          data.messages
        );
        if (isEmpty(newMessages)) return [];

        let result = groupBy((message) => {
          return message.setNo + "#" + message.type;
        }, newMessages);

        if (isEmpty(result)) return [];
        else return result;
      }),
      theSetNo: null,
      theType: null,

      openPanels: Array.apply(null, Array(100)).map((k, i) => i),
      loadingFinished: false,
      limitTime: true,

      source: "",
      SourceList: [],
    });

    onMounted(() => {
      let handler = setInterval(() => {
        if (data.user) {
          if (data.user && data.user.token) {
            axios.defaults.headers.common["Authorization"] = data.user.token;
          }

          prepUserData();
          clearInterval(handler);

          data.getMessages({
            userId: data.user.id,
          });
        }
      }, 0);

      // data.setShowPaymentForm(true);
      // setTimeout(() => {
      //   data.setShowPaymentForm(false);
      // }, 0);

      getSources();
    });

    function getSources() {
      axios
        .get("/api/getSources")
        .then((res) => {
          if (!res.data || res.data.length == 0) {
            return;
          } else {
            if (res.data) {
              data.SourceList = pluck("source", res.data);
            }
          }
        })
        .catch((error) => {
          console.log(error);
        });
    }

    function onClickScore(setNo, type) {
      data.theSetNo = Number(setNo);
      data.theType = type;
      data.showReport = true;
    }
    function onClickBadge(setNo, type) {
      data.theSetNo = Number(setNo);
      data.theType = type;
      data.showMessageTable = true;
    }

    function buyThis(setNo) {
      data.setSetNo(setNo);
      data.setShowPaymentForm(true);
    }

    function prepUserData() {
      data
        .getUserQuestionSets({ userId: data.user.id })
        .then((userQuestionSets) => {
          data.userQuestionSets = userQuestionSets;
        })
        .catch((e) => {
          data.setErrorMessage(e.response ? e.response.data : e.message);
        });

      data
        .getUserQuestions_CorrectNumber({ userId: data.user.id })
        .catch((e) => {
          data.setErrorMessage(e.response ? e.response.data : e.message);
        });
    }

    function getScore(setNo, type) {
      let statistics = data.userQuestions_CorrectNumber.find(
        (i) => i.setNo == setNo && i.type == type
      );
      if (statistics) {
        let correctNumber = statistics.correctNumber || 0;
        let totalNumber = statistics.totalNumber;
        let score = 0;
        if (correctNumber && totalNumber) {
          score = ((100 * correctNumber) / totalNumber).toFixed(0);
          return score + `%, ${correctNumber} out of ${totalNumber}`;
        } else if (!correctNumber && totalNumber) {
          return `N/A, ${correctNumber} out of ${totalNumber}`;
        } else return "N/A";
      }
      return "N/A";
    }
    function isFinished(setNo, type) {
      let userQuestionSet = data.userQuestionSets.find(
        (i) => i.setNo == setNo && i.type == type
      );
      if (userQuestionSet) {
        return !!userQuestionSet.finished;
      }
      return false;
    }
    function isFinishedWithin1Day(setNo, type) {
      let userQuestionSet = data.userQuestionSets.find(
        (i) => i.setNo == setNo && i.type == type
      );
      if (userQuestionSet) {
        return !!userQuestionSet.isFinishedWithin1Day;
      }
      return false;
    }
    function getLastModifiedTime(setNo, type) {
      let userQuestionSet = data.userQuestionSets.find(
        (i) => i.setNo == setNo && i.type == type
      );
      if (userQuestionSet) {
        return userQuestionSet.lastModifiedTime;
      }
      return null;
    }
    function noWrongQuestions(setNo, type) {
      let statistics = data.userQuestions_CorrectNumber.find(
        (i) => i.setNo == setNo && i.type == type
      );
      if (statistics) {
        let correctNumber = statistics.correctNumber;
        let totalNumber = statistics.totalNumber;
        if (correctNumber < totalNumber) {
          return false;
        }
      }
      return true;
    }

    function getSpecificQuestions(
      setNo,
      quizType,
      isRedo = false,
      wrongQuestionOfChenyi = false,
      newQuestionOfChenyi = false
    ) {
      data.setRandomOrder();

      try {
        data.isRedo = isRedo;
        data.questions = [];
        data.loadingFinished = false;

        data
          .getQuestions({
            setNo: setNo,
            type: quizType,
            isRedo: isRedo,
            wrongQuestionOfChenyi: wrongQuestionOfChenyi,
            newQuestionOfChenyi: newQuestionOfChenyi,
            source: data.source,
            limitTime: data.limitTime,
          })
          .then((questions) => {
            data.questions = shuffleArray(questions);

            let questionsWithCommonContent = questions.filter(
              (q) => !!q.commonContentId
            );
            let questionIds = pluck("id", questionsWithCommonContent);
            data
              .getCommonContents({
                questionIds,
              })
              .then((commonContents) => {
                data.commonContents = commonContents;
              })
              .catch((e) => {
                data.setErrorMessage(e.response ? e.response.data : e.message);
              })
              .finally(() => {
                data.loadingFinished = true;
              });
          })
          .catch((e) => {
            data.setErrorMessage(e.response ? e.response.data : e.message);
          });

        data.setSetNo(setNo);
        data.trialTestType = quizType;

        let statistics = data.userQuestions_CorrectNumber.find(
          (i) => i.setNo == setNo && i.type == quizType
        );

        if (isRedo || wrongQuestionOfChenyi || newQuestionOfChenyi) {
          data.isStarted = true;
        } else {
          const params = {
            text: `Are you sure you want to start this quiz?<br><br>
<span style="font-size: 16px; color:black">Instructions<br>
1. There are <span style="color:orange"><b>${
              statistics ? statistics.totalNumber : 40
            } questions</b></span> in this quiz.<br>
2. There is <span style="color:orange"><b>40 minutes</b></span> time limit for this test.<br>
3. Show your answer by clicking A, B, C, D, or E on the right of the question.<br>
4. Once complete, click "Finish & Review" button. You will then review it.<br>
5. If you want to quit the test, click the “Quit” button.<br>
6. After finishing, you may REDO your wrong questions at anytime.<br>
 </span>             `,
            onConfirm: () => {
              data.isStarted = true;
            },
          };
          root.$confirmModal.show(params);
        }
      } catch (e) {
        data.setErrorMessage(e.response ? e.response.data : e.message);
      }
    }

    return {
      ...toRefs(data),
      getSpecificQuestions,
      isFinished,
      isFinishedWithin1Day,
      getLastModifiedTime,
      getScore,
      prepUserData,
      noWrongQuestions,
      buyThis,
      onClickBadge,
      onClickScore,
    };
  },
  head() {
    return {
      title: "Trial Test",
    };
  },
};
</script>

<style lang="stylus" scoped>
.v-list-item
    max-height: 40px !important
</style>
