export const SETNOS = [
  21,
  22,
  23,
  24,
  25,
  26,
  27,
  28,
  29,
  30,
  31,
  32,
  33,
  34,
  35,
  11,
  12,
  13,
  14,
  15,
  16,
  17,
  18,
  19,
  20,
  1,
  2,
  3,
  4,
  5,
  6,
  7,
  8,
  9,
  10,
  -1,
];

export const QUESTION_TYPE = Object.freeze({
  Reading: "Reading",
  Maths: "Maths",
  ThinkingSkills: "Thinking Skills",
});

export const QUESTION_LEVEL = Object.freeze({
  Easy: "Easy",
  Medium: "Medium",
  Difficult: "Difficult",
});

export const PEOPLE_TYPES = Object.freeze({
  User: "User",
  Employee: "Employee",
  Manager: "Manager",
});

export const ITEMS_PER_PAGE = 50;
export const ITEMS_PER_PAGE_LIST = [
  3,
  5,
  10,
  15,
  20,
  25,
  30,
  50,
  100,
  150,
  200,
  300,
  500,
];

export const PERMISSION_OPTIONS = Object.freeze({
  EditAll: {
    label: "Edit All(excludes permission)",
    value: "EditAll",
    color: "primary",
  },
});

export const DEFAULT_PERSON = Object.freeze({
  type: "",
  givenname: "",
  mobile: "",
  email: "",
  address: "",
  note: "",
  setting: "",
  permission: "",
  refNo: "",
  lastModifiedTime: "",
});

export default {
  MaxValue: 999999999,

  QuestionLabels: [
    "Multi Residential",
    "Residential",
    "Commercial",
    "Special",
    "Relationship",
    "Cash",
  ],
  QuestionDistance: ["Sydney Metro", "< 100KMs", "> 100 KMs"],
  QuestionTags: ["Pickup Only", "Delivery Only", "Supply and Install"],
  QuestionAccess: ["Lifts", "Hills", "Staircase", "Standard"],
  QuestionParkings: ["Offstreet", "Garage", "Loading Dock", "Difficult"],

  Languages: ["English", "Mandarin", "Cantonese"],
};
