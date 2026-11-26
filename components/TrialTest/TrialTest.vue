<template>
  <div :class="$vuetify.breakpoint.mobile ? '' : 'pa-4'">
    <QuestionDialog
      v-if="showDialog"
      :question-id="item.id"
      @hideDialog="showDialog = false"
    />

    <span v-if="loadingFinished">
      <span v-if="completedQuestions.length == 0">
        <v-container>
          <v-alert outlined type="success" prominent border="left">
            You have no any wrong questions of this category
          </v-alert>
        </v-container>
      </span>
      <span v-else>
        <v-card
          v-if="completedQuestions.length > 0"
          :key="completedQuestionsSheetKey"
          :elevation="4"
        >
          <v-card-text>
            <v-row align="center" justify="center">
              <v-col cols="12" :sm="isRedoAll ? 2 : 3">
                <span class="text-h5">{{ title }}</span>
                <v-combobox
                  v-if="userPermission.canEditAll"
                  v-model="searchText"
                  dense
                  clearable
                  :items="SourceList"
                  label="Source"
                  height="25px"
                  hide-details
                  @change="onChangeSearchText"
                ></v-combobox>
              </v-col>

              <v-col cols="12" :sm="isRedoAll ? 7 : 5">
                <v-progress-linear
                  v-if="!isRedo"
                  :value="timeLeftPercent"
                  height="18"
                  :color="timeLeftColor"
                  class="mb-1"
                >
                  <span class="white--text text-body-1"
                    >Time Left: {{ timeLeft }} ({{
                      Math.ceil(timeLeftPercent)
                    }}%)</span
                  >
                </v-progress-linear>
                <v-progress-linear
                  :value="questionLeftPercent"
                  :disabled="true"
                  :color="questionLeftColor"
                  height="18"
                >
                  <span class="white--text text-body-1"
                    >Question Left: {{ questionLeft }} ({{
                      Math.ceil(questionLeftPercent)
                    }}%)</span
                  >
                </v-progress-linear>
              </v-col>
              <v-col cols="6" :sm="isRedoAll ? 3 : 2">
                <v-btn
                  rounded
                  color="secondary"
                  :disabled="isReviewMode"
                  @click="confirmReview"
                >
                  Finish & Review
                </v-btn>
              </v-col>
              <v-col v-if="!isRedoAll" cols="6" sm="2" align="right">
                <v-btn
                  rounded
                  color="error"
                  style="float: right"
                  @click="confirmQuit"
                >
                  <v-icon>mdi-close</v-icon>Quit
                </v-btn>
              </v-col>
            </v-row>
            <hr />

            <v-row>
              <v-col
                cols="12"
                :sm="
                  isReviewMode && ttSetNo
                    ? ttType == QUESTION_TYPE.Reading
                      ? 6
                      : 4
                    : 12
                "
              >
                <div
                  v-for="(item, i) in completedQuestions"
                  :key="i"
                  class="d-inline-block ma-2 text-center"
                >
                  <v-badge
                    :content="
                      messagesCount &&
                      messagesCount[item.id] &&
                      messagesCount[item.id].filter(
                        (m) => !m.isRead && user && m.toId === user.id
                      ).length > 0
                        ? 'ℹ'
                        : null
                    "
                    :value="
                      !!(
                        messagesCount &&
                        messagesCount[item.id] &&
                        messagesCount[item.id].filter(
                          (m) => !m.isRead && m.toId === user.id
                        ).length > 0
                      )
                    "
                    offset-x="8"
                    color="green"
                    overlap
                  >
                    <v-sheet
                      rounded
                      :elevation="
                        item.id == currentCompletedQuestion.id ? 10 : 0
                      "
                      :width="item.id == currentCompletedQuestion.id ? 40 : 30"
                      style="cursor: pointer"
                      :color="
                        !item.selectedAnswer
                          ? 'white'
                          : isReviewMode &&
                            item.selectedAnswer != item.correctAnswer
                          ? 'orange lighten-2'
                          : 'grey lighten-2'
                      "
                      @click="gotoItem(i)"
                    >
                      {{ i + 1 }}
                    </v-sheet>
                  </v-badge>
                </div>
                <v-chip v-if="score" color="info" x-large label outlined>
                  Your score: {{ score }}
                </v-chip>
              </v-col>

              <v-col
                v-if="isReviewMode && ttSetNo"
                cols="12"
                :sm="ttType == QUESTION_TYPE.Reading ? 6 : 8"
              >
                <TTReport :tt-set-no="ttSetNo" :tt-type="ttType" />
              </v-col>
            </v-row>
          </v-card-text>
        </v-card>

        <v-btn
          v-show="hasPrevious"
          text
          rounded
          x-large
          bottom
          left
          fixed
          style="margin-bottom: 80px; z-index: 1; padding: 0; left: -10px"
          color="success"
          @click="gotoPrevious"
        >
          <v-icon>mdi-arrow-left-bold-circle</v-icon>Prev.
        </v-btn>
        <v-btn
          v-show="hasNext"
          text
          rounded
          x-large
          bottom
          right
          fixed
          style="margin-bottom: 80px; z-index: 1; padding: 0; right: -10px"
          color="success"
          @click="gotoNext"
        >
          Next<v-icon>mdi-arrow-right-bold-circle</v-icon>
        </v-btn>

        <transition name="page" mode="out-in">
          <div v-if="show && item" id="questionForm" class="mt-4">
            <v-row dense>
              <v-col cols="12">
                <v-card :elevation="4">
                  <v-card-title>
                    <span class="text-h5">No. {{ itemNumber + 1 }}</span>
                    <v-spacer />
                    <span class="text-caption">
                      Category: {{ item.category }}
                    </span>
                  </v-card-title>

                  <v-card-text>
                    <v-form v-if="item">
                      <v-row v-if="item.commonContent" dense>
                        <v-col cols="12" sm="12">
                          <!-- <div class="text-h6" v-html="item.commonContent" /> -->
                          <Editor
                            :key="editorKey"
                            v-model="item.commonContent"
                            :hide-bar="true"
                            :editable="false"
                          />
                        </v-col>
                      </v-row>
                      <v-row v-if="!item.commonContent" dense>
                        <v-col cols="12">
                          <!-- <div  class="text-h6" v-html="item.content" /> -->
                          <Editor
                            :key="editorKey"
                            v-model="item.content"
                            :hide-bar="true"
                            :editable="false"
                          />
                        </v-col>
                      </v-row>
                    </v-form>
                  </v-card-text>
                </v-card>
              </v-col>

              <v-col cols="12">
                <v-card :elevation="4" class="answer-section">
                  <v-card-text>
                    <v-row v-if="item.commonContent" dense>
                      <v-col cols="12">
                        <!-- <div  class="text-h6" v-html="item.content" /> -->
                        <Editor
                          :key="editorKey"
                          v-model="item.content"
                          :hide-bar="true"
                          :editable="false"
                        />
                      </v-col>
                    </v-row>

                    <hr v-if="item.commonContent" />

                    <v-radio-group
                      v-if="randomOrder === 1"
                      v-model="selectedAnswer"
                      style="margin-top: 0"
                      dense
                    >
                      <v-row dense>
                        <v-col
                          v-if="item.answerB"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'B' &&
                              currentCompletedQuestion.correctAnswer != 'B',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'B',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="B">
                            <template #label>
                              <div class="text-h6" v-html="item.answerB" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'B' &&
                                  currentCompletedQuestion.correctAnswer != 'B'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'B'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>
                        <v-col
                          v-if="item.answerC"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'C' &&
                              currentCompletedQuestion.correctAnswer != 'C',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'C',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="C">
                            <template #label>
                              <div class="text-h6" v-html="item.answerC" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'C' &&
                                  currentCompletedQuestion.correctAnswer != 'C'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'C'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>
                        <v-col
                          v-if="item.answerD"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'D' &&
                              currentCompletedQuestion.correctAnswer != 'D',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'D',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="D">
                            <template #label>
                              <div class="text-h6" v-html="item.answerD" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'D' &&
                                  currentCompletedQuestion.correctAnswer != 'D'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'D'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>

                        <v-col
                          v-if="item.answerA"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'A' &&
                              currentCompletedQuestion.correctAnswer != 'A',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'A',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="A">
                            <template #label>
                              <div class="text-h6" v-html="item.answerA" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'A' &&
                                  currentCompletedQuestion.correctAnswer != 'A'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'A'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>
                        <v-col
                          v-if="item.answerE"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'E' &&
                              currentCompletedQuestion.correctAnswer != 'E',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'E',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="E">
                            <template #label>
                              <div class="text-h6" v-html="item.answerE" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'E' &&
                                  currentCompletedQuestion.correctAnswer != 'E'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'E'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>
                      </v-row>
                    </v-radio-group>

                    <v-radio-group
                      v-else-if="randomOrder === 2"
                      v-model="selectedAnswer"
                      dense
                      style="margin-top: 0"
                    >
                      <v-row dense>
                        <v-col
                          v-if="item.answerC"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'C' &&
                              currentCompletedQuestion.correctAnswer != 'C',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'C',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="C">
                            <template #label>
                              <div class="text-h6" v-html="item.answerC" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'C' &&
                                  currentCompletedQuestion.correctAnswer != 'C'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'C'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>
                        <v-col
                          v-if="item.answerD"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'D' &&
                              currentCompletedQuestion.correctAnswer != 'D',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'D',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="D">
                            <template #label>
                              <div class="text-h6" v-html="item.answerD" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'D' &&
                                  currentCompletedQuestion.correctAnswer != 'D'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'D'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>

                        <v-col
                          v-if="item.answerA"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'A' &&
                              currentCompletedQuestion.correctAnswer != 'A',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'A',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="A">
                            <template #label>
                              <div class="text-h6" v-html="item.answerA" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'A' &&
                                  currentCompletedQuestion.correctAnswer != 'A'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'A'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>
                        <v-col
                          v-if="item.answerB"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'B' &&
                              currentCompletedQuestion.correctAnswer != 'B',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'B',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="B">
                            <template #label>
                              <div class="text-h6" v-html="item.answerB" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'B' &&
                                  currentCompletedQuestion.correctAnswer != 'B'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'B'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>

                        <v-col
                          v-if="item.answerE"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'E' &&
                              currentCompletedQuestion.correctAnswer != 'E',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'E',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="E">
                            <template #label>
                              <div class="text-h6" v-html="item.answerE" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'E' &&
                                  currentCompletedQuestion.correctAnswer != 'E'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'E'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>
                      </v-row>
                    </v-radio-group>

                    <v-radio-group
                      v-else-if="randomOrder === 3"
                      v-model="selectedAnswer"
                      dense
                      style="margin-top: 0"
                    >
                      <v-row dense>
                        <v-col
                          v-if="item.answerD"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'D' &&
                              currentCompletedQuestion.correctAnswer != 'D',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'D',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="D">
                            <template #label>
                              <div class="text-h6" v-html="item.answerD" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'D' &&
                                  currentCompletedQuestion.correctAnswer != 'D'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'D'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>

                        <v-col
                          v-if="item.answerA"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'A' &&
                              currentCompletedQuestion.correctAnswer != 'A',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'A',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="A">
                            <template #label>
                              <div class="text-h6" v-html="item.answerA" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'A' &&
                                  currentCompletedQuestion.correctAnswer != 'A'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'A'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>
                        <v-col
                          v-if="item.answerB"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'B' &&
                              currentCompletedQuestion.correctAnswer != 'B',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'B',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="B">
                            <template #label>
                              <div class="text-h6" v-html="item.answerB" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'B' &&
                                  currentCompletedQuestion.correctAnswer != 'B'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'B'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>
                        <v-col
                          v-if="item.answerC"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'C' &&
                              currentCompletedQuestion.correctAnswer != 'C',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'C',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="C">
                            <template #label>
                              <div class="text-h6" v-html="item.answerC" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'C' &&
                                  currentCompletedQuestion.correctAnswer != 'C'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'C'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>
                        <v-col
                          v-if="item.answerE"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'E' &&
                              currentCompletedQuestion.correctAnswer != 'E',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'E',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="E">
                            <template #label>
                              <div class="text-h6" v-html="item.answerE" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'E' &&
                                  currentCompletedQuestion.correctAnswer != 'E'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'E'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>
                      </v-row>
                    </v-radio-group>

                    <v-radio-group
                      v-else-if="randomOrder === 4"
                      v-model="selectedAnswer"
                      dense
                      style="margin-top: 0"
                    >
                      <v-row dense>
                        <v-col
                          v-if="item.answerB"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'B' &&
                              currentCompletedQuestion.correctAnswer != 'B',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'B',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="B">
                            <template #label>
                              <div class="text-h6" v-html="item.answerB" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'B' &&
                                  currentCompletedQuestion.correctAnswer != 'B'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'B'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>
                        <v-col
                          v-if="item.answerD"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'D' &&
                              currentCompletedQuestion.correctAnswer != 'D',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'D',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="D">
                            <template #label>
                              <div class="text-h6" v-html="item.answerD" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'D' &&
                                  currentCompletedQuestion.correctAnswer != 'D'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'D'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>

                        <v-col
                          v-if="item.answerA"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'A' &&
                              currentCompletedQuestion.correctAnswer != 'A',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'A',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="A">
                            <template #label>
                              <div class="text-h6" v-html="item.answerA" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'A' &&
                                  currentCompletedQuestion.correctAnswer != 'A'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'A'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>
                        <v-col
                          v-if="item.answerC"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'C' &&
                              currentCompletedQuestion.correctAnswer != 'C',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'C',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="C">
                            <template #label>
                              <div class="text-h6" v-html="item.answerC" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'C' &&
                                  currentCompletedQuestion.correctAnswer != 'C'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'C'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>

                        <v-col
                          v-if="item.answerE"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'E' &&
                              currentCompletedQuestion.correctAnswer != 'E',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'E',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="E">
                            <template #label>
                              <div class="text-h6" v-html="item.answerE" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'E' &&
                                  currentCompletedQuestion.correctAnswer != 'E'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'E'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>
                      </v-row>
                    </v-radio-group>

                    <v-radio-group
                      v-else
                      v-model="selectedAnswer"
                      dense
                      style="margin-top: 0"
                    >
                      <v-row dense>
                        <v-col
                          v-if="item.answerA"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'A' &&
                              currentCompletedQuestion.correctAnswer != 'A',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'A',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="A">
                            <template #label>
                              <div class="text-h6" v-html="item.answerA" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'A' &&
                                  currentCompletedQuestion.correctAnswer != 'A'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'A'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>
                        <v-col
                          v-if="item.answerC"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'C' &&
                              currentCompletedQuestion.correctAnswer != 'C',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'C',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="C">
                            <template #label>
                              <div class="text-h6" v-html="item.answerC" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'C' &&
                                  currentCompletedQuestion.correctAnswer != 'C'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'C'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>
                        <v-col
                          v-if="item.answerB"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'B' &&
                              currentCompletedQuestion.correctAnswer != 'B',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'B',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="B">
                            <template #label>
                              <div class="text-h6" v-html="item.answerB" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'B' &&
                                  currentCompletedQuestion.correctAnswer != 'B'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'B'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>

                        <v-col
                          v-if="item.answerD"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'D' &&
                              currentCompletedQuestion.correctAnswer != 'D',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'D',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="D">
                            <template #label>
                              <div class="text-h6" v-html="item.answerD" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'D' &&
                                  currentCompletedQuestion.correctAnswer != 'D'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'D'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>
                        <v-col
                          v-if="item.answerE"
                          cols="12"
                          :class="{
                            'wrong-answer':
                              isReviewMode &&
                              currentCompletedQuestion.selectedAnswer == 'E' &&
                              currentCompletedQuestion.correctAnswer != 'E',
                            'correct-answer':
                              showExplanation &&
                              currentCompletedQuestion.correctAnswer == 'E',
                          }"
                        >
                          <v-radio :disabled="isReviewMode" value="E">
                            <template #label>
                              <div class="text-h6" v-html="item.answerE" />
                              <span
                                v-if="
                                  isReviewMode &&
                                  currentCompletedQuestion.selectedAnswer ==
                                    'E' &&
                                  currentCompletedQuestion.correctAnswer != 'E'
                                "
                              >
                                ❌
                              </span>
                              <span
                                v-if="
                                  showExplanation &&
                                  currentCompletedQuestion.correctAnswer == 'E'
                                "
                              >
                                ✔
                              </span>
                            </template>
                          </v-radio>
                        </v-col>
                      </v-row>
                    </v-radio-group>

                    <v-row v-if="isReviewMode" dense>
                      <v-col v-if="showSolutionButton" cols="12">
                        <v-btn
                          rounded
                          color="secondary"
                          @click="showExplanation = true"
                        >
                          Solution
                        </v-btn>
                        <v-btn
                          v-if="showMoreSimilarQuestions"
                          rounded
                          outlined
                          color="secondary"
                          @click="onClickMoreSimilarQuestions(item.categoryId)"
                        >
                          More Similar Questions
                        </v-btn>
                      </v-col>
                      <v-col v-if="item.note" cols="12">
                        <div
                          v-if="showExplanation"
                          class="text-h5"
                          v-html="item.note"
                        />
                      </v-col>
                    </v-row>

                    <v-row dense>
                      <v-col cols="10" class="text-caption font-weight-thin">
                        Id: {{ uuid }}{{ item.id }}
                      </v-col>

                      <v-col v-if="userPermission.canEditAll" cols="2">
                        <v-icon style="float: right" @click.stop="editQuestion"
                          >mdi-pencil
                        </v-icon>
                      </v-col>
                    </v-row>
                    <v-row v-if="userPermission.canEditAll" dense>
                      <v-col cols="4"> {{ item.source }} </v-col>
                      <v-col cols="6">
                        {{ item.type }}-{{ item.category }}
                      </v-col>
                      <v-col cols="2"> SetNo:{{ item.setNo }} </v-col>
                    </v-row>
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
          </div>
        </transition>
      </span>
    </span>
  </div>
</template>

<script>
import {
  toRefs,
  reactive,
  computed,
  onMounted,
  watch,
} from "@vue/composition-api";
import { createNamespacedHelpers } from "vuex-composition-helpers";
const {
  useActions,
  useMutations,
  useGetters,
  useState,
} = createNamespacedHelpers("questions"); // specific module name
import moment from "moment";
import useKeydown from "@/composables/useKeydown";
import useInterval from "@/composables/useInterval";
import {
  uniq,
  pluck,
  filter,
  clone,
  isEmpty,
  propEq,
  find,
  groupBy,
} from "ramda";
import axios from "axios";
import { QUESTION_TYPE } from "../Shared/ConstantItems.js";

export default {
  components: {
    Editor: () => import("@/components/Editor/Editor"),
    QuestionDialog: () => import("@/components/Question/QuestionDialog"),
    PeopleAutocomplete: () => import("@/components/Shared/PeopleAutocomplete"),
    TTReport: () => import("@/components/TrialTest/TTReport"),
  },

  props: {
    questions: { type: Array, required: true },
    commonContents: { type: Array, required: true },
    ttType: {
      required: true,
      validator: (prop) => typeof prop === "string" || prop === null,
    },
    ttSetNo: {
      required: true,
      validator: (prop) => typeof prop === "number" || prop === null,
    },
    isRedo: { type: Boolean, required: true },
    loadingFinished: { type: Boolean, required: true },
  },

  setup(props, { root, emit }) {
    let startInterval;
    let stopInterval;
    const [start, stop] = useInterval(
      () => {
        if (data.isReviewMode || !data.isTesting) {
          stopInterval();
        }
        if (data.isTesting) {
          setBarPercentage();
        }
      },
      { delay: 2000 }
    );
    startInterval = start;
    stopInterval = stop;

    useKeydown([
      {
        key: "ArrowRight",
        fn: () => {
          if (data.hasNext) gotoNext();
        },
      },
      {
        key: "ArrowLeft",
        fn: () => {
          if (data.hasPrevious) gotoPrevious();
        },
      },
      {
        key: "1",
        fn: () => {
          setSelectedAnswerByKeydown(1);
        },
      },
      {
        key: "2",
        fn: () => {
          setSelectedAnswerByKeydown(2);
        },
      },
      {
        key: "3",
        fn: () => {
          setSelectedAnswerByKeydown(3);
        },
      },
      {
        key: "4",
        fn: () => {
          setSelectedAnswerByKeydown(4);
        },
      },
      {
        key: "5",
        fn: () => {
          setSelectedAnswerByKeydown(5);
        },
      },
    ]);

    const data = reactive({
      QUESTION_TYPE,
      user: computed(() => root.$store.state.questions.user),
      messages: computed(() => root.$store.state.questions.messages),
      messagesCount: computed(() => {
        let result = groupBy((message) => {
          return message.questionId;
        }, data.messages);

        if (isEmpty(result)) return [];
        else return result;
      }),
      replyToId: null,
      toIds: null,
      message: "",
      messageRules: [(v) => v.length <= 450 || "Max 450 characters"],

      SourceList: [],

      ...useState(["randomOrder", "people"]),
      ...useGetters(["userPermission", "canDoTrialTest"]),
      ...useMutations(["setErrorMessage", "setLoading", "setShowPaymentForm"]),
      ...useActions([
        "insertUpdateUserQuestion",
        "insertUpdateUserQuestionSet",
        "updateQuestion",
        "insertMessage",
        "updateMessage_isRead",
      ]),

      selectedAnswer: "",
      item: null,
      theQuestions: [],
      completedQuestions: [],
      completedQuestionsSheetKey: 0,
      editorKey: 0,
      currentCompletedQuestion: {},
      itemNumber: -1,
      isReviewMode: false,
      isTesting: false,
      score: null,

      showExplanation: false,
      showSolutionButton: false,
      title: computed(() => {
        if (root.$vuetify.breakpoint.mobile) {
          return props.ttSetNo
            ? `TT ${props.ttSetNo < 10 ? "0" + props.ttSetNo : props.ttSetNo} ${
                props.ttType
              }`
            : "Redo";
        } else {
          return props.ttSetNo
            ? `Trial Test ${
                props.ttSetNo < 10 ? "0" + props.ttSetNo : props.ttSetNo
              } ${props.ttType}`
            : "Redo";
        }
      }),
      showMoreSimilarQuestions: computed(() => !!props.ttSetNo),
      isRedoAll: computed(() => props.isRedo && props.ttType && !props.ttSetNo),
      showDialog: false,
      show: true,
      timeLeftPercent: null,
      timeLeft: null,
      timeLeftColor: "secondary",
      questionLeftPercent: null,
      questionLeft: null,
      questionLeftColor: "secondary",

      startTime: null,
      searchText: "",
      solutionButtonTimer: null,

      hasNext: computed(() => {
        if (data.isReviewMode) {
          return data.completedQuestions &&
            data.completedQuestions.length > data.itemNumber + 1
            ? true
            : false;
        } else {
          return data.theQuestions &&
            data.theQuestions.length > data.itemNumber + 1
            ? true
            : false;
        }
      }),
      hasPrevious: computed(() => (data.itemNumber > 0 ? true : false)),

      isWrongAnswer: computed(() => {
        if (
          data.currentCompletedQuestion &&
          data.currentCompletedQuestion.correctAnswer !=
            data.currentCompletedQuestion.selectedAnswer
        ) {
          return true;
        }

        return false;
      }),

      uuid: null,
    });

    watch(
      () => data.selectedAnswer,
      () => {
        updateCompletedQuestions();
      }
    );
    watch(
      () => data.itemNumber,
      () => {
        setItem();
      }
    );

    watch(
      () => props.loadingFinished,
      () => {
        data.theQuestions = props.questions;
        init();
      }
    );

    onMounted(() => {
      data.setLoading(true);
      data.theQuestions = props.questions;
      init();

      if (data.userPermission.canEditAll === false) {
        // PREVENT CONTEXT MENU FROM OPENING
        document.addEventListener(
          "contextmenu",
          function (evt) {
            evt.preventDefault();
          },
          false
        );

        // PREVENT CLIPBOARD COPYING
        document.addEventListener(
          "copy",
          function (evt) {
            // Change the copied text if you want
            evt.clipboardData.setData(
              "text/plain",
              "Copying is not allowed on this webpage"
            );

            // Prevent the default copy action
            evt.preventDefault();
          },
          false
        );
      }
    });

    function updateMessage(id) {
      this.updateMessage_isRead({
        id: id,
      })
        .then(() => {})
        .catch((e) => {
          this.setErrorMessage(e.response ? e.response.data : e.message);
        });
    }
    function sendMessage() {
      if (data.userPermission.canEditAll) {
        data.toIds.forEach((toId) => {
          data
            .insertMessage({
              text: data.message,
              fromId: data.user.id,
              toId: data.userPermission.canEditAll ? toId : 1,
              questionId: data.item.id,
            })
            .then(() => {
              data.message = "";
            })
            .catch((e) => {
              this.setErrorMessage(e.response ? e.response.data : e.message);
            });
        });
      } else {
        data
          .insertMessage({
            text: data.message,
            fromId: data.user.id,
            toId: 1,
            questionId: data.item.id,
          })
          .then(() => {
            data.message = "";
          })
          .catch((e) => {
            this.setErrorMessage(e.response ? e.response.data : e.message);
          });
      }
    }

    function uuidv4() {
      return "xxxx".replace(/[xy]/g, function (c) {
        var r = (Math.random() * 16) | 0,
          v = c == "x" ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
    }

    function onChangeSearchText() {
      data.theQuestions = props.questions.filter((q) =>
        q.source?.includes(data.searchText)
      );

      if (data.theQuestions.length === 0) {
        data.theQuestions = props.questions;
      }
      init();
    }

    function onClickMoreSimilarQuestions(categoryId) {
      let routeData = this.$router.resolve({
        name: "redo",
        query: { type: props.ttType, category: categoryId },
      });
      window.open(routeData.href, "_blank");
    }

    function setSelectedAnswerByKeydown(key) {
      let orderMap = null;
      switch (data.randomOrder) {
        case 1:
          orderMap = { 1: "B", 2: "C", 3: "D", 4: "A", 5: "E", 6: "F" };
          break;
        case 2:
          orderMap = { 1: "C", 2: "D", 3: "A", 4: "B", 5: "E", 6: "F" };
          break;
        case 3:
          orderMap = { 1: "D", 2: "A", 3: "B", 4: "C", 5: "E", 6: "F" };
          break;
        case 4:
          orderMap = { 1: "B", 2: "D", 3: "A", 4: "C", 5: "E", 6: "F" };
          break;
        case 5:
          orderMap = { 1: "A", 2: "C", 3: "B", 4: "D", 5: "E", 6: "F" };
          break;
      }
      data.selectedAnswer = orderMap[key];
    }

    function init() {
      data.isTesting = true;
      data.startTime = moment(); //.format("YYYY-MM-DD_HH-mm-ss-SSS");
      data.timeLeft = 2400;
      data.questionLeft = data.theQuestions.length;

      data.completedQuestions = [];
      data.theQuestions.forEach((q) => {
        data.completedQuestions.push({
          id: q.id,
          correctAnswer: q.correctAnswer,
        });
      });

      if (data.theQuestions.length > 0) {
        data.itemNumber = 0;
        setItem();
      }
      if (props.loadingFinished) data.setLoading(false);
      setBarPercentage();
      startInterval();

      data.SourceList = uniq(
        filter((s) => !!s, pluck("source", props.questions))
      );
    }

    function setBarPercentage() {
      let duration = 0;
      if (!props.isRedo) {
        let now = moment(); //.format("YYYY-MM-DD_HH-mm-ss-SSS");
        duration = now.diff(data.startTime, "seconds");
      }
      data.timeLeft = 2400 - duration; //2400
      if (data.timeLeft <= 0) {
        stopInterval();

        if (!data.isReviewMode && data.isTesting) {
          review();
          const params = {
            title: "",
            text: "Time is up. Please review.",
            onConfirm: () => {},
            yesBtnText: "OK",
            noBtnText: "",
          };
          root.$confirmModal.show(params);
        }
      }
      data.timeLeftPercent = (100 * data.timeLeft) / 2400;
      data.timeLeft = moment.utc(data.timeLeft * 1000).format("mm:ss");

      let completedQuestions =
        data.completedQuestions.filter((q) => !!q.selectedAnswer) || [];

      data.questionLeft = data.theQuestions.length - completedQuestions.length;
      data.questionLeftPercent =
        (100 * data.questionLeft) / data.theQuestions.length;

      if (data.questionLeftPercent > data.timeLeftPercent + 2) {
        data.questionLeftColor = "orange";
      } else {
        data.questionLeftColor = "secondary";
      }
      if (data.timeLeftPercent < 1) {
        data.timeLeftColor = "red";
      } else if (data.timeLeftPercent < 5) {
        data.timeLeftColor = "orange";
      } else if (data.timeLeftPercent < 10) {
        data.timeLeftColor = "amber";
      }
    }

    function editQuestion() {
      data.showDialog = true;
    }

    function setIntervalShowSolutionBtn() {
      data.showSolutionButton = false;
      clearTimeout(data.solutionButtonTimer);
      if (data.isReviewMode) {
        if (
          data.currentCompletedQuestion.selectedAnswer ===
          data.currentCompletedQuestion.correctAnswer
        ) {
          data.showSolutionButton = true;
        } else {
          data.solutionButtonTimer = setTimeout(() => {
            data.showSolutionButton = true;
          }, 10000);
        }
      }
    }

    function setItem() {
      data.uuid = uuidv4();
      data.selectedAnswer = "";

      if (data.itemNumber == -1 || data.itemNumber >= data.theQuestions.length)
        return;

      data.showExplanation = false;
      data.item = Object.assign({}, data.theQuestions[data.itemNumber]);
      data.item.answerA = data.item.answerA?.replace("<p></p>", "");
      data.item.answerB = data.item.answerB?.replace("<p></p>", "");
      data.item.answerC = data.item.answerC?.replace("<p></p>", "");
      data.item.answerD = data.item.answerD?.replace("<p></p>", "");
      data.item.answerE = data.item.answerE?.replace("<p></p>", "");
      data.item.commonContent =
        props.commonContents.find((c) => c.id === data.item.commonContentId)
          ?.content || "";

      root.$nextTick(() => {
        data.editorKey++;
      });

      data.currentCompletedQuestion = data.completedQuestions.find((q) => {
        if (q && data.item) {
          return q.id === data.item.id;
        }
        return false;
      });

      data.selectedAnswer = data.currentCompletedQuestion.selectedAnswer;

      setIntervalShowSolutionBtn();
    }

    function confirmQuit() {
      if (data.isReviewMode) {
        stopInterval();
        data.isTesting = false;
        emit("closeTrialTest");
      } else {
        const params = {
          text: "Do you want to Quit without reviewing it?",
          onConfirm: () => {
            stopInterval();
            data.isTesting = false;
            emit("closeTrialTest");
          },

          yesBtnText: "Yes",
          noBtnText: "No",
        };
        root.$confirmModal.show(params);
      }
    }

    function confirmReview() {
      if (!checkPermission()) return;

      const params = {
        text: "Do you want to finish and review it?",
        onConfirm: () => {
          return review();
        },
      };
      root.$confirmModal.show(params);
    }

    async function review() {
      if (!checkPermission()) return;

      try {
        if (props.ttSetNo && props.ttType) {
          let postBody = {
            userId: data.user.id,
            setNo: props.ttSetNo,
            type: props.ttType,
            finished: 1,
            random: Math.random(),
          };

          await data.insertUpdateUserQuestionSet(postBody);
        }

        data.completedQuestions.forEach((q) => {
          if (!q.selectedAnswer) return;

          let postBody = {
            userId: data.user.id,
            questionId: q.id,
            userAnswer: q.selectedAnswer,
          };

          data.insertUpdateUserQuestion(postBody);

          postBody = {
            id: q.id,
            correctAnswerCount: q.correctAnswer === q.selectedAnswer ? 1 : 0,
            totalAnswerCount: 1,
          };

          data.updateQuestion(postBody);
        });

        let correctNumber =
          data.completedQuestions.filter(
            (q) => q.correctAnswer === q.selectedAnswer
          ).length || 0;
        let totalNumber = data.completedQuestions.length;
        let score = 0;

        score = ((100 * correctNumber) / totalNumber).toFixed(0);
        data.score = score + `%, ${correctNumber} out of ${totalNumber}`;
      } catch (e) {
        data.setErrorMessage(e.response ? e.response.data : e.message);
      } finally {
        data.isReviewMode = true;
        setIntervalShowSolutionBtn();
      }
    }

    function checkPermission() {
      let canDo = data.canDoTrialTest(props.ttSetNo);
      if (!canDo) {
        const params = {
          title: "",
          text: "Please buy this trial test first.",
          onConfirm: () => {
            data.setShowPaymentForm(true);
          },
          yesBtnText: "OK, I want to buy",
          noBtnText: "No",
        };
        root.$confirmModal.show(params);
      }
      return canDo;
    }

    async function gotoItem(itemNumber) {
      if (!checkPermission()) return;

      data.show = false;
      setTimeout(() => {
        data.show = true;
        data.itemNumber = itemNumber;
      }, 400);
    }
    async function gotoNext() {
      if (!checkPermission()) return;

      data.show = false;
      setTimeout(() => {
        data.show = true;
        data.itemNumber++;
      }, 400);
    }
    async function gotoPrevious() {
      if (!checkPermission()) return;

      data.show = false;
      setTimeout(() => {
        data.show = true;
        data.itemNumber--;
      }, 400);
    }

    async function updateCompletedQuestions() {
      if (data.isReviewMode) return;
      if (!data.selectedAnswer) return;

      let completedQuestion = data.completedQuestions.find(
        (q) => q.id === data.item.id
      );
      completedQuestion.selectedAnswer = data.selectedAnswer;
      data.completedQuestionsSheetKey++;
    }

    return {
      ...toRefs(data),
      gotoNext,
      gotoPrevious,
      gotoItem,
      confirmReview,
      confirmQuit,
      editQuestion,
      onChangeSearchText,
      onClickMoreSimilarQuestions,
      sendMessage,
      updateMessage,
    };
  },
};
</script>

<style lang="stylus">
#questionForm p, #questionForm label {
  color: rgba(0, 0, 0, 1)  !important
  z-index:3
  line-height: 1.5
}
#questionForm .theme--light.v-card > .v-card__text,  .theme--light.v-card .v-card__subtitle{
  margin-bottom: 0 !important
  color: rgba(0, 0, 0, 1)  !important
}

#questionForm table {
    border-collapse: collapse;
  }
#questionForm table,#questionForm td, #questionForm th {
    border: 2px solid grey;
}

#questionForm p {
  margin:0;
  padding: 10px 0 ;
}

#questionForm table p {
  margin:0;
  padding: 0 ;
}

.answer-section{
  border: 2px solid green !important
  position: -webkit-sticky
  position: sticky;
  top: 0px
}
</style>

<style lang="stylus">
#questionForm  .v-application p {
  margin-bottom: 0 !important
}
</style>
