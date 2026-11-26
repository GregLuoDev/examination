import { Mark } from "tiptap";
import { markInputRule, markPasteRule, toggleMark } from "tiptap-commands";

export class Superscript extends Mark {
  get name() {
    return "superscript";
  }

  get schema() {
    return {
      parseDOM: [{ tag: "sup" }],
      toDOM: () => ["sup", 0],
    };
  }

  keys({ type }) {
    return { "Mod-;": toggleMark(type) };
  }

  commands({ type }) {
    return () => toggleMark(type);
  }

  inputRules({ type }) {
    return [markInputRule(/(?:^|[^^])(\^([^^]+)\^)$/, type)];
  }

  pasteRules({ type }) {
    return [markPasteRule(/\^([^^]+)\^/g, type)];
  }
}

export class Subscript extends Mark {
  get name() {
    return "subscript";
  }

  get schema() {
    return {
      parseDOM: [{ tag: "sub" }],
      toDOM: () => ["sub", 0],
    };
  }

  keys({ type }) {
    return { "Mod-,": toggleMark(type) };
  }

  commands({ type }) {
    return () => toggleMark(type);
  }

  inputRules({ type }) {
    return [markInputRule(/(?:^|[^~])(~([^~]+)~)$/, type)];
  }

  pasteRules({ type }) {
    return [markPasteRule(/~([^~]+)~/g, type)];
  }
}
