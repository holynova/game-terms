# 游戏手感图鉴 · Game Feel Field Guide

用浏览器打开 [index.html](index.html)。50 个词条都能离线运行。右上角的 **EN** 切换到英文，浏览器允许本地存储时会记住选择。

默认上下同步播放，A 在上方显示固定基准，B 在下方显示可调参数。关闭 **对比** 只看 B，切换词条时保留这个选择。刷新页面后恢复对比。近战词条拉近镜头，击退镜头保留落点，跳跃词条保留运动轨迹。

## 看懂重锤的前摇与后摇

红披风骑士双脚站定，双手握锤。锤面接触角兽时，观察它的头、下颌和前爪。打开[攻击前摇](index.html#windup)，比较两名战士同时出招后，哪一边先完成提锤和下砸。打开[攻击后摇](index.html#recovery)，把进度拖到 1.5 秒。两边都在 1 秒时命中，A 已恢复架势，B 仍在卸力和回收重锤。

[视差滚动](index.html#parallax)用同速卷动对比多层景深。以地面为参照，观察远山、两层林线、近树和脚下灌木的相对速度。

## 比较命中停顿

1. 打开[命中停顿](index.html#hitstop)。A 在命中后立即击退，B 先停 160 毫秒。
2. 点击 **1×** 切到半速，再点一次切到四分之一速。点 **↺** 同步重播。
3. 拖动进度条到 1.12 秒。A 的怪物已经离开接触点，B 的怪物还在原地。
4. 把 B 的冻结时长改为 0 毫秒。两边的画面现在应该一致。
5. 调到想要的数值，点击 **复制 Prompt**。提示词会带上 B 的当前参数。

用中英文搜索术语，或按左右方向键浏览。A 保留固定基准。可变跳高等词条会用短按与长按作比较。

## Compare hit stop

The top view shows the baseline. Adjust the lower view with the slider. Turn off **Compare** for a single view without losing your place. Reloading the page restores both views.

Open [index.html](index.html) in a browser and select **EN**. All 50 entries work offline.

1. Search for **Hit Stop**. A applies knockback immediately. B freezes both fighters for 160 ms.
2. Click **1×** to slow playback to half speed. Click again for quarter speed. Use **↺** to replay both scenes.
3. Scrub to 1.12 seconds. The enemy in A has moved away. The enemy in B is still at the point of impact.
4. Set the freeze time to zero to match A. Choose a new value and select **Copy prompt** to use it in your project.

Compare [windup](index.html#windup) before impact and [recovery](index.html#recovery) after it. At 1.5 seconds, the short recovery is over while the slower fighter is still bringing the hammer back to guard. In [parallax](index.html#parallax), watch the snow peaks, forest and foreground brush move relative to the ground.

## 验证与扩展

测试用例在 [verify.cjs](verify.cjs)。安装 Chrome 后，在项目目录运行以下命令。网页本身不需要这些依赖。

```sh
pnpm add -D playwright
node verify.cjs
```

参照 [terms.js](terms.js) 的 entry 调用添加术语。中英文文本按中文、英文排列，提示词中的 $ 代表 B 的实时值。参数依次为最小值、最大值、步长、默认值、单位和基准值。绘制函数接收同一轮回放中的秒数和参数值。两次绘制互相独立，避免在绘制函数中积累状态。
