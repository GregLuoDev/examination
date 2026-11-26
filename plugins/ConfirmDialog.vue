<template>
  <v-dialog
    v-model="visible"
    max-width="500px"
    width="unset"
    persistent
    @keydown.esc="hide"
  >
    <v-card>
      <v-card-title v-if="title">
        <span class="text-h5">{{ title }}</span>
        <v-spacer />
      </v-card-title>
      <v-card-text>
        <hr v-if="title" />
        <div class="pt-3">
          <span class="headline" style="color: orange" v-html="text"> </span>
        </div>
      </v-card-text>
      <v-card-actions class="mx-3 pb-4">
        <v-btn v-if="noBtnText" color="error" class="float-left" @click="hide">
          <v-icon>mdi-close</v-icon>No
        </v-btn>
        <v-spacer />
        <v-btn color="secondary" class="float-right" @click="confirm">
          <v-icon>mdi-check</v-icon>{{ yesBtnText }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
import ConfirmModal from "./ConfirmModal.js";
import { toRefs, reactive, onBeforeMount } from "@vue/composition-api";
import { createNamespacedHelpers } from "vuex-composition-helpers";
const { useActions, useMutations } = createNamespacedHelpers("projects"); // specific module name

export default {
  setup() {
    const { setErrorMessage } = useMutations(["setErrorMessage"]);
    const { checkPassword } = useActions(["checkPassword"]);

    const data = reactive({
      visible: false,
      title: "Please Confirm!",
      text: "",
      onConfirm: null,
      isValid: true,
      password: "",
      noBtnText: "No",
      yesBtnText: "Confirm",
    });

    onBeforeMount(() => {
      ConfirmModal.EventBus.$on("showConfirmDialog", (params) => {
        data.visible = true;
        if (params.title != undefined) {
          data.title = params.title;
        }
        data.text = params.text;
        data.onConfirm = params.onConfirm;
        if (params.yesBtnText) data.yesBtnText = params.yesBtnText;
        if (params.noBtnText != undefined) data.noBtnText = params.noBtnText;
      });
    });

    const hide = () => {
      data.visible = false;
    };

    const confirm = () => {
      if (typeof data.onConfirm === "function") {
        data.onConfirm();
        hide();
      } else {
        hide();
      }
    };

    return {
      ...toRefs(data),
      setErrorMessage,
      checkPassword,
      hide,
      confirm,
    };
  },
};
</script>
