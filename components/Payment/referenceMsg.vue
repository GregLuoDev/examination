<template>
  <span class="text-body-2">
    Send your Reference Number
    <v-chip class="text-h6" color="primary">
      {{ refNo || user.refNo }}
    </v-chip>
    to other people and
    <b class="text-h6"
      >both of you will get 5 credits each time when he buy a quiz</b
    >. For instance, if he buys 6 quizzes, you will get 30 credits (dollars) and
    you may use these credits to get <b class="text-h6">free quiz</b>.
  </span>
</template>

<script>
//https://developer.squareup.com/docs/payment-form/payment-form-walkthrough
import { mapState } from "vuex";

export default {
  props: {
    refNo: { default: null, type: String },
  },

  data: function () {
    return {};
  },
  computed: {
    ...mapState({
      user: (state) => state.questions.user,
    }),
  },
  watch: {},
  mounted: function () {},
  methods: {},
};
</script>
