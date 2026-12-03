# AI Hub

基于 RC51 Beta 1 的首页与生图流程重新实现的独立静态演示。工作室中的提示词、画幅和图片均在浏览器中处理。图片来自随站附带的两张预置插画。

本地预览可从仓库根目录运行 `python -m http.server 8000`，然后访问 `/` 或 `/studio/`。

GitHub Pages 可从 `main` 分支的根目录发布。`.nojekyll` 将静态文件原样发布，`studio/index.html` 支持子路由直接打开和刷新。可在仓库的 Pages 设置中下线。
