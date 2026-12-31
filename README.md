# 心动飞行棋 · 双机终点结算版

两部手机用相同的开局码生成同一局飞行棋。各自掷骰、答题，途中不用对码。到达终点后交换一次结算码，就能看到彼此的选择和同一张成绩单。共用一部手机时，首页点「同屏玩」即可轮流作答。

## 两部手机怎么玩

1. **开局**　请使用同一个版本。桃桃兔点「创建双人局」，把 5 位开局码告诉搭档。奶糖熊点「输入开局码」，填入这 5 位数。核对双方局号，点「准备好了」。
2. **飞行**　轮到自己就点「掷骰子」。另一角色的回合由本机自动演示。两端的先手、点数、题目和棋局胜负由开局码决定，进度可以不同。顺风格再飞两格，先到或越过第 24 格获胜。
3. **问答和任务**　每人独立作答 5 题（含终点题）、完成 3 个任务，均可跳过。双机任务可独立完成，不需要实时通话。途中不用告诉对方答案。
4. **终点**　核对局号后，两人私下交换各自的 5 位结算码，各输入一次对方的码。「我们的默契清单」可逐题对答案、查看任务或重新输码。先到的人请保留结算页面，等搭档玩完。
5. **分享**　点「查看成绩单」可分享或保存海报。海报由本机生成，尺寸为 1080 × 1440，展示角色、胜者和汇总成绩，不包含选项、局号或结算码。

默契指数为同选题数除以双方都作答的题数，四舍五入到整数百分比。任一方跳过时，该题不计分，清单不显示双方答案。没有共同作答的题目时显示「未作答」。两人都确认完成的任务才计入共同完成数。

## 离线限制与隐私

[小红书小工具运行限制](https://miniapp-sandbox.xiaohongshu.com/minitool/guide/docs/unavailable-capabilities)禁止自建网络通信，平台云存储按用户隔离。本工具无法实时接收搭档的动作，也无法确认对方是否在线。游戏只在本机内存中保留进度，刷新、退出或页面被回收后会清空。两端需使用相同版本和局号，旧版的逐题回执码不适用。

结算码携带可还原的选择及任务记录，只应私下发给搭档。请勿公开结算页或清单截图。数字校验可拦截单个数字输错、误填自己的码或开局码，但无法防止猜码、识别所有跨局误用或多位输错。

## 使用

直接上传仓库根目录的 **heart-flight.zip** 到小红书创作服务平台的小工具上传页。GitHub 自动生成的整个仓库压缩包有额外目录，不能用作小工具包。

源码在 [game](game) 中。用浏览器打开 [index.html](game/index.html) 即可试玩。无需第三方运行时依赖或服务器。改题库请编辑 [decks.js](game/decks.js)，绘图位于 [art.js](game/art.js)，双机路线及结算码逻辑位于 [duo.js](game/duo.js)，界面和平台交互位于 [app.js](game/app.js)。

在仓库根目录构建一个新包可执行以下命令。

```sh
(cd game && zip -X -9 ../heart-flight-new.zip index.html style.css art.js decks.js duo.js app.js)
unzip -t heart-flight-new.zip
```

用 Node.js 运行 `node tests/duo.js` 可检查全部 9,000 个开局码的两端路线、事件数以及代表性棋局的所有结算组合。测试文件无需打包。

## 分享与验收

仅在玩家点击时调用小红书分享、保存图片或打开笔记编辑页的能力。普通浏览器或不支持相应接口时，可截图保存。分享指定图片需在支持版本的全屏容器中操作，站外渠道可能改用小工具页面截图。用户可在笔记编辑页继续编辑或取消。

上传后请用同一个 ZIP 在创服模拟器和 Android、iOS 真机核对顶部按钮避让、完整对局、切到后台后返回、相册授权拒绝和实际分享结果。项目不使用摄像头、麦克风、定位、用户头像或昵称。相册写入由用户主动发起，发布时按实际平台权限配置。

开发依据为小红书 [H5 兼容要求](https://miniapp-sandbox.xiaohongshu.com/minitool/guide/docs/h5-compatibility)、[ZIP 规范](https://miniapp-sandbox.xiaohongshu.com/minitool/guide/docs/h5-zip)、[分享接口](https://miniapp-sandbox.xiaohongshu.com/minitool/guide/docs/platform-api-share)、[保存图片](https://miniapp-sandbox.xiaohongshu.com/minitool/guide/docs/platform-api-save-image)和[发布笔记](https://miniapp-sandbox.xiaohongshu.com/minitool/guide/docs/platform-api-post-note)。开发侧使用 MiniTool CLI 0.2.4 与 minitool-cli、minitool-h5-builder 0.0.2。
