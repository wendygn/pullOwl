import stylistic from "@stylistic/eslint-plugin";
import noConditionalSpread from "./rules/no-conditional-spread.js";

export default {
  ...stylistic,
  rules: {
    ...stylistic.rules,
    "no-conditional-spread": noConditionalSpread,
  },
};
