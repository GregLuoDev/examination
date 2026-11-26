<template>
  <div>
    <!-- selectedPeople{{selectedPeople}} height="28px"-->
    <v-autocomplete
      v-model="selectedPeople"
      dense
      outlined
      v-bind="$attrs"
      :items="PeopleList"
      item-text="text"
      item-value="id"
      :label="label"
      :multiple="multiple"
      :hide-selected="!multiple"
      hide-details
      :disabled="disabled"
      :autofocus="autofocus"
      @change="onChange"
    >
      <template #selection="data">
        <v-chip
          v-if="data.index < showItemNumber"
          small
          v-bind="data.attrs"
          :input-value="data.selected"
          close
          @click="data.select"
          @click:close="remove(data.item)"
        >
          <v-avatar
            class="accent white--text"
            left
            v-text="data.item.avatar"
          ></v-avatar>
          {{ data.item.name }}
        </v-chip>
        <span v-if="data.index === showItemNumber" class="grey--text caption">
          (+{{ value.length - showItemNumber }} others)
        </span>
      </template>
    </v-autocomplete>
  </div>
</template>

<script>
import { map, findIndex, propEq } from "ramda";
import CommonFunctions from "../Shared/CommonFunctions.js";
import { mapState } from "vuex";

export default {
  components: {},

  model: {
    prop: "value",
    event: "update",
  },
  props: {
    value: {},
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
    showItemNumber: { default: 2, type: Number },
  },

  data: () => ({
    selectedPeople: null,
  }),

  computed: {
    ...mapState({
      people: (state) => state.questions.people,
    }),

    PeopleList() {
      let result = map((p) => {
        let name = p.givenname ? p.givenname : "";
        if (name) name += " ";
        name += p.surname ? p.surname : "";
        if (!name) name = p.company;
        let avatar =
          (p.givenname ? p.givenname.slice(0, 1).toUpperCase() : "") +
          (p.surname ? p.surname.slice(0, 1).toUpperCase() : "");
        if (!avatar)
          avatar = p.company ? p.company.slice(0, 1).toUpperCase() : "";
        return {
          id: p.id,
          text: CommonFunctions.generatePersonText(p, true),
          avatar: avatar,
          name: name,
          email: p.email,
        };
      }, this.peopleList);

      if (result && result.length === 0) {
        result.push({
          id: 1,
          text: "System",
          avatar: "S",
          name: "System",
          email: "",
        });
      }
      return result;
    },
  },

  watch: {
    value(newVal) {
      this.updateSelectedPeople(newVal);
    },
  },

  created() {},
  mounted() {
    this.updateSelectedPeople(this.value);
  },

  methods: {
    onChange() {
      if (!this.selectedPeople || this.selectedPeople.length == 0)
        this.$emit("update", null);
      else this.$emit("update", this.selectedPeople);
      this.$emit("change");
    },

    updateSelectedPeople(newVal) {
      if (this.multiple) {
        if (Array.isArray(newVal)) {
          this.selectedPeople = newVal;
        } else if (typeof newVal === "string" && newVal) {
          var peopleArray = newVal.split(",");
          this.selectedPeople = map((p) => Number(p), peopleArray);
        } else if (newVal) {
          this.selectedPeople = [Number(newVal)];
        } else {
          this.selectedPeople = null;
        }
      } else {
        this.selectedPeople = Number(newVal);
      }
    },

    remove(item) {
      if (Array.isArray(this.selectedPeople)) {
        if (item.id) {
          let index = this.selectedPeople.indexOf(item.id);
          if (index == -1) {
            index = findIndex(propEq("id", item.id), this.selectedPeople);
          }
          if (index >= 0) this.selectedPeople.splice(index, 1);
        } else {
          const index = this.selectedPeople.indexOf(item);
          if (index >= 0) this.selectedPeople.splice(index, 1);
        }
      } else {
        this.selectedPeople = null;
      }
      this.onChange();
    },
  },
};
</script>
