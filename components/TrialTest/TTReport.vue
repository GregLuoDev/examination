<template>
  <v-row dense>
    <v-col
      v-for="(item, i) in reportData"
      :key="i"
      :cols="$vuetify.breakpoint.mobile ? 12 : 6"
    >
      <v-chip
        :color="
          item.percentage < 33
            ? 'error'
            : item.percentage < 66
            ? 'warning'
            : 'info'
        "
        x-small
      >
        {{ item.percentage.toFixed(0) }}%, {{ item.correctCount }} out of
        {{ item.total }}
      </v-chip>
      {{ item.category }}
    </v-col>
  </v-row>
</template>

<script>
import {
  toRefs,
  reactive,
  computed,
  onMounted,
  watch,
} from "@vue/composition-api";
import axios from "axios";
import { createNamespacedHelpers } from "vuex-composition-helpers";
const { useMutations } = createNamespacedHelpers("questions"); // specific module name

export default {
  components: {},
  props: {
    ttSetNo: { default: null, type: Number },
    ttType: { default: null, type: String },
  },
  setup(props, { root }) {
    const data = reactive({
      user: computed(() => root.$store.state.questions.user),
      ...useMutations(["setLoading"]),

      reportData: [],
    });

    onMounted(() => {
      getReportData();
    });

    watch([() => props.ttType, () => props.ttSetNo], () => {
      getReportData();
    });

    function getReportData() {
      data.setLoading(true);
      data.reportData = null;
      axios
        .get("/api/getTestReport", {
          params: {
            userId: data.user.id,
            setNo: props.ttSetNo,
            type: props.ttType,
          },
        })
        .then((res) => {
          if (!res.data || res.data.length == 0) {
            return;
          } else {
            if (res.data) {
              data.reportData = res.data;
            }
          }
        })
        .catch((error) => {
          console.log(error);
        })
        .finally(() => {
          data.setLoading(false);
        });
    }

    return {
      ...toRefs(data),
    };
  },
};
</script>
