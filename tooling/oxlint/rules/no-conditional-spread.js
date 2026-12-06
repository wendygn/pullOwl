export default {
  meta: {
    type: "problem",
    docs: {
      description: "Disallow conditional expressions as spread arguments",
    },
    schema: [],
    messages: {
      unexpected: "Do not use a conditional expression as a spread argument.",
    },
  },
  create(context) {
    function check(node) {
      if (["ConditionalExpression", "LogicalExpression"].includes(node.argument.type)) {
        context.report({ node: node.argument, messageId: "unexpected" });
      }
    }

    return {
      SpreadElement: check,
      JSXSpreadAttribute: check,
    };
  },
};
