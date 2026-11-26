//https://medium.com/@panzelva/writing-modals-for-vue-js-callable-from-anywhere-6994d180451

// we need our modal component
import ConfirmDialog from "./ConfirmDialog";

const MyModal = {
  // every plugin for Vue.js needs install method
  // this method will run after Vue.use(<your-plugin-here>) is executed
  install(Vue) {
    // We must create new Eventbus
    // which is just another Vue instance that will be listening for and emiting events from our main instance
    // this EventBus will be available as Modal.EventBus
    this.EventBus = new Vue();

    // making our modal component global
    Vue.component("confirm-dialog", ConfirmDialog);

    // exposing global $modal object with method show()
    // method show() takes object params as argument
    // inside this object we can have modal title, text, styles... and also our callback confirm function
    Vue.prototype.$confirmModal = {
      show(params) {
        // if we use this.$confirmModal.show(params) inside our original Vue instance
        // we will emit 'show' event with parameters 'params'
        MyModal.EventBus.$emit("showConfirmDialog", params);
      },
    };
  },
};

export default MyModal;
