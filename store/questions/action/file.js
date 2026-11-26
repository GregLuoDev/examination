import axios from "axios";

export default {
  async sendEmail(state, postBody) {
    try {
      const { data } = await axios.post("/api/email", postBody);
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },

  async getFileList(commit, state, body) {
    //console.log('body in getFileList', body)
    try {
      const { data } = await axios.get("/api/getFileList", {
        params: {
          projectId: body?.projectId || state.project?.id,
          roomId: body?.roomId,
        },
      });

      commit("setFileList", data);
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },
  async deleteFile(dispatch, postBody) {
    try {
      const { data } = await axios.post("/api/deleteFile", {
        params: { file: postBody.file },
      });
      dispatch("getFileList", postBody);
      return data;
    } catch (e) {
      console.log(e);
      return Promise.reject(e);
    }
  },
};
