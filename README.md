# 游戏手感图鉴 · Game Feel

用一个小猫跳跃关卡学习怎样向 AI 描述游戏手感。下载后打开 [index.html](index.html)。七节课依次讨论输入、移动、跳跃、战斗、判定、镜头和反馈。先试[第一课](index.html#learn-buffer)，把「按了没跳」分成落地前按早、离边后按晚两种情况。

## 试玩和回放

1. 打开[小猫的第一跳](index.html#studio-1)，点一下开始。左右键或 A、D 移动，空格跳跃。触屏使用方向和跳跃按钮。
2. 尝试落地前按下一跳。观察时间线上按键与落地的先后顺序。改变缓冲时间，按 E 重放同一次操作。R 重置本次尝试。
3. 查看提示词预览。复制当前参数和失误说明，交给编程助手修改自己的游戏。设置与学习进度保留在浏览器里。按键记录只在本次试玩中使用。

## 词条库

搜索「太飘」「吞键」「打不中」，或按玩法筛选。原有 [命中停顿](index.html#hitstop) 和 [土狼时间](index.html#coyote) 等链接继续可用。A 保持固定，调整 B 的滑块后复制的提示词带有新数值。实战关卡练习移动、跳跃、镜头和拾取。战斗、卡牌等内容通过可调的 A/B 动画练习。

## English

Open [the first lesson](index.html#learn-buffer) and select EN. [Play the level](index.html#studio-1) with arrow keys and Space or touch controls. Change one setting and press E to replay the same inputs. Press R to reset. Copy the settings and observation into your coding assistant.

## 开发与验证

课程和搜索别名在 [curriculum.js](curriculum.js)，关卡在 [practice.js](practice.js)，新演示在 [extra.js](extra.js)。浏览器直接运行即可。安装 Chrome 和 Playwright 后可运行离线回归测试。

```sh
pnpm add -D playwright
node verify.cjs
node learn.test.cjs
```

MIT · [许可证](LICENSE)
