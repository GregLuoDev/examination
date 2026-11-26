import axios from "axios";

export default {
  /////Messages
  async insertMessage(state, dispatch, postBody) {
    try {
      const { data } = await axios.post("/api/insertMessage", postBody);
      if (state.user) {
        dispatch("getMessages", {
          userId: state.user.id,
        });
      }
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },
  async updateMessage_isRead(dispatch, postBody) {
    try {
      const { data } = await axios.post("/api/updateMessage_isRead", postBody);
      dispatch("getMessages", postBody);
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },
  async getMessages(commit, dispatch, body) {
    try {
      const { data } = await axios.get("/api/getMessages", {
        params: body,
      });
      commit("setMessages", data);
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },
  async deleteMessage(dispatch, state, postBody) {
    try {
      const { data } = await axios.post("/api/deleteMessage", postBody);
      dispatch("getMessages", {
        userId: state.user.id,
      });
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },

  async insertNotification_Order(dispatch, body) {
    try {
      const { data } = await axios.get("/api/insertNotification_Order", {
        params: body,
      });
      if (data.insertId > 0 || data.changedRows > 0 || data.affectedRows > 0) {
        dispatch("updateOrderTime", body);
      }
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },

  async updateOrderTime(state, body) {
    try {
      const { data } = await axios.get("/api/updateOrderTime", {
        params: body,
      });
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },

  async insertNotification_Quote(dispatch, state, body) {
    try {
      let needToNotifiedUsers = state.people.filter(
        (user) => user.settingNotification_Quote
      );

      let isChangedRows = false;
      for (const user of needToNotifiedUsers) {
        body.userId = user.id;
        let { data } = await axios.get("/api/insertNotification_Quote", {
          params: body,
        });
        if (
          data.insertId > 0 ||
          data.changedRows > 0 ||
          data.affectedRows > 0
        ) {
          isChangedRows = true;
        }
      }

      if (isChangedRows) {
        dispatch("updateQuoteTime", body);
      }
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },
  async updateQuoteTime(state, body) {
    try {
      const { data } = await axios.get("/api/updateQuoteTime", {
        params: body,
      });
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },
};
