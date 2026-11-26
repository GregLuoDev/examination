import axios from "axios";
import { values, findIndex, propEq, pluck, filter } from "ramda";
import {
  STATUS_LIST_PROJECT,
  STATUS_LIST_ROOM,
} from "@/components/Shared/ConstantItems.js";
import { waitForTime } from "@/components/models";

export default {
  async insertUpdateUserQuestionSet(dispatch, postBody) {
    try {
      const { data } = await axios.post("/api/insertUpdateUserQuestionSet", postBody);
      dispatch("getUserQuestionSets", postBody);
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },
  async getUserQuestionSets(commit, postBody) {
    try {
      const { data } = await axios.get("/api/getUserQuestionSets", {
        params: {
          userId: postBody.userId,
        },
      });

      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },

  async updateCommonContent(dispatch, postBody) {
    try {
      const { data } = await axios.post("/api/updateCommonContent", postBody);
      dispatch("getCommonContents", {});
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },
  async deleteCommonContent(dispatch, postBody) {
    try {
      const { data } = await axios.post("/api/deleteCommonContent", postBody);
      dispatch("getCommonContents", {});
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },
  async insertCommonContent(dispatch, postBody) {
    try {
      const { data } = await axios.post("/api/insertCommonContent", postBody);
      dispatch("getCommonContents", {});
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },

  async getCommonContents(commit, state, postBody) {
    try {
      const { data } = await axios.get("/api/getCommonContents", {
        params: postBody,
      });

      commit("setCommonContents", data);
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },
  async getCommonContentById(commit, state, dispatch, postBody = {}) {
    try {
      const { data } = await axios.get("/api/getCommonContentById", {
        params: postBody,
      });

      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },

  async insertQuestion(dispatch, postBody) {
    try {
      const { data } = await axios.post("/api/insertQuestion", postBody);
      dispatch("getQuestions");
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },
  async updateQuestion(state, dispatch, postBody) {
    try {
      if (!postBody.id && state.question) postBody.id = state.question.id;

      const { data } = await axios.post("/api/updateQuestion", postBody);
      if (postBody.updateAll) {
        dispatch("getQuestions", state.parametersOfGetQuestions);
      }
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },
  async deleteQuestion(dispatch, postBody) {
    try {
      const { data } = await axios.post("/api/deleteQuestion", postBody);
      dispatch("getQuestions");
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },

  async getQuestions(commit, state, dispatch, postBody = {}) {
    if (!state.user) {
      await waitForTime(1000);
    }

    try {
      commit("setParametersOfGetQuestions", postBody);

      if (state.user) {
        postBody.userId = state.user.id;
        postBody.userName =
          (state.user?.givenname || "") +
          " " +
          (state.user?.surname || "") +
          " " +
          (state.user?.company || "");
      }
      const { data } = await axios.get("/api/getQuestions", {
        params: postBody,
      });

      commit("setQuestions", data);
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },
  async getQuestionById(commit, state, dispatch, postBody = {}) {
    try {
      const { data } = await axios.get("/api/getQuestionById", {
        params: postBody,
      });

      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },

  async getCategories(commit, state, dispatch, postBody = {}) {
    try {
      const { data } = await axios.get("/api/getCategories", {
        params: postBody,
      });

      commit("setCategories", data);
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },

  async insertUpdateUserQuestion(dispatch, postBody) {
    try {
      const { data } = await axios.post(
        "/api/insertUpdateUserQuestion",
        postBody
      );
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },
  async getUserQuestions_CorrectNumber(commit, postBody) {
    try {
      const { data } = await axios.get("/api/getUserQuestions_CorrectNumber", {
        params: {
          userId: postBody.userId,
        },
      });
      commit("setUserQuestions_CorrectNumber", data);
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },

  async getQuestionTotalNumbers(commit, postBody) {
    try {
      const { data } = await axios.get("/api/getQuestionTotalNumbers", {
        params: {},
      });
      commit("setUserQuestions_CorrectNumber", data);
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },
};
