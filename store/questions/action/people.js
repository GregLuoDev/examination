import axios from "axios";
import { map, find, propEq, forEach } from "ramda";
import CommonFunctions from "@/components/Shared/CommonFunctions";

export default {
  async insertCreditHistory(dispatch, postBody) {
    try {
      const { data } = await axios.post("/api/insertCreditHistory", postBody);
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },
  async deleteCreditHistory(dispatch, postBody) {
    try {
      const { data } = await axios.post("/api/deleteCreditHistory", postBody);
      dispatch("getCreditHistories");
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },
  async getCreditHistories(commit, body) {
    try {
      const { data } = await axios.get("/api/getCreditHistories", {
        params: body,
      });

      commit("setCreditHistories", data);
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },

  async insertPerson(dispatch, postBody) {
    try {
      const { data } = await axios.post("/api/insertPerson", postBody);
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },
  async updatePerson(state, dispatch, postBody) {
    try {
      const { data } = await axios.post("/api/updatePerson", postBody);

      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },

  async deletePerson(dispatch, postBody) {
    try {
      const { data } = await axios.post("/api/deletePerson", postBody);
      dispatch("getPeople");
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },

  async getPeople(commit, state, dispatch) {
    try {
      const { data } = await axios.get("/api/getPeople", {
        params: {},
      });

      commit("setPeople", data);
      if (state.user) {
        commit("setUserById", state.user.id);
      }
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },

  async setPassword(dispatch, postBody) {
    try {
      const { data } = await axios.post("/api/setPassword", postBody);
      postBody.password = postBody.newPassword;
      dispatch("getUser", postBody);
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },

  async checkPassword(state, body) {
    if (!body.password) {
      return Promise.reject({ message: "Something wrong" });
    }
    body.id = state.user.id;
    try {
      const { data } = await axios.get("/api/checkPassword", {
        params: body,
      });
      if (data && data.length >= 1) {
        return data;
      } else {
        return Promise.reject({ message: "Wrong password" });
      }
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },
  async checkRefNo(state, body) {
    if (!body.refNo) {
      return Promise.reject({ message: "Something wrong" });
    }
    try {
      const { data } = await axios.get("/api/checkRefNo", {
        params: body,
      });
      if (data && data.length >= 1) {
        return data;
      } else {
        return Promise.reject({ message: "Wrong Reference Number" });
      }
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },

  async getUser(commit, dispatch, body) {
    try {
      const { data } = await axios.get("/api/getUser", {
        params: body,
      });
      if (data && data.length >= 1) {
        let user = data[0];
        dispatch("updatePerson", { id: user.id, token: user.token });
        commit("setUser", user);
        return data;
      } else {
        return Promise.reject({ message: "Cannot login" });
      }
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },

  async getUserById(commit, dispatch, body) {
    try {
      const { data } = await axios.get("/api/getUserById", {
        params: body,
      });
      if (data && data.length >= 1) {
        let user = data[0];
        commit("setUser", user);
        return data;
      } else {
        return Promise.reject({ message: "Cannot getUserById" });
      }
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },

  async getUserWithToken(commit, body) {
    try {
      const { data } = await axios.get("/api/getUserWithToken", {
        params: body,
      });
      if (data) {
        commit("setUser", data);
        return data;
      } else {
        return Promise.reject({ message: "Cannot login" });
      }
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },
};
