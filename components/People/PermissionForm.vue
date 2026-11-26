<template>
  <v-sheet :elevation="5" class="mytable1">
    <!-- {{permission}} -->

    <v-row dense class="pl-4 pb-4">
      <v-col v-for="(item, i) in permissionOption" :key="i" cols="6" sm="2">
        <v-checkbox
          v-if="!item.hide"
          v-model="permission"
          :value="item.value"
          :color="item.color"
          hide-details
        >
          <template #label>
            <span :class="item.color + '--text'">{{ item.label }}</span>
          </template>
        </v-checkbox>
      </v-col>
    </v-row>
  </v-sheet>
</template>

<script>
import { map, values } from "ramda";
import { PERMISSION_OPTIONS } from "../Shared/ConstantItems.js";
import { mapState, mapGetters } from "vuex";

export default {
  components: {},
  model: {
    prop: "value",
    event: "update",
  },
  props: {
    value: { default: "", type: String },
  },

  data: () => ({
    permission: [],

    permissionOption: map((p) => {
      p.hide = false;
      return p;
    }, values(PERMISSION_OPTIONS)),
  }),

  computed: {
    ...mapState({
      people: (state) => state.questions.people,
      categoriesOfPeople: (state) => state.questions.categoriesOfPeople,
      suburbs: (state) => state.questions.suburbs,
    }),
    ...mapGetters({
      userPermission: "questions/userPermission",
    }),
  },

  watch: {
    permission(newVal) {
      let val = newVal.join(",");
      this.$emit("update", val);

      this.permissionOption = map((p) => {
        p.hide = false;
        return p;
      }, values(PERMISSION_OPTIONS));
    },
  },

  created() {
    this.editedItem = this.item;
  },
  mounted() {
    if (typeof this.value === "string" && this.value) {
      this.permission = this.value.split(",");
    }
  },

  methods: {},
};
</script>
