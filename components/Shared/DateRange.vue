<template>
  <v-menu
    ref="dateMenu"
    v-model="dateMenu"
    :close-on-content-click="false"
    transition="scale-transition"
    offset-y
  >
    <template v-slot:activator="{ on }">
      <v-text-field
        v-model="dateRangeText"
        dense
        v-bind="$attrs"
        clearable
        :label="label"
        prepend-icon="mdi-calendar-clock"
        readonly
        hide-details
        style="max-width: 240px"
        @blur="date = dateRangeText"
        v-on="on"
      ></v-text-field>
    </template>
    <!-- height="30px" -->
    <v-date-picker v-model="dateRange" range no-title scrollable />
  </v-menu>
</template>

<script>
import moment from "moment";

export default {
  model: {
    prop: "value",
    event: "update",
  },
  props: {
    value: { default: "", type: String },
    label: { default: "Start Date ~ End Date", type: String },
  },

  data: function () {
    return {
      dateMenu: false,
      today: moment().format("YYYY-MM-DD"),
      dateRange: [],
    };
  },

  computed: {
    dateRangeText: {
      get() {
        if (this.dateRange.length === 1) {
          return this.dateRange[0];
        }
        if (this.dateRange.length === 2) {
          return this.dateRange[0] + " ~ " + this.dateRange[1];
        } else return "";
      },
      set(newValue) {
        if (!newValue) this.dateRange = [];
      },
    },
  },

  watch: {
    value() {
      this.processDateValue();
    },
    dateRange(newVal) {
      if (newVal) {
        if (newVal.length == 2) {
          var startDate = newVal[0];
          var endDate = newVal[1];
          if (endDate < startDate) {
            startDate = newVal[1];
            endDate = newVal[0];
            newVal[0] = startDate;
            newVal[1] = endDate;
          }
          this.$emit("update", newVal.join(","));
        } else if (newVal.length == 1) {
          this.$emit("update", newVal.join(","));
        } else if (newVal.length == 0) {
          this.$emit("update", "");
        }
      }
    },
  },

  created() {},

  mounted() {
    this.processDateValue();
  },

  methods: {
    processDateValue() {
      if (this.value) {
        let dataArray = this.value?.split(",");
        if (dataArray.length == 2 || dataArray.length == 1) {
          this.dateRange = dataArray;
        } else this.dateRange = [];
      } else this.dateRange = [];
    },
  },
};
</script>
