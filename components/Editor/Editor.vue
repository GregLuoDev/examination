<template>
  <ClientOnly>
    <v-card class="editor">
      <EditorMenuBar
        v-if="!hideBar"
        v-slot="{ commands, isActive, getMarkAttrs }"
        :editor="editor"
        class="mx-4"
      >
        <div>
          <form
            v-if="linkMenuIsActive"
            class="menububble__form"
            style="background-color: bisque"
            @submit.prevent="setLinkUrl(commands.link, linkUrl)"
          >
            <!-- <input
              ref="linkInput"
              v-model="linkUrl"
              style="width: 400px;"
              class="menububble__input"
              type="text"
              placeholder="https://"
              @keydown.esc="hideLinkMenu"
            /> -->
            <button
              class="menububble__button"
              style="float: right"
              type="button"
              @click.prevent="setLinkUrl(commands.link, null)"
            >
              <v-icon>mdi-close</v-icon>
            </button>
          </form>

          <div class="menubar">
            <div class="toolbar">
              <!-- <button
                class="menubar__button"
                :class="{ 'is-active': isActive.link() }"
                @click.prevent="showLinkMenu(getMarkAttrs('link'))"
              >
                <v-icon>mdi-link-variant</v-icon>
              </button> -->

              <button
                class="menubar__button"
                :class="{ 'is-active': isActive.bold() }"
                @click.prevent="commands.bold"
              >
                黑
              </button>

              <button
                class="menubar__button"
                :class="{ 'is-active': isActive.italic() }"
                @click.prevent="commands.italic"
              >
                斜
              </button>
              &nbsp;
              <v-btn
                text
                icon
                :class="{ 'is-active': isActive.heading({ level: 1 }) }"
                @click.prevent="commands.heading({ level: 1 })"
              >
                <b>H1</b>
              </v-btn>
              <v-btn
                text
                icon
                :class="{ 'is-active': isActive.heading({ level: 2 }) }"
                @click.prevent="commands.heading({ level: 2 })"
              >
                <b>H2</b>
              </v-btn>
              <v-btn
                text
                icon
                :class="{ 'is-active': isActive.heading({ level: 3 }) }"
                @click.prevent="commands.heading({ level: 3 })"
              >
                <b>H3</b>
              </v-btn>
              <v-btn
                text
                icon
                :class="{ 'is-active': isActive.heading({ level: 4 }) }"
                @click.prevent="commands.heading({ level: 4 })"
              >
                <b>H4</b> </v-btn
              >&nbsp;
              <button
                class="menubar__button"
                :class="{ 'is-active': isActive.bullet_list() }"
                @click.prevent="commands.bullet_list"
              >
                <v-icon>mdi-format-list-bulleted</v-icon>
              </button>

              <button
                class="menubar__button"
                :class="{ 'is-active': isActive.ordered_list() }"
                @click.prevent="commands.ordered_list"
              >
                <v-icon>mdi-numeric</v-icon>
              </button>
              &nbsp;
              <button
                class="menubar__button"
                :class="{ 'is-active': isActive.code() }"
                @click.prevent="commands.code"
              >
                红
              </button>
              &nbsp;
              <button
                class="menubar__button"
                :class="{ 'is-active': isActive.blockquote() }"
                @click.prevent="commands.blockquote"
              >
                块
              </button>
              &nbsp;
              <button
                class="menubar__button"
                :class="{ 'is-active': isActive.code_block() }"
                @click.prevent="commands.code_block"
              >
                红段
              </button>
              &nbsp;
              <button class="menubar__button" @click.prevent="commands.undo">
                <v-icon>mdi-undo</v-icon>
              </button>

              <button class="menubar__button" @click.prevent="commands.redo">
                <v-icon>mdi-redo</v-icon>
              </button>
              &nbsp;
              <v-btn text icon @click.prevent="loadImage(commands.image)">
                <v-icon>mdi-image</v-icon>
              </v-btn>

              <button
                class="menubar__button"
                @click.prevent="commands.horizontal_rule"
              >
                <v-icon>mdi-color-helper</v-icon>
              </button>

              <button
                class="menubar__button"
                @click.prevent="commands.superscript"
              >
                ²³
              </button>
              <button
                class="menubar__button"
                @click.prevent="commands.subscript"
              >
                sub
              </button>

              <button
                class="menubar__button"
                @click.prevent="
                  commands.createTable({
                    rowsCount: 3,
                    colsCount: 3,
                    withHeaderRow: false,
                  })
                "
              >
                <v-icon>mdi-table-large</v-icon>
              </button>

              <span v-if="isActive.table()">
                <button
                  class="menubar__button"
                  @click.prevent="commands.deleteTable"
                >
                  <v-icon>mdi-tab-unselected</v-icon>
                </button>
                <button
                  class="menubar__button"
                  @click.prevent="commands.addColumnBefore"
                >
                  <v-icon>mdi-table-column-plus-before</v-icon>
                </button>
                <button
                  class="menubar__button"
                  @click.prevent="commands.addColumnAfter"
                >
                  <v-icon>mdi-table-column-plus-after</v-icon>
                </button>
                <button
                  class="menubar__button"
                  @click.prevent="commands.deleteColumn"
                >
                  <v-icon>mdi-table-column-remove</v-icon>
                </button>
                <button
                  class="menubar__button"
                  @click.prevent="commands.addRowBefore"
                >
                  <v-icon>mdi-table-row-plus-before</v-icon>
                </button>
                <button
                  class="menubar__button"
                  @click.prevent="commands.addRowAfter"
                >
                  <v-icon>mdi-table-row-plus-after</v-icon>
                </button>
                <button
                  class="menubar__button"
                  @click.prevent="commands.deleteRow"
                >
                  <v-icon>mdi-table-row-remove</v-icon>
                </button>
                <button
                  class="menubar__button"
                  @click.prevent="commands.toggleCellMerge"
                >
                  merge
                </button>
              </span>
              <!-- <span style="float: right"
                >Char Count：{{
                  editor ? editor.getHTML().length - 7 : 0
                }}</span
              > -->
            </div>
          </div>
        </div>
      </EditorMenuBar>

      <EditorContent
        class="editor__content"
        :class="{ 'editor-box': editable, 'is-disabled': !editable }"
        :editor="editor"
      />
    </v-card>
  </ClientOnly>
</template>

<script>
import ImageUpload from "../../plugins/ImageUpload";
import { Editor, EditorContent, EditorMenuBar } from "tiptap";
import {
  Image,
  Blockquote,
  CodeBlock,
  HardBreak,
  Heading,
  HorizontalRule,
  OrderedList,
  BulletList,
  ListItem,
  TodoItem,
  TodoList,
  Bold,
  Code,
  Italic,
  Link,
  Strike,
  Underline,
  History,
  Search,
  Table,
  TableHeader,
  TableCell,
  TableRow,
} from "tiptap-extensions";
import { Superscript } from "tiptap-extension-superscript";
import { Subscript } from "tiptap-extension-subscript";

//https://tiptap.dev/
export default {
  components: {
    EditorContent,
    EditorMenuBar,
  },
  model: {
    prop: "value",
    event: "update",
  },

  props: {
    value: { type: String, default: "" },
    hideBar: { type: Boolean, default: false },
    editable: { type: Boolean, default: true },
  },

  data() {
    return {
      editor: {},

      content: "",

      linkUrl: null,
      linkMenuIsActive: false,
    };
  },
  computed: {},
  watch: {},

  created() {
    this.content = this.value;

    this.editor = new Editor({
      editable: this.editable,
      onUpdate: ({ state, getHTML, getJSON, transaction }) => {
        //console.log(state, transaction);
        //console.log(getHTML(), getJSON());
        let contentHtml = getHTML();
        // contentHtml = contentHtml.substr(3); //remove first 3 letters <p>
        //contentHtml = contentHtml.slice(0, -4); //remove last 4 letters </p>
        this.$emit("update", contentHtml);
      },

      content: this.content,
      extensions: [
        new Blockquote(),
        new BulletList(),
        new CodeBlock(),
        new HardBreak(),
        new HorizontalRule(),
        new ListItem(),
        new OrderedList(),
        new TodoItem(),
        new TodoList(),
        new Link(),
        new Code(),
        new Italic(),
        new History(),
        new Search({
          disableRegex: false,
        }),

        new Heading({
          levels: [1, 2, 3, 4],
        }),
        new Bold(),
        new Underline(),
        new Strike(),
        new Image(),
        new ImageUpload(),
        new Table({
          resizable: true,
        }),
        new TableHeader(),
        new TableCell(),
        new TableRow(),

        new Superscript(),
        new Subscript(),
      ],
    });
  },

  beforeDestroy() {
    this.editor?.destroy();
  },
  methods: {
    showLinkMenu(attrs) {
      this.linkUrl = attrs.href;
      this.linkMenuIsActive = true;
      this.$nextTick(() => {
        this.$refs.linkInput.focus();
      });
    },
    hideLinkMenu() {
      this.linkUrl = null;
      this.linkMenuIsActive = false;
    },
    setLinkUrl(command, url) {
      command({ href: url });
      this.hideLinkMenu();
    },

    loadImage: function (command) {
      const src = prompt("Enter the url of your image here");
      if (src !== null) {
        command({
          src,
        });
      }
    },

    transferContent: function (content) {
      if (content == null) return "";

      let string = "";
      var contentArray = content.split("");
      for (var i = 0; i < contentArray.length; i++) {
        var c = contentArray[i];
        if (c == '"') string += '\\"';
        else if (c == "“") string += '\\"';
        else if (c == "‘") string += "\\'";
        else if (c == "'") string += "\\'";
        else if (c == "\\") string += "\\\\";
        else string += c;
      }
      return string;
    },
  },
};
</script>

<style lang="scss">
#container {
  p {
    code {
      text-indent: 0 !important;
    }
  }

  pre {
    code {
      text-indent: 1.2em !important;
    }
  }

  p {
    text-indent: 2em;
  }

  li {
    p {
      text-indent: 0 !important;
    }
  }

  ul {
    padding-left: 50px !important;
    display: block !important;
    list-style-type: square !important;
    line-height: 1.2rem !important;

    li:not(:last-child) {
      p {
        margin-bottom: 0 !important;
      }
    }
  }

  ol {
    padding-left: 50px !important;

    li:not(:last-child) {
      p {
        margin-bottom: 0 !important;
      }
    }
  }

  blockquote {
    display: block;
    margin-top: 1em;
    margin-bottom: 1em;
    margin-left: 40px;
    margin-right: 40px;

    border-left: 3px solid rgba(0, 0, 0, 0.2);
    color: rgba(57, 4, 248, 0.8);
    padding-left: 0.8rem;
    font-style: italic;
  }
}
</style>

<style>
.editor-box-disabled > * {
  font-weight: 500;
}
.editor-box > * {
  border-color: #312f52 !important;
  border-style: solid;
  border-width: 1px;
  padding: 20px !important;
}

.editor__content {
  font-size: 1.3rem;
}

.is-active {
  border-color: #312f52 !important;
  border-style: solid;
  border-width: 1px;
}
</style>

<style lang="scss">
.menubar {
  margin-bottom: 1rem;
  transition: visibility 0.2s 0.4s, opacity 0.2s 0.4s;

  &.is-hidden {
    visibility: hidden;
    opacity: 0;
  }

  &.is-focused {
    visibility: visible;
    opacity: 1;
    transition: visibility 0.2s, opacity 0.2s;
  }

  &__button {
    font-weight: bold;
    display: inline-flex;
    background: transparent;
    border: 0;
    color: black;
    padding: 0.2rem 0.5rem;
    margin-right: 0.2rem;
    border-radius: 3px;
    cursor: pointer;

    &:hover {
      background-color: rgba(black, 0.05);
    }

    &.is-active {
      background-color: rgba(black, 0.1);
    }
  }

  span#{&}__button {
    font-size: 13.3333px;
  }
}

.editor {
  position: relative;
  margin: 0 auto;

  &__content {
    overflow-wrap: break-word;
    word-wrap: break-word;
    word-break: break-word;

    * {
      caret-color: currentColor;
    }

    pre {
      padding: 0.7rem 1rem;
      border-radius: 5px;
      background: black;
      color: white;
      font-size: 0.8rem;
      overflow-x: auto;

      code {
        display: block;
      }
    }

    p code {
      padding: 0.2rem 0.4rem;
      border-radius: 5px;
      font-size: 0.8rem;
      font-weight: bold;
      background: rgba(black, 0.1);
      color: rgba(black, 0.8);
    }

    ul,
    ol {
      padding-left: 1rem;
    }

    li > p,
    li > ol,
    li > ul {
      margin: 0 !important;
      padding: 0 !important;
    }

    a {
      color: inherit;
    }

    blockquote {
      border-left: 3px solid rgba(black, 0.1);
      color: rgba(black, 0.8);
      padding-left: 0.8rem;
      font-style: italic;

      p {
        margin: 0;
      }
    }

    img {
      max-width: 100%;
      border-radius: 3px;
    }

    table {
      border-collapse: collapse;
      table-layout: fixed;
      background-color: white !important;
      margin: 0;
      overflow: hidden;

      tr:nth-child(even) {
        background-color: #f4f4f4;
      }

      td,
      th {
        text-align: center;
        vertical-align: middle;
        min-width: 1em;
        border: 2px solid #888;
        padding: 10px;
        vertical-align: top;
        -webkit-box-sizing: border-box;
        box-sizing: border-box;
        position: relative;
        > * {
          margin-bottom: 0;
        }
      }

      th {
        font-weight: bold;
        text-align: center;
      }

      .selectedCell:after {
        z-index: 2;
        position: absolute;
        content: "";
        left: 0;
        right: 0;
        top: 0;
        bottom: 0;
        background: rgba(200, 200, 255, 0.4);
        pointer-events: none;
      }

      .column-resize-handle {
        position: absolute;
        right: -2px;
        top: 0;
        bottom: 0;
        width: 4px;
        z-index: 20;
        background-color: #adf;
        pointer-events: none;
      }
    }

    .tableWrapper {
      margin: 1em 0;
      overflow-x: auto;
    }

    .resize-cursor {
      cursor: ew-resize;
      cursor: col-resize;
    }
  }
}
</style>

<style lang="stylus" scoped>
.v-sheet.v-card:not(.v-sheet--outlined) {
     box-shadow: none
}
.v-sheet.v-card:not(.v-sheet--outlined) {
     box-shadow: none
}
</style>
