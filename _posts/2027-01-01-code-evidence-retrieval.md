---
title: "面向 Agent 的源码证据检索：L1 → L2 → L3 分层取证"
date: 2027-01-01 07:30:00 +0800
summary: "用两张图讲清 Agent 如何从文本速查、语义与构建依赖到大仓多模块拓扑逐层取证，以及一次变更影响面分析如何按需下钻、命中即止、失败时显式降级。"
tags: ["AI Engineering", "Agent", "AI Infra", "架构设计"]
---

前两篇把研发基建收口为[确定性 CLI](/posts/ai-infra-cli/)，并通过[统一鉴权中心](/posts/ai-infra-auth/)让 Agent 可以在云端复用。接下来的卡点是：Agent 改代码、查问题时，如何拿到**可核验的源码证据**，而不是把整文件塞进上下文后靠模型猜。

本篇的判断是：源码检索应按问题复杂度分为三层，**L1 文本速查、L2 语义与构建依赖、L3 大仓与多模块拓扑**，逐层下钻，且每层都返回统一格式的结构化证据。

## 分层架构：三层各回答什么问题

![源码证据检索三层架构：L1 用 grep、文件树、Git Diff/Blame 做零索引文本速查，适合定位报错和字符串；L2 用 SCIP 符号索引、CMake/deps.dot 和编译数据库追踪调用链与构建目标，是仓内核心；L3 用多模块依赖图谱、API/Proto 契约和模块 Owner 收敛跨仓影响；无论命中哪层都返回文件行号、依赖路径、影响面清单与快照版本](/images/posts/code-evidence-retrieval/layers.png)

- **L2 是投入重点**：多数“改了会影响谁”的问题在单仓内即可闭环，SCIP 符号引用加上构建依赖图，比纯文本匹配精确得多。
- **L3 的成本在维护**：跨仓图谱必须由 CI 定时刷新并标注快照版本，否则会给出过期结论。

## 按需下钻：一次影响面分析如何路由

![一次变更影响面分析的路由：任务输入后先走 L1 锁定入口符号与行号，局部改动命中即止；涉及对外接口或多文件引用则升级到 L2 追踪调用链与构建目标，单仓闭环即输出调用方与必跑单测；触及公共头文件、二方库或跨仓契约再升级到 L3，输出带文件行号、依赖路径与责任人的完整报告；索引缺失或快照滞后时显式降级为 L1 并标注置信度](/images/posts/code-evidence-retrieval/flow.png)

降级不是失败：索引缺失时退回 L1 仍可给出部分证据，关键是**在输出中标明置信度与盲区**，交由人工复核，绝不静默伪造完整影响面。

L2 的两类索引都可由公开工具生成，例如：

```bash
# CMake 构建目标依赖图（Graphviz dot）
cmake -S . -B build \
  --graphviz=build/deps.dot

# 编译数据库，供 SCIP 等语义索引器使用
cmake -S . -B build \
  -DCMAKE_EXPORT_COMPILE_COMMANDS=ON
```

## 参考资料

- [SCIP Code Intelligence Protocol](https://github.com/sourcegraph/scip)
- [CMake `--graphviz` 选项](https://cmake.org/cmake/help/latest/module/CMakeGraphVizOptions.html)
- [CMAKE_EXPORT_COMPILE_COMMANDS](https://cmake.org/cmake/help/latest/variable/CMAKE_EXPORT_COMPILE_COMMANDS.html)
