# Swartz 的工程笔记

适用于 GPT、Codex、Antigravity 和其他写作工具。所有投稿均使用标准 Jekyll Markdown。

1. 开始编辑前拉取最新 main，检查工作区与目标文章，保留其他人的修改。每项任务独立分支，避免多个工具同时改同一文件。
2. 新文复制 _templates/post.md 到 _posts/YYYY-MM-DD-english-slug.md。使用上海日期，文件名和 date 一致，slug 全站唯一，只用小写字母、数字和短横线。修改已有文章时保留文件名、发布日期和原链接。
3. 填写 title、date、summary、tags。正文从导语开始，用二级标题分节。代码块注明语言，命令和实验结果要核实，注明外部来源。区分设计草案与已实现功能。
4. 插图放在 images/posts/<slug>/，用 /images/posts/<slug>/文件名 引用并写明替代文字。不得加入凭证、私有日志或未授权材料。仓库公开，草稿和分支也可能被访问。
5. 日常写作只改文章和相应图片。首页、归档、标签、搜索和订阅由 Jekyll 生成，无需维护索引。示例含 Liquid 标记时用 raw 块保护。
6. 按 README.md 构建并核对文章、代码块、图片、标签和搜索。检查 git diff 和 git status。默认提交供审阅的变更，只有明确要求发布时才合入 main。不要强推或重写历史。
