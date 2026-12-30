# Swartz 的工程笔记

[博客首页](https://swartzmss.github.io/) · [写作规范](AGENTS.md) · [文章模板](_templates/post.md)

GitHub Pages 从 main 根目录构建 Jekyll。无需数据库或额外的发布服务。文章目录为 _posts，永久链接为 /posts/英文短名/。

## 写作

将本仓库作为独立项目打开，告诉 GPT 或 Antigravity 先读 AGENTS.md。每篇文章对应一个 Markdown 文件。新文章使用 YYYY-MM-DD-english-slug.md 命名，替换模板中的标题、日期、摘要和标签。请勿直接编辑生成目录。

## 本地预览

安装 Ruby 和 Bundler 后运行

~~~sh
bundle install
bundle exec jekyll serve
~~~

打开 http://localhost:4000/ 。提交前运行以下检查。

~~~sh
bundle exec jekyll build --strict_front_matter
git diff --check
~~~

合入 main 后检查 GitHub Pages 部署结果和 /feed.xml。公开仓库不适合存储保密草稿。
