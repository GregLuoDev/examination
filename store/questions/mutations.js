import { filter, find, propEq, difference } from "ramda";
import moment from "moment";
import axios from "axios";

export default {
  setParametersOfGetQuestions(state, parametersOfGetQuestions) {
    state.parametersOfGetQuestions = parametersOfGetQuestions;
  },

  setCreditHistories(state, creditHistories) {
    state.creditHistories = creditHistories;
  },

  setCategories(state, categories) {
    state.categories = categories;
  },

  setShowPaymentForm(state, showPaymentForm) {
    state.showPaymentForm = showPaymentForm;
  },
  setStartEndSetNo(state, { startSetNo, endSetNo }) {
    state.startSetNo = startSetNo;
    state.endSetNo = endSetNo;
  },
  setSetNo(state, setNo) {
    state.setNo = setNo;
  },
  addSetNo(state) {
    state.setNo++;
    if (state.setNo > state.endSetNo) state.setNo = state.startSetNo;
  },
  setRandomOrder(state) {
    state.randomOrder++;
    if (state.randomOrder > 5) state.randomOrder = 1;
  },

  setQuestionParams(
    state,
    {
      questionType,
      questionCategoryId,
      wrongQuestionOfChenyi,
      newQuestionOfChenyi,
      source,
    }
  ) {
    state.questionType = questionType;
    state.questionCategoryId = questionCategoryId;
    state.wrongQuestionOfChenyi = wrongQuestionOfChenyi;
    state.newQuestionOfChenyi = newQuestionOfChenyi;
    state.source = source;
  },

  setLoading(state, loading) {
    state.loading = loading;
  },

  setFocusedRoomId(state, focusedRoomId) {
    state.focusedRoomId = focusedRoomId;
  },
  setSelectedHeadersValue(state, selectedHeadersValue) {
    state.selectedHeadersValue = selectedHeadersValue;
  },

  setQuestionListTableKey(state) {
    state.questionListTableKey += 1;
  },

  setSearchText(state, searchText) {
    state.s_searchText = searchText;
  },

  setIsLinkedOrder(state, isLinkedOrder) {
    state.isLinkedOrder = isLinkedOrder;
  },
  setIsLinkedSubcon(state, isLinkedSubcon) {
    state.isLinkedSubcon = isLinkedSubcon;
  },

  setIsShowCurrent(state, isShowCurrent) {
    state.isShowCurrent = isShowCurrent;
  },
  setIsShowMilestone(state, isShowMilestone) {
    state.isShowMilestone = isShowMilestone;
  },
  setIsLinkedCalendar(state, isLinkedCalendar) {
    state.isLinkedCalendar = isLinkedCalendar;
  },

  setShowArchived(state, showArchived) {
    state.showArchived = showArchived;
  },
  setRoomToggle(state, s_roomToggle) {
    state.s_roomToggle = s_roomToggle;
  },
  setCurrentRoomId(state, currentRoomId) {
    state.currentRoomId = currentRoomId;
  },
  setSelectedRoomIdInCalender(state, selectedRoomIdInCalender) {
    state.selectedRoomIdInCalender = selectedRoomIdInCalender;
  },

  setExpandStatus(state, flag) {
    if (flag != undefined) state.isExpanded = flag;
    else state.isExpanded = !state.isExpanded;
  },
  setWindowSize(state, windowSize) {
    state.windowSize = windowSize;
  },

  setNamesOfRooms(state, { names }) {
    state.namesOfRooms = names;
  },

  setOptionsInParts(state, { categories, subCategories, brands }) {
    state.categoriesOfParts = categories;
    state.subCategories = subCategories;
    state.brands = brands;
  },

  setOptionsInPeople(state, { categories, suburbs }) {
    state.categoriesOfPeople = categories;
    state.suburbs = suburbs;
  },

  getOptionsInDocuments(state, fileTypes) {
    state.fileTypes = fileTypes;
  },

  setQuestions(state, questions) {
    state.questions = questions;

    state.quotationOrderTableKey++;
    state.quotationSubconTableKey++;
    //state.questionCalendarKey++;
  },
  setCommonContents(state, commonContents) {
    state.commonContents = commonContents;
  },
  setUserQuestions_CorrectNumber(state, userQuestions_CorrectNumber) {
    state.userQuestions_CorrectNumber = userQuestions_CorrectNumber;
  },

  setQuestionById(state, questionId) {
    if (questionId) {
      state.question = find(propEq("id", Number(questionId)), state.questions);
    } else state.question = null;
  },

  setPeople(state, people) {
    state.people = people;
    state.user = find(propEq("id", state.user?.id), state.people);
  },
  setUser(state, user) {
    state.user = user;
    if (user && user.token) {
      axios.defaults.headers.common["Authorization"] = user.token;
    }
  },
  setUserById(state, userId) {
    if (userId) {
      state.user = find(propEq("id", Number(userId)), state.people);
    } else state.user = null;
  },
  getPerson(state, id) {
    state.person = find(propEq("id", Number(id)), state.people);
  },

  setNotes(state, notes) {
    state.notes = notes;
  },

  setFileList(state, fileList) {
    state.fileList = fileList;
  },

  setCurrentLocation(state, currentLocation) {
    state.currentLocation = currentLocation;
  },
  setMessages(state, messages) {
    let messagesIsNotRead = filter(
      (m) => !m.isRead && m.toId === state.user.id,
      messages
    );

    let newMessages = difference(messagesIsNotRead, state.messages);
    //colors: ["warning", "error", "info", "success"]
    if (newMessages.length > 0) {
      let newSnack = newMessages.map((m, i) => {
        let msg = newMessages[i].text;

        if (newMessages[i].fromName) msg = newMessages[i].fromName + ": " + msg;
        if (newMessages[i].setNo && newMessages[i].type) {
          msg =
            "【TT" +
            newMessages[i].setNo +
            "-" +
            newMessages[i].type +
            "】 " +
            msg;
        }
        return {
          id: newMessages[i].id, //moment().format("YYYY-MM-DD_HH-mm-ss"),
          color: "primary",
          messageId: newMessages[i].id,
          message: msg,
        };
      });

      state.SnackItems.push(...newSnack);
      state.messageTableKey++;
    }

    state.messages = messages;
  },

  setErrorMessage(state, text) {
    console.log(text);
    state.SnackItems.push({
      id: moment().format("YYYY-MM-DD_HH-mm-ss-SSS"),
      color: "error",
      message: text,
    });

    if (text === "Unauthorized") {
      state.user = null;
      this.$router.push("/login");
    }
  },
  setInfoMessage(state, text) {
    state.SnackItems.push({
      id: moment().format("YYYY-MM-DD_HH-mm-ss"),
      color: "success",
      message: text,
    });
  },
  clearSnack(state) {
    state.SnackItems = [];
  },

  setInvoices(state, invoices) {
    state.invoices = invoices;
  },
};
