import MarkdownIt from "markdown-it";
import hljs from "highlight.js/lib/core";
import bash from "highlight.js/lib/languages/bash";
import css from "highlight.js/lib/languages/css";
import javascript from "highlight.js/lib/languages/javascript";
import json from "highlight.js/lib/languages/json";
import python from "highlight.js/lib/languages/python";
import xml from "highlight.js/lib/languages/xml";
import yaml from "highlight.js/lib/languages/yaml";

for (const [name, syntax] of Object.entries({ bash, css, javascript, json, python, xml, yaml })) {
  hljs.registerLanguage(name, syntax);
}

// 仅在构建时解析 Markdown。禁用原始 HTML，未知代码语言由 MarkdownIt 转义。
const markdown = new MarkdownIt({
  html: false,
  highlight(code, language) {
    if (!language || !hljs.getLanguage(language)) return "";
    return hljs.highlight(code, { language, ignoreIllegals: true }).value;
  },
});

export function renderMarkdown(source) {
  return markdown.render(source);
}

export function renderInline(source) {
  return markdown.renderInline(source);
}
