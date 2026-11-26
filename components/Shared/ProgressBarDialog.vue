<template>
  <v-dialog v-model="loading" style="z-index: 9999" width="unset">
    <v-card color="primary" dark>
      <v-card-text>
        Loading ...
        <v-progress-circular
          class="mt-4"
          indeterminate
          size="70"
          width="7"
          color="purple"
        ></v-progress-circular>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>

<script>
import { mapState } from "vuex";

export default {
  components: {},
  props: [],
  data: function () {
    return {};
  },
  watch: {},
  mounted() {},
  computed: {
    ...mapState({
      loading: (state) => state.questions.loading,
    }),
  },
  methods: {},
};
</script>
