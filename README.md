# 游戏手感图鉴 · Game Feel Field Guide

这是一份面向新手的游戏手感交互图鉴，内置 100 个常见术语的动态演示，方便你直观看出参数改动怎样影响动作反馈。你可以直接访问[在线体验](https://game-terms.xiaosang.cc/)或查看 [GitHub 仓库](https://github.com/holynova/game-terms)，也可以用浏览器打开本地的 [index.html](index.html)，所有词条与分享卡片都支持离线运行。

![游戏手感图鉴动态封面：命中停顿、击杀时间 TTK 与范围伤害 A/B 对比](assets/demo.gif)

[下载高清无声演示视频 (MP4)](assets/demo.mp4)

<table>
  <tr>
    <td><img src="assets/screenshot-mobile.png" alt="移动端界面截图" width="220"></td>
    <td><img src="assets/qr.png" alt="在线体验二维码" width="160"><br><sub>扫码打开在线演示<br><code>https://game-terms.xiaosang.cc/</code></sub></td>
  </tr>
</table>

## 按玩法选择演示

在搜索框下方选择分类。左右箭头会在当前分类内循环，选择「全部分类」可恢复完整目录。每个词条都支持双语、慢放和参数化提示词。

- **射击与枪械** · [击杀时间 TTK](index.html#ttk)。100 点生命，每发打掉 25 点。第一发命中时开始计时，第四发击倒目标，中间只有三个射击间隔。每分钟 300 发需要 600 毫秒，600 发需要 300 毫秒。
- **地图与关卡** · [瓶颈点](index.html#chokepoint)、[视线](index.html#sightline)和[绕侧](index.html#flank)。观察地形怎样影响通行和交火。
- **策略与塔防** · [战争迷雾](index.html#fog-of-war)和[防御塔射程](index.html#tower-range)。对比侦察信息和火力覆盖。
- **回合制与卡牌** · [手牌上限](index.html#hand-limit)。同样抽五张牌，手牌上限从五张变成三张时，最后两张会进入弃牌堆。
- **MOBA 与兵线** · [补刀](index.html#last-hit)和[控线](index.html#freeze-lane)。比较出手时机和兵线停留位置。
- **角色与属性** · [护甲](index.html#armor)、[生命偷取](index.html#lifesteal)和[斩杀线](index.html#execute)。观察一次攻击结算前后的生命值。
- **赛车与竞速** · [制动距离](index.html#braking-distance)和[弯心](index.html#apex)。比较刹车终点和过弯路线。
- **潜行与侦察** · [视野锥](index.html#vision-cone)、[警觉累积](index.html#detection)和[最后已知位置](index.html#last-known)。观察守卫如何发现、确认和追踪目标。

## 基本操作

打开页面后，上下两格画面会同步播放。上方 A 格用来当固定参照，想试不同手感时可以拖动下方 B 格的滑块。要是想单独看 B 格的效果，关掉 **对比** 按钮即可，接着切去别的词条也会沿用这个视图，刷新页面后才会回到双格模式。点右上角的 **EN** 可以切换为英文，只要浏览器允许本地存储，下次打开就会自动记住语言偏好。

找词条时可以直接输入中英文关键词搜索，也可以按键盘的左右方向键顺着翻。画面镜头会根据词条类型自动调整。近战演示会拉近距离方便看清出招，击退场景会留出完整的落点范围，跳跃类则会把运动轨迹留在画面里。遇到可变跳高这类和按键时长有关的词条，上下两格会改成短按与长按的对照，A 格依然保持固定基准。

## 看懂动作节奏与景深

以挥锤为例，穿红披风的骑士站稳双脚，两手握锤出击。你可以盯住锤面碰到角兽的那一刻，观察它的头部、下颌和前爪怎样给出反应。点开[攻击前摇](index.html#windup)，能直观看出两名战士同时起手后，谁先把重锤举起并砸下去。再切到[攻击后摇](index.html#recovery)把进度拖到 1.5 秒，双方都在 1 秒整命中目标，此时 A 已经站回架势，B 却还在卸力并往回拉重锤。

想看多层背景的速度差，可以打开[视差滚动](index.html#parallax)。A 中的景物同速横移，B 中各层以不同的速度移动，拿脚下的地面当参照，就能清楚分辨远山、两层林线、近树和脚边灌木各自移动得有多快。

## 动手做一次参数实验

用[命中停顿](index.html#hitstop)可以完整体验一次调参与导出。

1. 打开[命中停顿](index.html#hitstop)。命中后 A 会立刻把对手击退，B 则会先定住 160 毫秒。
2. 点一下 **1×** 切到半速，再点一次切到四分之一速，方便细看撞击瞬间。点 **↺** 可以让两格画面同步重播。
3. 把进度条拖到 1.12 秒停住。此时 A 里的怪物已经离开接触点，B 那边的怪物还停在原地。
4. 把 B 的冻结时长改成 0 毫秒，确认上下两边的动作完全一致。
5. 调到顺手的数值后点击 **复制 Prompt**，复制出来的提示词会自动带上 B 当前的参数值。

## English Guide

This guide turns 100 game feel terms into interactive visual demos so beginners can see how timing and tuning shape motion. Try the [Live Demo](https://game-terms.xiaosang.cc/) or open [index.html](index.html) locally in a browser, then select **EN**. All 100 entries run offline.

Use the category menu to browse [shooters](index.html#ttk), [map design](index.html#chokepoint), [strategy and tower defense](index.html#fog-of-war), or [turn-based card games](index.html#hand-limit). The arrow buttons cycle through the selected category. For time to kill, count the gaps between hits. Four hits at 600 rounds per minute take three intervals of 100 ms, measured from the first hit.

Explore [last hits](index.html#last-hit), [armor](index.html#armor), [slipstreaming](index.html#slipstream), and [stealth detection](index.html#detection). Each prompt includes the current slider value and game genre.

View A sits at the top as a fixed baseline, and the slider below lets you tune view B. Turn off **Compare** whenever you want a single view without losing your place. Reload the page to restore both views.

Run a quick tuning check with **Hit Stop**.

1. Search for **Hit Stop**. Knockback starts right away in A, while B freezes both fighters for 160 ms first.
2. Click **1×** for half speed, then click it once more for quarter speed. Use **↺** to replay both scenes together.
3. Scrub to 1.12 seconds. The enemy in A has already moved away, while the one in B remains at the point of impact.
4. Set the freeze duration to zero so B matches A. Once you pick a value you like, click **Copy prompt** to bring that setting into your own project.

You can also inspect motion around impact and layered scrolling. Open [windup](index.html#windup) to compare the buildup before contact, then check [recovery](index.html#recovery) at 1.5 seconds, where the shorter recovery has finished while the slower fighter is still pulling the hammer back to guard. In [parallax](index.html#parallax), take the ground as your reference and watch how the snow peaks, forest, and foreground brush move at different rates.

## 测试验证与新增词条

自动化测试放在 [verify.cjs](verify.cjs) 里。本机安装好 Chrome 后，在项目目录运行下面两条命令即可执行检查。直接打开网页本身不需要安装这些依赖。

```sh
pnpm add -D playwright
node verify.cjs
```

想要新增术语时，可以参考 [terms.js](terms.js) 里的 `entry` 调用方式。双语文本统一先写中文再写英文，提示词中的 `$` 会在运行时替换成 B 的实时数值。参数列表必须按最小值、最大值、步长、默认值、单位、基准值的顺序填写。绘制函数会接收当前回放轮次的秒数和参数值，由于上下两格的绘制过程互相独立，编写时不要在函数内部累积状态。词条分享卡片由 [share-card.js](share-card.js) 与内置离线 [vendor/qrcode.min.js](vendor/qrcode.min.js) 生成。

## License

MIT License · 详见 [LICENSE](LICENSE)。
