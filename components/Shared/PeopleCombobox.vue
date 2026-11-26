<template>
  <div>
    <v-combobox
      dense
      clearable
      v-model="selectedPeople"
      :items="PeopleList"
      item-text="text"
      :label="label"
      height="25px"
      :multiple="multiple"
      :hide-selected="!multiple"
      @change="onChange"
      hide-details
      :disabled="disabled"
    >
      <template v-slot:selection="data">
        <v-chip
          small
          v-bind="data.attrs"
          :input-value="data.selected"
          close
          @click="data.select"
          @click:close="remove(data.item)"
        >
          <span v-if="data.item.name">
            <v-avatar class="accent white--text" left v-text="data.item.avatar"></v-avatar>
            {{ data.item.name }}
          </span>
          <span v-if="!data.item.name">{{ data.item }}</span>
        </v-chip>
      </template>
    </v-combobox>
  </div>
</template>

<script>
import {
  map,
  uniq,
  assoc,
  filter,
  find,
  findIndex,
  propEq,
  clone
} from "ramda";
import ConstantItems from "../Shared/ConstantItems.js";
import CommonFunctions from "../Shared/CommonFunctions.js";
import { mapState, mapGetters, mapMutations, mapActions } from "vuex";

export default {
  props: {
    value: {},
    label: { default: "", type: String },
    peopleList: { default: [], type: Array },
    multiple: {
      default: true,
      type: Boolean
    },
    disabled: {
      default: false,
      type: Boolean
    }
  },

  model: {
    prop: "value",
    event: "update"
  },

  components: {},

  data: () => ({
    selectedPeople: null
  }),

  computed: {
    ...mapState({
      people: state => state.questions.people
    }),

    PeopleList() {
      return map(p => {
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
          email: p.email
        };
      }, this.peopleList);
    }
  },

  watch: {},

  created() {},
  mounted() {
    this.$nextTick(() => {
      if (this.multiple) {
        if (Array.isArray(this.value)) {
          this.selectedPeople = this.value;
        } else if (typeof this.value === "string" && this.value) {
          var peopleArray = this.value.split(",");
          this.selectedPeople = map(p => Number(p), peopleArray);
        } else if (this.value) {
          this.selectedPeople = [Number(this.value)];
        } else {
          this.selectedPeople = [];
        }

        this.selectedPeople = filter(
          p => this.selectedPeople.includes(p.id),
          this.PeopleList
        );
      } else {
        this.selectedPeople = find(p => {
          p.id === Number(this.value);
        }, this.PeopleList);
      }
    });
  },

  methods: {
    onChange() {
      this.$emit("update", this.selectedPeople);
      this.$emit("change");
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
    }
  }
};
</script>
