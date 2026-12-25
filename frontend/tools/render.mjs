// Compiles a TSX snippet and prints the HTML that its show(...) call renders.
import * as React from "react";
import { renderToString } from "react-dom/server";
import ts from "typescript";

const { outputText } = ts.transpileModule(process.argv[2], {
  compilerOptions: { jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2022 },
});
// React puts <!-- --> between neighbouring text nodes; the user never sees it.
const show = (el) => console.log(renderToString(el).replaceAll("<!-- -->", ""));
new Function("React", "show", outputText)(React, show);
