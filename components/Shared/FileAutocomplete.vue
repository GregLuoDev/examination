<template>
  <div>
    <DisplayFileDialog
      v-if="showFileDialog"
      :item="item"
      @hideDialog="showFileDialog = false"
    ></DisplayFileDialog>
    <!-- value{{value}}; selectedFiles{{selectedFiles}} -->
    <v-autocomplete
      v-model="selectedFiles"
      dense
      :items="documents"
      item-text="name"
      item-value="src"
      height="25px"
      :label="label"
      :multiple="multiple"
      :hide-selected="!multiple"
      hide-details
      :disabled="disabled"
      :readonly="readonly"
      @change="onChange"
    >
      <template v-slot:selection="data">
        <v-chip
          small
          v-bind="data.attrs"
          :input-value="data.selected"
          :close="!readonly"
          @click:close="remove(data.item)"
        >
          <a
            :href="'/Documents/' + data.item.src"
            download
            class="no-decoration"
          >
            <v-icon color="secondary">mdi-cloud-download</v-icon>
          </a>
          <span
            style="cursor: pointer;"
            @click.stop="
              data.select;
              showFile(data.item);
            "
            >{{ data.item.name }}</span
          >
        </v-chip>
      </template>
    </v-autocomplete>
  </div>
</template>

<script>
import { map, filter, find, propEq, indexOf, drop, split } from "ramda";
import { mapState, mapGetters } from "vuex";

export default {
  components: {
    DisplayFileDialog: () => import("@/components/Document/DisplayFileDialog"),
  },

  model: {
    prop: "value",
    event: "update",
  },
  props: {
    value: {},
    multiple: {
      default: true,
      type: Boolean,
    },
    disabled: {
      default: false,
      type: Boolean,
    },
    readonly: {
      default: false,
      type: Boolean,
    },
    label: {
      default: "",
      type: String,
    },
  },

  data: () => ({
    showFileDialog: false,
    item: null,

    selectedFiles: null,
    roomItems: [],
    documents: [],
  }),

  computed: {
    ...mapState({
      people: (state) => state.questions.people,
      fileList: (state) => state.questions.fileList,
    }),
    ...mapGetters({
      roomsOfQuestion: "questions/roomsOfQuestion",
    }),
  },

  watch: {},

  created() {},
  mounted() {
    let projectItem = [{ id: 1, text: "The Question" }];
    var roomsItems = [];
    if (this.roomsOfQuestion) {
      roomsItems = map((r) => {
        return {
          id: r.id,
          text: r.name, //+ (r.note ? "-" + r.note : "")
        };
      }, this.roomsOfQuestion);
    }
    this.roomItems = [...projectItem, ...roomsItems];

    if (this.fileList.length == 0) {
      this.documents = [];
    } else {
      this.documents = this.fileList.map((fileFullName) => {
        var index = indexOf("Documents", fileFullName);
        let src = drop(index, fileFullName);

        var fileName = drop(10, src);
        var fileNameArray = split("\\", fileName);
        var roomName = find(
          propEq("id", Number(fileNameArray[1])),
          this.roomItems
        )?.text;

        var name = fileNameArray[3];

        fileName = fileName.replace(/\\/g, "/");
        return {
          name:
            "Target: " +
            roomName +
            ". Type: " +
            fileNameArray[2] +
            ". Name: " +
            name,
          src: fileName,
        };
      });
    }

    if (this.multiple) {
      if (Array.isArray(this.value)) {
        this.selectedFiles = this.value;
      } else if (typeof this.value === "string" && this.value) {
        this.selectedFiles = split(", ", this.value);
      } else {
        this.selectedFiles = [];
      }
    } else {
      this.selectedFiles = this.value;
    }

    if (this.readonly) {
      this.documents = this.selectedFiles.map((src) => {
        var index = indexOf("/", src);
        let name = drop(index + 1, src);
        index = indexOf("/", name);
        name = drop(index + 1, name);
        return {
          name: name,
          src: src,
        };
      });
    }

    this.selectedFiles = filter(
      (f) => find((d) => d.src === f, this.documents),
      this.selectedFiles
    );
  },

  methods: {
    showFile(item) {
      this.item = item;
      this.showFileDialog = true;
    },

    onChange() {
      this.$emit("update", this.selectedFiles.join(", "));
    },

    remove(item) {
      if (Array.isArray(this.selectedFiles)) {
        if (item.src) {
          let index = this.selectedFiles.indexOf(item.src);
          if (index >= 0) this.selectedFiles.splice(index, 1);
        }
      } else {
        this.selectedFiles = null;
      }
      this.onChange();
    },
  },
};
</script>
