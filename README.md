# 心动飞行棋

一款两人共用一部手机的离线小红书小工具。桃桃兔和奶糖熊从左下角出发，轮流掷骰，顺时针飞满 24 格。先到或越过终点的玩家获胜。

- 爱心格从 36 道默契题中抽取一道。第一人选好后把手机交给另一人，两人选完才揭晓。
- 星星格从 24 个双人任务中抽取一个。可以完成或跳过。
- 加速格再前进两格，落地后触发新格子的事件。
- 冲线后有一道收官题。默契指数为同选题数占有效作答题数的百分比，四舍五入到整数。全部跳过时显示「未作答」。
- 成绩单使用本地 Canvas 生成 1080 × 1440 的 PNG，仅展示角色、日期和汇总成绩。答题选择不写入持久存储。刷新或退出会清空当局进度。

## 使用

直接上传仓库根目录的 **heart-flight.zip** 到小红书创作服务平台的小工具上传页。GitHub 自动生成的整个仓库压缩包有额外目录，不能用作小工具包。

源码在 [game](game) 中。用浏览器打开 [index.html](game/index.html) 即可试玩。无需第三方运行时依赖或服务器。改题库请编辑 [decks.js](game/decks.js)，绘图位于 [art.js](game/art.js)，棋局和平台交互位于 [app.js](game/app.js)。

在仓库根目录构建一个新包可执行以下命令。

```sh
(cd game && zip -X -9 ../heart-flight-new.zip index.html style.css art.js decks.js app.js)
unzip -t heart-flight-new.zip
```

## 分享与验收

仅在玩家点击时调用小红书分享、保存图片或打开笔记编辑页的能力。普通浏览器或不支持相应接口时，可截图保存。分享指定图片需在支持版本的全屏容器中操作，站外渠道可能改用小工具页面截图。用户可在笔记编辑页继续编辑或取消。

上传后请用同一个 ZIP 在创服模拟器和 Android、iOS 真机核对顶部按钮避让、完整对局、切到后台后返回、相册授权拒绝和实际分享结果。项目不使用摄像头、麦克风、定位、用户头像或昵称。相册写入由用户主动发起，发布时按实际平台权限配置。

开发依据为小红书 [H5 兼容要求](https://miniapp-sandbox.xiaohongshu.com/minitool/guide/docs/h5-compatibility)、[ZIP 规范](https://miniapp-sandbox.xiaohongshu.com/minitool/guide/docs/h5-zip)、[分享接口](https://miniapp-sandbox.xiaohongshu.com/minitool/guide/docs/platform-api-share)、[保存图片](https://miniapp-sandbox.xiaohongshu.com/minitool/guide/docs/platform-api-save-image)和[发布笔记](https://miniapp-sandbox.xiaohongshu.com/minitool/guide/docs/platform-api-post-note)。开发侧使用 MiniTool CLI 0.2.4 与 minitool-cli、minitool-h5-builder 0.0.2。
