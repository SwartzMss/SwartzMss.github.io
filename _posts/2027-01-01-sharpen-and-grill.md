---
title: "Sharpen 与 Grill：Agent 何时该追问？"
date: 2027-01-01 07:52:00 +0800
summary: "Sharpen 补验证方法，Grill 问业务取舍。用一个限流案例和一张四象限图，判断何时该追问。"
tags: ["AI Engineering", "Agent", "Skill", "CLI", "需求澄清"]
---

目标明确后，**Sharpen 优先，Grill 按需触发。** 能查到的事实，Agent 自己查。能用实验验证的差异，Agent 先验证。需要人做取舍时，再带着结果和建议去问。

假设团队要给 CLI 加限流，需求方只说了一句「先简单一点，限制一下频率就行了」。

接下来，Agent 列出固定窗口、滑动窗口、令牌桶，让需求方三选一。需求方选了滑动窗口，Agent 又自行决定让超限请求排队。测试都过了，接入流水线才发现，第 11 次调用要等将近一分钟。调用方本来就有重试机制，只想马上拿到一个错误码。

Agent 认真问了一个技术问题，却替调用方做了一个产品决定。

![先用 Sharpen 设计跨分钟测试，Agent 推演出 0.2 秒内可能放行 20 次。再用 Grill 确认下游要求任意连续 60 秒最多放行 10 次。在超限立即拒绝的约定下，验收时第一批放行 10 次，第二批拒绝 10 次。](/images/posts/sharpen-and-grill/questions.png)

## 两个 Skill，各自补了什么？

Lauren Tan 在 pstack 里的 `/sharpen` 会重写任务提示词，补上专业人员会查的原始材料、会用的方法，以及能独立检验结果的证据。**它交付的是改写后的提示词。** 做原型、跑实验，留给接手任务的 Agent。

Matt Pocock 的 `/grill-me` 则会沿着方案里的决策逐轮追问。能查到的事实由 Agent 去查，有依赖的问题等前面的选择敲定后再问。需要把术语和架构决策一并记下来，可以用 `/grill-with-docs`。

## 这 20 次算超限吗？

先用 Sharpen 设计一个跨分钟的测试。假设同一调用方每分钟最多发 10 次请求，超限立即拒绝。让 Agent 推演一下，整分前后各发 10 次，两批只隔 0.2 秒，会发生什么？

如果计数器在整分清零，20 次请求就会全部放行。此时，Grill 要问的就从「选哪种算法」变成了**「下游能接受这 20 次请求吗？」**

![整分前 0.1 秒和整分后 0.1 秒各发 10 次请求。按自然分钟清零会放行 20 次，按任意连续 60 秒限制只放行前 10 次。](/images/posts/sharpen-and-grill/window.png)

如果上游接口已经规定按自然分钟结算，Agent 查完接口文档，就可以按这个约定写测试。再让用户挑一次算法，反而可能引入一套和上游不同的规则。

如果团队自己定规则，目标是保护下游服务，就把图里的两种结果交给下游负责人确认。假如对方要求任意连续 60 秒内最多放行 10 次，就把「第二批 10 次全部拒绝」写进验收条件。

实验能展示两种规则的后果。**哪种后果可以接受，才是需要确认的部分。**

## 第 11 次请求，谁来等？

再回到开头的流水线。即使约定了任意连续 60 秒最多放行 10 次，CLI 仍然可以排队等待，也可以立即报错。这里要问的是**「超限后，谁负责重试？」**

假设双方约定任意连续 60 秒最多放行 10 次，由流水线负责重试，交给编码 Agent 的任务就可以写得很短：

> 用可控时钟模拟同一调用方在第 0 秒连续发出 10 次请求，第 1 秒再发 1 次。断言第 11 次立即以非零退出码返回，提示 59 秒后可重试。检查下游实际只收到了 10 次请求，CLI 没有休眠或自行重试。

只检查下游收到了 10 次请求，排队和拒绝都可能通过。**加上「时钟停在第 1 秒时，命令已经退出」这条断言，才能抓到开头那个问题。**

## 用一张四象限图选 Skill

查完代码和文档，看看还缺什么。是缺一个业务决定，还是缺一套验证方法？

![业务取舍和验证方法都明确时直接执行。只缺验证方法用 Sharpen，只缺业务决定用 Grill。两者都缺时，先用 Sharpen 设计验证，再用 Grill 确认取舍。](/images/posts/sharpen-and-grill/quadrants.png)

拿开头的例子来说，如果已经有了跨分钟测试，只差确认谁负责重试，直接用 Grill。反过来，如果流水线已经约定超限立即报错，团队却不知道怎么测出 CLI 是否在排队，就用 Sharpen 补上「时钟停在第 1 秒」这个验收条件。

**如果连目标都没定，先用 Grill。** 比如先问「限流是为了遵守上游配额，还是为了保护下游服务？」这个答案决定了下一步该查配额文档，还是测下游能承受多大的突发流量。

[系列总纲](/posts/ai-engineering-roadmap/)里谈到人和 Agent 的分工。落在一条需求上，可以用一个小问题检验这次追问值不值得：**用户换一个答案，哪条验收测试会跟着变？**

## 参考资料

- Cursor pstack · [sharpen](https://github.com/cursor/plugins/blob/main/pstack/skills/sharpen/SKILL.md)
- Matt Pocock · [grill-me](https://github.com/mattpocock/skills/blob/main/skills/productivity/grill-me/SKILL.md) 与 [grilling](https://github.com/mattpocock/skills/blob/main/skills/productivity/grilling/SKILL.md)
- Matt Pocock · [grill-with-docs](https://github.com/mattpocock/skills/blob/main/skills/engineering/grill-with-docs/SKILL.md) 与 [domain-modeling](https://github.com/mattpocock/skills/blob/main/skills/engineering/domain-modeling/SKILL.md)
