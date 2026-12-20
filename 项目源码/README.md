# 安徽中医药大学 · 少荃湖校区

在本目录执行 `node build.cjs` 会在上一级目录生成「少荃湖骑行记·写实3D.html」「少荃湖骑行记.html」和「少荃湖校区.html」。三个页面均可独立离线运行。浏览器需支持 WebGL。详见[玩法说明](../docs/玩法说明.md)。

- 开场选择自由探索、西环竞速、保安追逐、考试怪挑战。O 打开 39 个航拍机位。M 查询 40 个地点，I 进楼，N 切换食堂楼层。Shift 加速，行驶中转向并按空格漂移，松空格冲刺。
- V 开无敌并手动驾驶可以撞毁建筑、车辆、设施。自由探索时达到 16、40、74 点会升级通缉，最多六只追缉灵。按 R 复原。
- 北食堂 B1 有独立入口和可步行的多店空间。market.js、venues.js 负责购物与楼层，wanted.js、hits.js、rigid.js 负责通缉、命中与刚体运动。
- 沙盘含 44 处地点和 15 站自动导览。拖动旋转，滚轮缩放，右键平移。触屏支持双指缩放、平移。
- 「少荃湖校区.glb」可用 Blender 的 glTF 2.0 导入器打开。静态场景按地点分组，贴图与顶点色内嵌。车辆、加速毯、赛道门与动态障碍属于游戏层。
- 依据手绘地图和校园照片制作。位置、尺寸、立面、楼层和绿化是艺术化示意，未作实地测绘。

## 开发

- campus.js 生成静态模型。x 向东，z 向南。road 同时登记道路边线，tree 在生成网格、树影与碰撞前检查路肩和弯道留空。
- app.js 与 style.css 负责沙盘镜头和界面。ride.js 负责驾驶、计时赛、交通、动态障碍和导航。浏览器打开 index.html#ride 预览源码。
- 基础打包与检查只需要 Node.js：先运行 `node build.cjs` 再运行 `node check-build.cjs`。
- 浏览器回归和 GLB 导出需要 Playwright。可在本目录执行 `npm install --no-save --package-lock=false playwright`，然后 `npx playwright install chromium`。已有 Chrome 或 Edge 可设置 BROWSER_PATH 指向其可执行文件。先执行 `node review.cjs export` 生成 GLB，然后执行 `node package.cjs` 生成独立网页并校验模型与运行画面。
- node playtest.cjs routes 检查行道树净距、三种交通方式的导航、追逐、碰撞、加速、漂移和完整西环。node playtest.cjs 验证离线界面与多点触控。
- node impacts.cjs 从固定位置驾驶，检查树木和行人的碰撞、恢复、无敌追逐与成绩保护，生成两张碰撞实机截图。
- node capture.cjs 生成游戏截屏；node capture.cjs movie 使用渲染工具中的 FFmpeg 输出竖屏无声回放。测试和录制代码仅注入离线测试页。
- Three.js 随项目提供，许可见 vendor/LICENSE。
- 在安装了 bpy 的 Python 环境中用 python -X utf8 blenderCampus.py 生成并重开校验 Blender 工程。视频录制需自行准备 FFmpeg，放在「渲染工具/imageio_ffmpeg/binaries」目录下。
- node inspect.cjs visits / floors / mobile / flightview / campusRoof / clearance 分别验收直达入口、楼层、手机、航拍、楼顶和道路（每次传一个测试名）。
- node inspect.cjs mall / mayhem / water 分别验收地超步行与购买、无敌撞击与通缉、升降桥与游船。详见[建模依据](../参考资料/建模依据.md)。
