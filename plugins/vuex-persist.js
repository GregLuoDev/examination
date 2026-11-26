import VuexPersistence from "vuex-persist";

export default ({ store }) => {
  window.onNuxtReady(() => {
    new VuexPersistence({
      /* your options */
      //  asyncStorage: true,
      reducer: (state) => ({
        questions: {
          user: state.questions.user,

          questionType: state.questions.questionType,
          questionCategoryId: state.questions.questionCategoryId,

          wrongQuestionOfChenyi: state.questions.wrongQuestionOfChenyi,
          newQuestionOfChenyi: state.questions.newQuestionOfChenyi,
          source: state.questions.source,

          randomOrder: state.questions.randomOrder,
          setNo: state.questions.setNo,
          startSetNo: state.questions.startSetNo,
          endSetNo: state.questions.endSetNo,
        },
      }),
    }).plugin(store);
  });
};
