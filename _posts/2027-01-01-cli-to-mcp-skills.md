---
title: "CLI 上云，四个 Skill 怎么用？"
date: 2027-01-01 08:29:00 +0800
summary: "从「把 CLI 搬到云端」到「谁能查这条流水线」，用四轮对话演示如何复述目标、设计验证、确认取舍和划分接口。"
tags: ["AI Engineering", "Agent", "AI Infra", "Skill", "CLI", "需求澄清"]
---

> 把现有 CLI 搬到云端，通过 MCP 给所有工程师用。

如果 Agent 把上云理解成省去安装，它可能先写部署脚本。假如团队真正想统一管理权限，首先要验证的却是**甲查过一条流水线后，没权限的乙能不能看到甲的结果？**

**开工前先复述目标，确认后再设计验证方法。** 问清取舍，再定接口。

![先用 In-your-own-words 发现目标是统一权限，再用 Sharpen 设计双人查询，用 Grill 确认两层权限都要通过，最后用 Architect 划分入口和 GitLab 的职责。](/images/posts/cli-to-mcp-skills/conversation.png)

下面是同一段会话的模拟记录。Grill 用的是 Matt Pocock 的 `/grill-me`，其余三个 Skill 来自 pstack。每节开头的提示词都可以复制。没安装对应 Skill 时，去掉第一行命令即可。

## 1. 先让 Agent 复述

```text
/in-your-own-words

把现有 CLI 搬到云端，
通过 MCP 给所有工程师用。
复述目标，单列你的推测。
暂不设计方案。
```

**Agent**

> 已确认的是，你希望工程师能通过 MCP 调用现有 CLI 的能力。我猜团队想省去逐台安装、升级 CLI 的麻烦，对吗？

**需求方**

> 安装是小事。真正的问题是，一个人能在本地查什么，搬到云端以后会不会变？第一版只考虑查询 GitLab 流水线状态，还要能统一收回某个人的云端查询权限。

这就是 `/in-your-own-words` 在开工前的用处。它复述的是对方想解决的问题。把推测单列出来是这次额外加的要求，方便对方纠正。假如只复述「你想把 CLI 搬上云」，双方很可能都点头，误解却还在。

## 2. 怎么验证权限？

```text
/sharpen

只查 GitLab 流水线状态。
目标是统一管理云端查询权限。
重写任务，列出源码入口、
验证方法和待定规则。
```

**Agent 改写后的任务**

> 沿着现有 CLI 的查询入口，找出身份从哪里来、在哪里调用 GitLab、是否有结果缓存。用两个测试账号查询同一项目的同一条流水线，先让有权限的甲查，再换没有项目权限的乙查。最后只撤销甲的云端查询权限，让甲再查一次。
>
> 对每次请求，记录团队策略的判定、是否调用 GitLab、使用哪个测试身份，以及调用方最终看到了什么。先列出需要确认的放行规则，再写预期结果。

为什么要让甲先查？如果系统缓存了上一次成功的结果，只用乙做一次空缓存测试，就看不到跨账号误用结果的问题。测试时要保留这个顺序。

到这一步，Sharpen 交付的是**改写后的任务**。这段话还不能当作测试报告。

## 3. 让需求方决定谁能查

```text
/grill-me

沿用上面的双人查询场景。
代码里能查到的事实请自己查。
只问会改变验收的选择，
每个问题都给出建议和理由。
```

**Agent 第一轮**

> 乙属于允许使用云端工具的团队，但在 GitLab 里没有这个项目的读取权限。要让乙看到流水线状态吗？建议拒绝，保留 GitLab 的项目边界。

**需求方**

> 拒绝。按个人项目权限来。

**Agent 第二轮**

> 甲仍有 GitLab 权限，团队刚撤销他的云端查询权限。下次查询能返回旧缓存吗？建议先查团队策略，撤权生效后就拒绝。

**需求方**

> 同意。云端入口要拦住，甲在 GitLab 本身的权限保持不变。

两轮回答合起来，才有了这条验收规则。**团队允许，且当前用户有对应的 GitLab 权限，云端才能返回状态。**

![验收预期为甲有两层权限时返回状态，乙缺少 GitLab 项目权限时拒绝，甲被撤销云端权限后在入口拒绝且不调用 GitLab。](/images/posts/cli-to-mcp-skills/acceptance.png)

## 4. 用三次查询选架构

```text
/architect

为三次查询设计两种方案。
画出调用路径与接口。
谁传递身份？谁检查权限？
哪条测试能发现设计有误？
先不写实现。
```

**Agent 给出的两种草图**

- **方案 A，复用 CLI 子进程。** MCP 入口检查团队策略，再为当前请求启动 CLI，由 CLI 以该用户的 GitLab 身份查询。先确认 CLI 能为单次调用指定身份，且不会读取其他用户的本地配置。
- **方案 B，提取查询模块。** MCP 入口检查团队策略，随后把本次请求的身份上下文传给查询模块。CLI 和 MCP 共用查询逻辑，GitLab 仍按当前用户的权限决定是否返回状态。

假设查过源码，发现 CLI 只会从当前机器的默认配置读取账号。这个前提下，示例选择 **B**。代价是要改造已有调用路径，好处是身份直接出现在接口上，评审时能看出调用方有没有传错。

```typescript
type PipelineRef = {
  projectId: number
  pipelineId: number
}

interface Reader {
  status(
    caller: Caller,
    ref: PipelineRef
  ): Promise<Status>
}
```

这是接口草图。`Caller` 由服务端依据已验证的会话构造。工具调用者只提交项目和流水线编号。访问 GitLab 时另取适用于 GitLab 的用户授权，不能把发给 MCP 服务的令牌原样转交给 GitLab（MCP 只是把本地 CLI 暴露到云端的一种入口协议，背后的鉴权边界与[统一鉴权中心](/posts/ai-infra-auth/)一致）。

评审时，把后两次查询都放回这张草图里：其一，若系统引入结果缓存，缓存键必须包含 `caller` 身份（或禁止跨用户共享缓存），否则乙会复用甲的查询结果；其二，即使 GitLab 仍允许甲读取，团队策略拒绝后，入口也应直接返回拒绝，测试除了检查返回值，还要断言 **`Reader.status` 的调用次数为零**。

## 下次从哪一步开始？

目标有歧义，先让 Agent 复述。目标明确但不知道怎么证明做对了，用 Sharpen。不同答案会改变验收结果，用 Grill。等到需要确定接口和模块边界，再用 Architect。

如果手里已经有这三条验收用例，直接交给 Architect 就够了。想一次发完，可以把这段接在需求后面。

```text
先复述我的目标，标出推测。
关键目标有歧义时先问我。

目标明确后，查源码和文档，
设计能暴露错误的验证用例。
能验证的技术问题先验证。

需要我取舍时，给出选项、
后果和建议，等我回答。

如果涉及接口或模块边界，
给出两种方案，并用同一组
验收用例说明取舍。
```

选用 Skill 可以参考[上一篇的四象限图](/posts/sharpen-and-grill/)。云端权限如何分工，见[统一鉴权中心的设计](/posts/ai-infra-auth/)。

## 参考资料

- Cursor pstack · [in-your-own-words](https://github.com/cursor/plugins/blob/main/pstack/skills/in-your-own-words/SKILL.md)、[sharpen](https://github.com/cursor/plugins/blob/main/pstack/skills/sharpen/SKILL.md)、[architect](https://github.com/cursor/plugins/blob/main/pstack/skills/architect/SKILL.md)
- Matt Pocock · [grill-me](https://github.com/mattpocock/skills/blob/main/skills/productivity/grill-me/SKILL.md) 与 [grilling](https://github.com/mattpocock/skills/blob/main/skills/productivity/grilling/SKILL.md)
- MCP 官方文档 · [Security Best Practices](https://modelcontextprotocol.io/docs/2026-07-28/tutorials/security/security_best_practices)
