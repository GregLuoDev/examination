<template>
  <div>
    <!-- selectedTTs{{ selectedTTs }} -->
    <v-autocomplete
      v-model="selectedTTs"
      dense
      outlined
      v-bind="$attrs"
      :items="TTList"
      item-value="id"
      :label="label"
      :multiple="multiple"
      :hide-selected="!multiple"
      hide-details
      :disabled="disabled"
      :autofocus="autofocus"
      @change="onChange"
    >
      <template v-if="multiple" #prepend-item>
        <v-list-item ripple @click="toggle">
          <v-list-item-action>
            <v-icon
              :color="
                selectedTTs && selectedTTs.length > 0 ? 'indigo darken-4' : ''
              "
              >{{ icon }}
            </v-icon>
          </v-list-item-action>
          <v-list-item-content>
            <v-list-item-title>Select All</v-list-item-title>
          </v-list-item-content>
        </v-list-item>

        <v-list-item ripple @click="select1To10">
          <v-list-item-content>
            <v-list-item-title>Select 1 to 10</v-list-item-title>
          </v-list-item-content>
        </v-list-item>
        <v-divider class="mt-2"></v-divider>
      </template>

      <template #selection="data">
        <v-chip
          small
          v-bind="data.attrs"
          :input-value="data.selected"
          close
          color="secondary"
          @click="data.select"
          @click:close="remove(data.item)"
        >
          {{ data.item.name }}
        </v-chip>
      </template>

      <template #item="data">
        <v-list-item-content>
          <v-list-item-title>
            Trial Test
            <span class="text-h5">{{ data.item.ttNumber }}</span
            >. Price: $32
          </v-list-item-title>
        </v-list-item-content>
      </template>
    </v-autocomplete>
  </div>
</template>

<script>
import { map, findIndex, propEq } from "ramda";
import { mapState } from "vuex";

export default {
  components: {},

  model: {
    prop: "value",
    event: "update",
  },
  props: {
    value: {},
    previousOrders: { default: "", type: String },
    label: { default: "", type: String },
    peopleList: {
      default: () => {
        [];
      },
      type: Array,
    },
    multiple: {
      default: true,
      type: Boolean,
    },
    disabled: {
      default: false,
      type: Boolean,
    },
    autofocus: {
      default: false,
      type: Boolean,
    },
    showItemNumber: { default: 4, type: Number },
  },

  data: () => ({
    selectedTTs: null,
    TTList: [],
  }),

  computed: {
    ...mapState({}),

    likesAll() {
      if (this.selectedTTs && this.TTList)
        return this.selectedTTs.length === this.TTList.length;
      else return false;
    },
    likesSome() {
      if (this.selectedTTs)
        return this.selectedTTs.length > 0 && !this.likesAll;
      else return false;
    },
    icon() {
      if (this.likesAll) return "mdi-close-box";
      if (this.likesSome) return "mdi-minus-box";
      return "mdi-checkbox-blank-outline";
    },
  },

  watch: {
    value(newVal) {
      this.updateSelectedTTs(newVal);
    },

    previousOrders() {
      this.setTTList();
    },
  },

  created() {},
  mounted() {
    this.setTTList();

    this.updateSelectedTTs(this.value);
  },

  methods: {
    setTTList() {
      let TTArray = [...Array(20).keys()];
      this.TTList = [];
      TTArray.forEach((p) => {
        let ttNumber = p + 1;
        if (p < 9) ttNumber = "0" + ttNumber;
        let ttName = "TT" + ttNumber;
        if (
          !this.previousOrders ||
          (this.previousOrders && this.previousOrders.indexOf(ttName) == -1)
        ) {
          this.TTList.push({
            id: ttName,
            ttNumber: ttNumber,
            name: ttName + ". $32",
          });
        }
      });
    },

    onChange() {
      if (!this.selectedTTs || this.selectedTTs.length == 0)
        this.$emit("update", []);
      else this.$emit("update", this.selectedTTs);
      this.$emit("change");
    },

    updateSelectedTTs(newVal) {
      if (this.multiple) {
        if (Array.isArray(newVal)) {
          this.selectedTTs = newVal;
        } else if (typeof newVal === "string" && newVal) {
          this.selectedTTs = newVal.split(";");
        } else if (newVal) {
          this.selectedTTs = [Number(newVal)];
        } else {
          this.selectedTTs = null;
        }
      } else {
        this.selectedTTs = Number(newVal);
      }
    },

    select1To10() {
      this.selectedTTs = [
        "TT01",
        "TT02",
        "TT03",
        "TT04",
        "TT05",
        "TT06",
        "TT07",
        "TT08",
        "TT09",
        "TT10",
      ];
      this.onChange();
    },

    toggle() {
      this.$nextTick(() => {
        if (this.likesAll) {
          this.selectedTTs = [];
        } else {
          this.selectedTTs = map((r) => r.id, this.TTList);
        }
        this.onChange();
      });
    },

    remove(item) {
      if (Array.isArray(this.selectedTTs)) {
        if (item.id) {
          let index = this.selectedTTs.indexOf(item.id);
          if (index == -1) {
            index = findIndex(propEq("id", item.id), this.selectedTTs);
          }
          if (index >= 0) this.selectedTTs.splice(index, 1);
        } else {
          const index = this.selectedTTs.indexOf(item);
          if (index >= 0) this.selectedTTs.splice(index, 1);
        }
      } else {
        this.selectedTTs = [];
      }
      this.onChange();
    },
  },
};
</script>
