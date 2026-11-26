import actions_question from "./action/question.js";
import actions_people from "./action/people.js";
import actions_message from "./action/message.js";
import actions_file from "./action/file.js";

export default {
  //Question
  insertUpdateUserQuestionSet({ dispatch }, postBody) {
    return actions_question.insertUpdateUserQuestionSet(dispatch, postBody);
  },
  getUserQuestionSets({ commit }, postBody) {
    return actions_question.getUserQuestionSets(commit, postBody);
  },

  updateCommonContent({ dispatch }, postBody) {
    return actions_question.updateCommonContent(dispatch, postBody);
  },
  deleteCommonContent({ dispatch }, postBody) {
    return actions_question.deleteCommonContent(dispatch, postBody);
  },
  insertCommonContent({ dispatch }, postBody) {
    return actions_question.insertCommonContent(dispatch, postBody);
  },
  getCommonContents({ commit, state }, postBody) {
    return actions_question.getCommonContents(commit, state, postBody);
  },

  getCommonContentById({ commit, state, dispatch }, postBody) {
    return actions_question.getCommonContentById(
      commit,
      state,
      dispatch,
      postBody
    );
  },

  insertQuestion({ dispatch }, postBody) {
    return actions_question.insertQuestion(dispatch, postBody);
  },
  updateQuestion({ state, dispatch }, postBody) {
    return actions_question.updateQuestion(state, dispatch, postBody);
  },
  deleteQuestion({ dispatch }, postBody) {
    return actions_question.deleteQuestion(dispatch, postBody);
  },
  getQuestions({ commit, state, dispatch }, postBody) {
    return actions_question.getQuestions(commit, state, dispatch, postBody);
  },
  getQuestionById({ commit, state, dispatch }, postBody) {
    return actions_question.getQuestionById(commit, state, dispatch, postBody);
  },

  getCategories({ commit, state, dispatch }, postBody) {
    return actions_question.getCategories(commit, state, dispatch, postBody);
  },

  insertUpdateUserQuestion({ dispatch }, postBody) {
    return actions_question.insertUpdateUserQuestion(dispatch, postBody);
  },
  getUserQuestions_CorrectNumber({ commit }, postBody) {
    return actions_question.getUserQuestions_CorrectNumber(commit, postBody);
  },
  getQuestionTotalNumbers({ commit }, postBody) {
    return actions_question.getQuestionTotalNumbers(commit, postBody);
  },

  //People
  insertCreditHistory({ dispatch }, postBody) {
    return actions_people.insertCreditHistory(dispatch, postBody);
  },
  getCreditHistories({ commit }, postBody) {
    return actions_people.getCreditHistories(commit, postBody);
  },
  deleteCreditHistory({ dispatch }, postBody) {
    return actions_people.deleteCreditHistory(dispatch, postBody);
  },

  insertPerson({ dispatch }, postBody) {
    return actions_people.insertPerson(dispatch, postBody);
  },
  updatePerson({ state, dispatch }, postBody) {
    return actions_people.updatePerson(state, dispatch, postBody);
  },

  deletePerson({ dispatch }, postBody) {
    return actions_people.deletePerson(dispatch, postBody);
  },
  getPeople({ commit, state, dispatch }) {
    return actions_people.getPeople(commit, state, dispatch);
  },

  setPassword({ dispatch }, postBody) {
    return actions_people.setPassword(dispatch, postBody);
  },
  checkPassword({ state }, body) {
    return actions_people.checkPassword(state, body);
  },
  checkRefNo({ state }, body) {
    return actions_people.checkRefNo(state, body);
  },
  getUser({ commit, dispatch }, body) {
    return actions_people.getUser(commit, dispatch, body);
  },
  getUserById({ commit, dispatch }, body) {
    return actions_people.getUserById(commit, dispatch, body);
  },
  getUserWithToken({ commit }, body) {
    return actions_people.getUserWithToken(commit, body);
  },

  //Message
  insertMessage({ state, dispatch }, postBody) {
    return actions_message.insertMessage(state, dispatch, postBody);
  },
  updateMessage_isRead({ dispatch }, postBody) {
    return actions_message.updateMessage_isRead(dispatch, postBody);
  },
  getMessages({ commit, dispatch }, body) {
    return actions_message.getMessages(commit, dispatch, body);
  },
  deleteMessage({ dispatch, state }, postBody) {
    return actions_message.deleteMessage(dispatch, state, postBody);
  },
  insertNotification_Order({ dispatch }, body) {
    return actions_message.insertNotification_Order(dispatch, body);
  },
  updateOrderTime({ state }, body) {
    return actions_message.updateOrderTime(state, body);
  },
  insertNotification_Quote({ dispatch, state }, body) {
    return actions_message.insertNotification_Quote(dispatch, state, body);
  },
  updateQuoteTime({ state }, body) {
    return actions_message.updateQuoteTime(state, body);
  },

  //File
  sendEmail({ state }, postBody) {
    return actions_file.sendEmail(state, postBody);
  },
  getFileList({ commit, state }, body) {
    return actions_file.getFileList(commit, state, body);
  },
  deleteFile({ dispatch }, postBody) {
    return actions_file.deleteFile(dispatch, postBody);
  },
};
