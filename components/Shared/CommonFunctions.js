import { sum, map, uniq, filter, find, propEq, values } from "ramda";

export default {
  generatePersonText(person, dontNeedType = false) {
    return (
      (!dontNeedType ? person.type + " - " : "") +
      (person.givenname ? person.givenname + " " : "") +
      (person.surname ? person.surname + ". " : "") +
      (person.company ? "Company:" + person.company + ". " : "") +
      (person.category ? "Category:" + person.category + ". " : "") +
      (person.mobile ? "P:" + person.mobile + ". " : "") +
      (person.email ? "E:" + person.email + ". " : "") +
      (person.suburb ? "Suburb:" + person.suburb + ". " : "")
      //+ (person.address ? "A:" + person.address : "")
    );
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

  filterByName(items) {
    return filter((i) => !!i.name, items);
  },

  refineData(items) {
    return filter((i) => !!i, uniq(items));
  },
};
