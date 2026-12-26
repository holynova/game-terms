# 游戏手感图鉴

[在线体验](https://game-terms.xiaosang.cc/) · [下载已发布版本](https://github.com/holynova/game-terms/releases/latest) · [English](#english)

点开一张动效卡，拖动滑块，对照同一次操作的两种手感。点「＋」把不同反馈加到一招里，再复制带数值的提示词。

[![术语与组合演示](assets/demo.gif)](https://game-terms.xiaosang.cc/)

[桌面截图](assets/screenshot.png) · [手机截图](assets/screenshot-mobile.png) · [演示视频](assets/demo.mp4)

<a href="https://game-terms.xiaosang.cc/"><img src="assets/qr.png" alt="扫码打开在线版" width="128"></a>

## 试一招「守住山道」

1. 打开「命中停顿」，把停顿从 160 毫秒调到 0，再用半速回放，看锤头碰到野兽时有什么不同。
2. 进入「组合招式」，把击退距离调到 40 像素以上。观察野兽有没有越过黄线，以及小猫的反应。
3. 加入镜头震动，打开「提示词」检查参数。九张精选卡的效果可以叠在同一招里，赛车、卡牌等独立玩法分段播放。

搜索「吞键」「太飘」「打不中」可以找到相关术语。页尾的小猫关卡支持方向键移动、空格跳跃、E 重放和 R 重置，手机上可用触屏按钮。

## 查词典与按问题学

词典一次列出 112 个词条。侧栏按五组列出 15 个分类及各自的词条数，手机上目录位于画面上方。鼠标停在卡片上可循环看演示，也可以用键盘聚焦卡片。

「按问题学」有七组练习。例如搜索「太飘」，跟着跳跃弧线、顶点滞空、下落重力和可变跳高逐步调整，再去关卡重放。学习中可随时回查词典，浏览器记住每组的进度。

中英文可独立切换，组合和参数保存在当前浏览器。下载源码后直接打开 [index.html](index.html) 即可离线使用。

## English

Open [index.html](index.html) and switch the language in the top right. Compare an action before and after tuning. Combine combat effects into a single strike, then copy the settings as a prompt. Other mechanics play as separate scenes. Use the sidebar to browse 112 terms or open Guides to resume one of seven practical sequences. Your settings stay in the browser.

## 开发与验证

页面使用原生 JavaScript 和 Canvas。[美术与动效](ART.md) 说明图集、坐标和复查方法。[catalog.js](catalog.js) 组织精选词条和组合演示，[curriculum.js](curriculum.js) 定义分类、学习路径和搜索别名，[practice.js](practice.js) 提供独立练习。旧词条链接和练习链接继续可用。

安装 Chrome 后在项目目录运行以下命令。

```sh
pnpm add -D playwright
node verify.cjs
node learn.test.cjs
node dual.cjs
```

MIT · [许可证](LICENSE)
