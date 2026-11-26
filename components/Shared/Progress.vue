<template>
  <v-select
    v-model="progress"
    dense
    :items="Items"
    item-value="key"
    item-text="text"
    label="Progress"
    hide-selected
    hide-details
    height="33px"
  ></v-select>
</template>

<script>
import { PROGRESS } from "../Shared/ConstantItems.js";
import { keys, values } from "ramda";

export default {
  model: {
    prop: "value",
    event: "update",
  },
  props: {
    value: { default: "", type: String },
  },

  data: function () {
    return {
      progress: null,
    };
  },

  computed: {
    Items() {
      let theKeys = keys(PROGRESS);
      let texts = values(PROGRESS);
      let result = theKeys.map((k, i) => {
        return {
          key: k,
          text: texts[i],
        };
      });
      return result;
    },
  },

  watch: {
    progress(newVal) {
      this.$emit("update", newVal);
    },
  },

  created() {
    this.progress = this.value;
    // if (!this.progress) {
    //   this.progress = "";
    // }
  },

  mounted() {},

  methods: {},
};
</script>
