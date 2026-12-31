# 心动飞行棋 · 双机口令版

一款在小红书离线小工具中运行的情侣飞行棋，默认提供两部手机一起玩的口令模式，也可以点「同屏玩」共用一部手机。

## 双机操作

1. 两部手机均打开同一版本。一人在首页点「创建双人局」，成为桃桃兔。另一人点「输入口令」，填入桃桃兔页面的 5 位开局码，成为奶糖熊。
2. 核对局号，双方点「准备好了」。桃桃兔先掷骰，奶糖熊点「跟飞」。下一手交换操作。两台手机用同一套预先生成的随机顺序显示相同的点数和题目。跟飞需要手动点，不会自动接收另一部手机的操作。
3. 爱心格从 36 道默契题中抽取一道。各自选完后，用语音或聊天互报 2 位回执码，并输入对方的码。揭晓页也会显示自己的回执码。星星格从 24 个任务中抽取一个，做完或跳过后也需要交换回执码。任一方选择跳过，两边都不计该题或任务。
4. 加速格再前进两格，落地后触发新事件。先到或越过第 24 格获胜，回答收官题后生成成绩单。默契指数是同选数占有效答题数的百分比，全部跳过时显示「未作答」。

## 离线限制

[小红书容器](https://miniapp-sandbox.xiaohongshu.com/minitool/guide/docs/unavailable-capabilities)禁用自建网络通信，平台云存储按用户隔离。口令版不建立网络房间，也不检测搭档在线状态。两人要自行核对局号和手数，等对方操作后再跟飞。短码用于熟人娱乐和基本的输错提示，无法防止猜码或识别所有误输。请保持游戏页面打开，刷新、退出或重开会清空本机进度。

成绩单由 Canvas 在本机生成，分辨率为 1080 × 1440，包含角色、设备本地日期和汇总成绩，不显示原始答案。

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
