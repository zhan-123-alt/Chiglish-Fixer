# Chinglish Fixer · 中式英语诊疗室

一个用来检查中式英语表达的小工具，纯 HTML + CSS + 原生 JavaScript，没有依赖，也不需要后端。

## 能做什么

贴一段英文，工具用 48 条正则规则找出常见的中式表达，标出位置，给一两个更自然的改法，并解释为什么会中式。适合自查英文作文，也可以用来过一遍汉英机器翻译的译文。

规则按五类分组：直译硬伤、语法负迁移、词语搭配、冗余累赘、语用失误。完整对照见 [RULES.md](RULES.md)。

## 怎么运行

最简单：直接用浏览器打开 `index.html`。

或者起一个本地静态服务：

```bash
python3 -m http.server 8000
# 访问 http://localhost:8000
```

## 文件结构

```
├── index.html      页面结构
├── style.css       样式
├── rules.js        48 条规则与分类定义
├── app.js          匹配、去重叠、评分与界面渲染
├── RULES.md        规则对照表
└── LICENSE         MIT
```

## 已知不足

规则是字面匹配，不看上下文，会有漏检和误报；改写建议需要结合具体语境自己判断。

## GitHub Pages

仓库推送后，在 Settings → Pages → Source 选择 `main` 分支根目录即可启用，访问地址为 `https://<用户名>.github.io/<仓库名>/`。

> （注：部分内容由豆包 AI 生成）