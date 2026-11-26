<template>
  <div v-if="userPermission.canEditAll || userPermission.canEditQuestion">
    <v-dialog
      v-model="show"
      width="100%"
      persistent
      @keydown.esc="$emit('hideDialog')"
    >
      <ValidationObserver v-slot="{ valid, changed }" ref="validator">
        <v-card
          @dblclick="editedItem.correctAnswer && valid && changed ? save() : ''"
        >
          <!-- editedItem{{ editedItem }} valid{{ valid }}, changed{{ changed }} -->
          <v-card-title>
            <span class="headline">{{ formTitle }}</span>
            <span v-if="editedItem.id" class="ml-4">
              ID: {{ editedItem.id }}{{ editedItem.source }}
            </span>

            <v-btn
              icon
              color="secondary"
              class="mx-9"
              :disabled="!valid || !changed || !editedItem.correctAnswer"
              @click="save"
            >
              <v-icon>mdi-content-save</v-icon>
            </v-btn>

            <v-spacer />
            <v-btn
              icon
              color="secondary"
              class="mx-4"
              :disabled="!editedItem.id"
              @click="deleteItem(editedItem.id)"
            >
              <v-icon>mdi-delete</v-icon>
            </v-btn>

            <v-btn icon color="error" @click="$emit('hideDialog')">
              <v-icon>mdi-close</v-icon>
            </v-btn>
          </v-card-title>

          <v-card-text
            :class="{
              'wrong-answer': editedItem.correctAnswer && valid && changed,
            }"
          >
            <v-btn
              fab
              bottom
              x-small
              left
              fixed
              style="margin-bottom: 150px; z-index: 1"
              color="success"
              @click="gotoPrevious"
            >
              <v-icon>mdi-arrow-left-bold-circle</v-icon>
            </v-btn>
            <v-btn
              fab
              x-small
              bottom
              right
              fixed
              style="margin-bottom: 150px; z-index: 1"
              color="success"
              @click="gotoNext"
            >
              <v-icon>mdi-arrow-right-bold-circle</v-icon>
            </v-btn>

            <v-form>
              <v-sheet color="#e4e4e4" class="pb-2 px-2 mb-3" :elevation="4">
                <v-row align="center" dense>
                  <v-col cols="12" sm="8">
                    <ValidationProvider>
                      <v-autocomplete
                        v-model="editedItem.commonContentId"
                        dense
                        clearable
                        :items="commonContents"
                        label="Common Content"
                        item-value="id"
                        item-text="lastModifiedTime"
                        hide-details
                        hide-selected
                        @change="onChangeCommonContentId"
                      ></v-autocomplete>
                    </ValidationProvider>
                  </v-col>
                  <v-col cols="12" sm="3">
                    <v-btn
                      rounded
                      color="info"
                      :disabled="!commonContent || !!editedItem.commonContentId"
                      @click="saveAsNewCommonContent"
                    >
                      <v-icon>mdi-content-save</v-icon>Save As New
                    </v-btn>

                    <v-btn
                      rounded
                      color="info"
                      :disabled="!editedItem.commonContentId"
                      @click="updateCommonContent(editedItem.commonContentId)"
                    >
                      <v-icon>mdi-pencil</v-icon>Update
                    </v-btn>
                  </v-col>
                  <v-col cols="12" sm="1" align="right">
                    <v-btn
                      rounded
                      color="info"
                      :disabled="!editedItem.commonContentId"
                      @click="deleteCommonContent(editedItem.commonContentId)"
                    >
                      <v-icon>mdi-delete</v-icon>
                    </v-btn>
                  </v-col>
                </v-row>
                <v-row
                  dense
                  :class="{
                    'wrong-answer':
                      commonContent &&
                      commonContent.length > 7 &&
                      !editedItem.commonContentId,
                  }"
                >
                  <v-col cols="12">
                    <Editor
                      :key="commonContentEditorKey"
                      v-model="commonContent"
                    />
                  </v-col>
                </v-row>
              </v-sheet>

              <v-row dense>
                <v-col cols="12" sm="2">
                  <v-row dense>
                    <ValidationProvider>
                      <v-text-field
                        v-model="editedItem.source"
                        dense
                        label="Source"
                        hide-details
                        style="margin-top: 0"
                      >
                      </v-text-field>
                    </ValidationProvider>
                  </v-row>
                  <v-row dense>
                    <v-col cols="6">
                      <ValidationProvider>
                        <v-checkbox
                          v-model="editedItem.wrongQuestionOfChenyi"
                          dense
                          hide-details
                          class="mt-6"
                          style="margin-top: 0"
                        >
                          <template #label>
                            <span class="red--text">熠错</span>
                          </template>
                        </v-checkbox>
                      </ValidationProvider>
                    </v-col>
                    <v-col cols="6">
                      <ValidationProvider>
                        <v-checkbox
                          v-model="editedItem.newQuestionOfChenyi"
                          dense
                          hide-details
                          class="mt-6"
                          style="margin-top: 0"
                        >
                          <template #label>
                            <span class="red--text">熠新</span>
                          </template>
                        </v-checkbox>
                      </ValidationProvider>
                    </v-col>
                  </v-row>
                </v-col>
                <v-col cols="12" sm="4">
                  <ValidationProvider v-slot="{ errors }" rules="required">
                    <v-autocomplete
                      v-model="editedItem.categoryId"
                      dense
                      clearable
                      :items="QuestionCategories"
                      label="Category"
                      hide-details
                      hide-selected
                      item-value="id"
                      item-text="category"
                      :error-messages="errors"
                    ></v-autocomplete>
                  </ValidationProvider>

                  <v-row dense>
                    <v-col cols="6">
                      <ValidationProvider v-slot="{ errors }" rules="required">
                        <v-select
                          v-model="editedItem.type"
                          dense
                          :items="QuestionTypes"
                          label="Type *"
                          hide-details
                          hide-selected
                          height="23"
                          class="mt-6"
                          :error-messages="errors"
                          @change="onChangeQuestionType"
                        ></v-select>
                      </ValidationProvider>
                    </v-col>
                    <v-col cols="6">
                      <ValidationProvider v-slot="{ errors }" rules="required">
                        <v-autocomplete
                          v-model="editedItem.setNo"
                          dense
                          :items="SETNOS"
                          label="SetNo *"
                          hide-details
                          hide-selected
                          class="mt-6"
                          :error-messages="errors"
                          @change="onChangeSetNo"
                        ></v-autocomplete>
                      </ValidationProvider>
                      {{ numberOfSetNoAndType }}
                    </v-col>
                  </v-row>
                </v-col>

                <v-col cols="12" sm="6">
                  <ValidationProvider>
                    Note/Solution<Editor
                      :key="editorKey"
                      v-model="editedItem.note"
                      :hide-bar="true"
                    />
                  </ValidationProvider>
                </v-col>
              </v-row>

              <v-row dense>
                <v-col cols="12" sm="12">
                  <ValidationProvider v-slot="{ errors }" rules="required">
                    Content:
                    <Editor :key="editorKey" v-model="editedItem.content" />
                    <span class="error--text v-messages">{{ errors[0] }}</span>
                  </ValidationProvider>
                </v-col>
              </v-row>

              <ValidationProvider>
                <v-radio-group v-model="editedItem.correctAnswer">
                  <v-row dense>
                    <v-col
                      cols="12"
                      sm="6"
                      :class="{
                        'correct-answer': editedItem.correctAnswer == 'A',
                      }"
                    >
                      <v-radio value="A">
                        <template #label> Answer A</template>
                      </v-radio>
                      <ValidationProvider v-slot="{ errors }" rules="required">
                        <Editor
                          :key="editorKey"
                          v-model="editedItem.answerA"
                          :hide-bar="true"
                        />
                        <span class="error--text v-messages">{{
                          errors[0]
                        }}</span>
                      </ValidationProvider>
                    </v-col>

                    <v-col
                      cols="12"
                      sm="6"
                      :class="{
                        'correct-answer': editedItem.correctAnswer == 'B',
                      }"
                    >
                      <v-radio value="B">
                        <template #label> Answer B</template>
                      </v-radio>
                      <ValidationProvider v-slot="{ errors }" rules="required">
                        <Editor
                          :key="editorKey"
                          v-model="editedItem.answerB"
                          :hide-bar="true"
                        />
                        <span class="error--text v-messages">{{
                          errors[0]
                        }}</span>
                      </ValidationProvider>
                    </v-col>

                    <v-col
                      cols="12"
                      sm="6"
                      :class="{
                        'correct-answer': editedItem.correctAnswer == 'C',
                      }"
                    >
                      <v-radio value="C">
                        <template #label> Answer C</template>
                      </v-radio>
                      <ValidationProvider>
                        <Editor
                          :key="editorKey"
                          v-model="editedItem.answerC"
                          :hide-bar="true"
                        />
                      </ValidationProvider>
                    </v-col>

                    <v-col
                      cols="12"
                      sm="6"
                      :class="{
                        'correct-answer': editedItem.correctAnswer == 'D',
                      }"
                    >
                      <v-radio value="D">
                        <template #label> Answer D</template>
                      </v-radio>
                      <ValidationProvider>
                        <Editor
                          :key="editorKey"
                          v-model="editedItem.answerD"
                          :hide-bar="true"
                        />
                      </ValidationProvider>
                    </v-col>

                    <v-col
                      cols="12"
                      sm="6"
                      :class="{
                        'correct-answer': editedItem.correctAnswer == 'E',
                      }"
                    >
                      <v-radio value="E">
                        <template #label> Answer E</template>
                      </v-radio>
                      <ValidationProvider>
                        <Editor
                          :key="editorKey"
                          v-model="editedItem.answerE"
                          :hide-bar="true"
                        />
                      </ValidationProvider>
                    </v-col>

                    <v-col cols="12" sm="3">
                      <v-row dense>
                        <v-col cols="12" sm="12">
                          <v-select
                            v-model="editedItem.content"
                            dense
                            :items="quickContents"
                            label="Quick Content"
                            hide-details
                            hide-selected
                            @change="onSelectQuickContent"
                          ></v-select
                        ></v-col>
                        <v-col cols="12" sm="6">
                          <v-select
                            v-model="theStartSetNo"
                            dense
                            :items="SETNOS"
                            label="Start SetNo"
                            hide-details
                            hide-selected
                            @change="onChangeStartEndSetNo"
                          ></v-select>
                        </v-col>
                        <v-col cols="12" sm="6">
                          <v-select
                            v-model="theEndSetNo"
                            dense
                            :items="SETNOS"
                            label="End SetNo"
                            hide-details
                            hide-selected
                            @change="onChangeStartEndSetNo"
                          ></v-select>
                        </v-col>
                      </v-row>
                    </v-col>
                    <v-col cols="12" sm="3">
                      <v-select
                        v-model="quickAnswer"
                        dense
                        :items="quickAnswers"
                        label="Quick Answer"
                        hide-details
                        hide-selected
                        @change="onSelectQuickAnswer"
                      ></v-select>
                    </v-col>
                  </v-row>
                </v-radio-group>
              </ValidationProvider>
            </v-form>
          </v-card-text>
        </v-card>
      </ValidationObserver>
    </v-dialog>
  </div>
</template>

<script>
import { values } from "ramda";
import { QUESTION_TYPE } from "../Shared/ConstantItems.js";
import { ValidationProvider, ValidationObserver } from "vee-validate";
import {
  ref,
  watch,
  toRefs,
  reactive,
  computed,
  onMounted,
} from "@vue/composition-api";
import { createNamespacedHelpers } from "vuex-composition-helpers";
const {
  useActions,
  useMutations,
  useGetters,
  useState,
} = createNamespacedHelpers("questions"); // specific module name
import { SETNOS } from "@/components/Shared/ConstantItems.js";

export default {
  components: {
    Editor: () => import("@/components/Editor/Editor"),
    ValidationProvider,
    ValidationObserver,
  },

  props: {
    questionId: { type: Number, required: true },
    editedIndex: { type: Number, default: null },
    questions: { type: Array, default: null },
  },

  setup(props, { emit, root }) {
    const data = reactive({
      setNo: computed(() => root.$store.state.questions.setNo),
      startSetNo: computed(() => root.$store.state.questions.startSetNo),
      theStartSetNo: null,
      endSetNo: computed(() => root.$store.state.questions.endSetNo),
      theEndSetNo: null,

      ...useState([
        "questionType",
        "questionCategoryId",
        "wrongQuestionOfChenyi",
        "newQuestionOfChenyi",
        "source",
        "commonContents",
        "categories",
      ]),
      ...useGetters(["userPermission"]),
      ...useMutations([
        "setErrorMessage",
        "setQuestionParams",
        "setSetNo",
        "addSetNo",
        "setStartEndSetNo",
      ]),
      ...useActions([
        "insertQuestion",
        "updateQuestion",
        "deleteQuestion",
        "insertCommonContent",
        "updateCommonContent",
        "deleteCommonContent",
        "getQuestionTotalNumbers",
        "getQuestionById",
        "getCommonContentById",
      ]),
      validator: null,
      show: true,
      QuestionTypes: values(QUESTION_TYPE),
      QuestionCategories: [],
      editedItem: {},
      qId: null,
      questionTotalNumbers: [],
      numberOfSetNoAndType: computed(() => {
        let questionTotalNumber = data.questionTotalNumbers.find(
          (q) =>
            q.setNo === data.editedItem.setNo && q.type === data.editedItem.type
        );
        if (!questionTotalNumber) return "";
        let result = " / ";
        switch (data.editedItem.type) {
          case QUESTION_TYPE.Reading:
            result += "45";
            break;
          case QUESTION_TYPE.Maths:
            result += "40";
            break;
          case QUESTION_TYPE.ThinkingSkills:
            result += "40";
            break;
        }
        return questionTotalNumber.totalNumber + result;
      }),

      formTitle: computed(() =>
        props.questionId === 0 ? "New Question" : "Edit Question"
      ),

      editorKey: 0,
      commonContent: "",
      commonContentEditorKey: 0,

      quickContents: [
        "Which figure comes next in this sequence?",
        "Which figure is the odd one out?",
        "Which word has a different meaning to the other three?",
        "Choose the word that does not belong in this group of words with similar meanings.",
        "The word XXX is most nearly the opposite of:",
        "XXX is most opposite to",
        "The word XXX is most similar in meaning to",
        "Change one letter in XXX to make a word meaning.",
        "Choose the next number for this sequence.",
        "Find the number that should replace the question mark.",
        "Each set of four numbers follows the same rule. Find the missing number",
        "These number groups follow the same rule. Choose the number to complete the last group.",
        "Which value best replaces the question mark?",
        "What will the next group of letters be in this pattern?",
      ],

      quickAnswers: [
        "True;False;Cannot say",
        "True;Probably True;Insufficient Data;Probably False;False",
        "Conclusion follows;Conclusion does not follow",
        "Assumption made;Assumption not made",
        "Argument strong;Argument weak",
        "Only argument I is strong;Only argument II is strong;Either I or II is strong;Neither I nor II is strong;Both I and II are strong",
        "1 only;2 only;3 only;1 and 2 only;1 and 3 only;None of them",
        "I only;II only;II and III only;None of the statements is a known fact.",
        "II only;I and III only;II and III only;None of the statements is a known fact",
        "Only assumption I is implicit;Only assumption II is implicit;Either I or II is implicit;Neither I nor II is implicit;Both I and II are implicit",
        "None follows;Only I follows;Only I and II follow;Only II and III follow;All follow",
        "Only I follows;Only II follows;Either I or II follows;Neither I nor II follows;Both I and II follow",
        "A;B;C;D",
      ],
      quickAnswer: "",
      SETNOS,
      theEditedIndex: null,
      theQuestions: null,
    });

    watch(
      () => data.setNo,
      () => {
        getTotalNumbers();
      }
    );

    onMounted(() => {
      setTimeout(() => {
        data.validator?.validate();
        data.validator?.reset();

        data.theStartSetNo = data.startSetNo;
        data.theEndSetNo = data.endSetNo;
      }, 1000);

      getTotalNumbers();
      data.qId = props.questionId;
      data.theEditedIndex = props.editedIndex;
      data.theQuestions = props.questions;
      getQuestion();
    });

    function setQuestionCategories() {
      if (data.editedItem.type === "Maths") {
        data.QuestionCategories = data.categories.filter(
          (c) => c.type.indexOf("MA") > -1
        );
      } else if (data.editedItem.type === "Reading") {
        data.QuestionCategories = data.categories.filter(
          (c) => c.type.indexOf("RD") > -1
        );
      } else {
        data.QuestionCategories = data.categories.filter(
          (c) => c.type.indexOf("TS") > -1
        );
      }
    }
    function onChangeQuestionType() {
      getTotalNumbers();
      setQuestionCategories();
    }
    async function getTotalNumbers() {
      data.questionTotalNumbers = await data.getQuestionTotalNumbers();
    }

    function gotoNext() {
      if (data.theQuestions && data.theEditedIndex >= 0) {
        data.theEditedIndex++;
        if (
          data.theEditedIndex >= 0 &&
          data.theEditedIndex < data.theQuestions.length
        )
          data.qId = data.theQuestions[data.theEditedIndex].id;
        else return;
      } else {
        data.qId++;
      }
      getQuestion();
    }

    function gotoPrevious() {
      if (data.theQuestions && data.theEditedIndex >= 0) {
        data.theEditedIndex--;
        if (
          data.theEditedIndex >= 0 &&
          data.theEditedIndex < data.theQuestions.length
        )
          data.qId = data.theQuestions[data.theEditedIndex].id;
        else return;
      } else {
        data.qId--;
      }
      getQuestion();
    }

    function getQuestion() {
      if (data.qId === 0) {
        data.editedItem = {};
        data.editedItem.type = data.questionType;
        data.editedItem.wrongQuestionOfChenyi = data.wrongQuestionOfChenyi;
        data.editedItem.newQuestionOfChenyi = data.newQuestionOfChenyi;
        data.editedItem.setNo = data.setNo;
        data.editedItem.source = data.source;
        data.editedItem.categoryId = data.questionCategoryId;
        setQuestionCategories();
      } else if (data.qId > 0) {
        data
          .getQuestionById({ id: data.qId })
          .then((res) => {
            if (res && res.length >= 1) {
              data.editedItem = res[0];
              data.editedItem.wrongQuestionOfChenyi =
                data.editedItem.wrongQuestionOfChenyi == 1;
              data.commonContent = data.editedItem.commonContent;
              data.editorKey++;
              data.commonContentEditorKey++;
              setQuestionCategories();
            }
          })
          .catch((e) => {
            data.setErrorMessage(e.response ? e.response.data : e.message);
          })
          .finally(() => {
            data.validator?.validate();
            data.validator?.reset();
          });
      }
    }

    function onSelectQuickContent() {
      data.editorKey++;
    }

    function onSelectQuickAnswer() {
      let array = data.quickAnswer.split(";");
      if (array.length > 0) data.editedItem.answerA = array[0];
      if (array.length > 1) data.editedItem.answerB = array[1];
      if (array.length > 2) data.editedItem.answerC = array[2];
      if (array.length > 3) data.editedItem.answerD = array[3];
      if (array.length > 4) data.editedItem.answerE = array[4];

      data.editorKey++;
    }
    function onChangeSetNo() {
      data.setSetNo(data.editedItem.setNo);
    }
    function onChangeStartEndSetNo() {
      data.setStartEndSetNo({
        startSetNo: data.theStartSetNo,
        endSetNo: data.theEndSetNo,
      });
    }

    function setCommonContent() {
      data.commonContent = "";
      if (data.editedItem.commonContentId) {
        data
          .getCommonContentById({ id: data.editedItem.commonContentId })
          .then((res) => {
            if (res && res.length >= 1) {
              data.commonContent = res[0].content;
              data.commonContentEditorKey++;
            }
          })
          .catch((e) => {
            data.setErrorMessage(e.response ? e.response.data : e.message);
          });
      } else {
        data.commonContentEditorKey++;
      }
    }

    function onChangeCommonContentId() {
      setCommonContent();
      if (!data.editedItem.commonContentId) {
        increaseSetNo();
      }
    }
    function increaseSetNo() {
      data.addSetNo();
      setTimeout(() => {
        data.editedItem.setNo = data.setNo;
        data.editedItem = Object.assign({}, data.editedItem);
      }, 500);
    }
    function saveAsNewCommonContent() {
      data
        .insertCommonContent({ content: data.commonContent })
        .then((res) => {
          data.editedItem.commonContentId = res.insertId;
          increaseSetNo();
        })
        .catch((e) => {
          data.setErrorMessage(e.response ? e.response.data : e.message);
        });
    }

    function updateCommonContent(id) {
      data
        .updateCommonContent({ id, content: data.commonContent })
        .catch((e) => {
          data.setErrorMessage(e.response ? e.response.data : e.message);
        });
    }

    function deleteCommonContent(id) {
      data
        .deleteCommonContent({ id })
        .then(() => {
          data.commonContent = "";
          data.commonContentEditorKey++;
        })
        .catch((e) => {
          data.setErrorMessage(e.response ? e.response.data : e.message);
        });
    }

    function deleteItem(id) {
      root.$confirm("Are you sure you want to DELETE this item?").then(() => {
        data
          .deleteQuestion({ id })
          .then(() => {
            emit("hideDialog");
          })
          .catch((e) => {
            data.setErrorMessage(e.response ? e.response.data : e.message);
          });
      });
    }

    const save = () => {
      let postBody = data.editedItem;

      data.setQuestionParams({
        questionType: postBody.type,
        questionCategoryId: postBody.categoryId,
        wrongQuestionOfChenyi: postBody.wrongQuestionOfChenyi,
        newQuestionOfChenyi: postBody.newQuestionOfChenyi,
        source: postBody.source,
      });

      if (props.questionId === 0) {
        beforeInsertQuestion(postBody, false);
      } else {
        beforeUpdateQuestion(postBody);
      }
    };

    const beforeInsertQuestion = (postBody) => {
      data
        .insertQuestion(postBody)
        .then((res) => {
          data.qId = res.insertId + 1;
          data.editedItem.correctAnswer = "";
          data.editedItem.note = "";
          data.editedItem.content = "";
          data.editedItem.answerA = "";
          data.editedItem.answerB = "";
          data.editedItem.answerC = "";
          data.editedItem.answerD = "";
          data.editedItem.answerE = "";
          data.editedItem = Object.assign({}, data.editedItem);
          data.quickAnswer = "";
          data.editorKey++;

          if (!data.editedItem.commonContentId) {
            increaseSetNo();
          }
        })
        .catch((e) => {
          data.setErrorMessage(e.response ? e.response.data : e.message);
        });
    };

    const beforeUpdateQuestion = (postBody) => {
      postBody.updateAll = true;
      data
        .updateQuestion(postBody)
        .then(() => {
          data.validator?.validate();
          data.validator?.reset();
        })
        .catch((e) => {
          data.setErrorMessage(e.response ? e.response.data : e.message);
        });
    };

    return {
      ...toRefs(data),
      save,
      deleteItem,
      saveAsNewCommonContent,
      updateCommonContent,
      deleteCommonContent,
      onChangeCommonContentId,
      onSelectQuickContent,
      onSelectQuickAnswer,
      onChangeSetNo,
      onChangeStartEndSetNo,
      onChangeQuestionType,
      gotoNext,
      gotoPrevious,
    };
  },
};
</script>
