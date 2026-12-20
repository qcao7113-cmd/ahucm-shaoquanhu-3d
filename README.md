# 少荃湖骑行记

安徽中医药大学少荃湖校区的非官方 3D 校园游戏和交互沙盘。骑车穿过南门、走进北食堂地超，或从空中看校园。游戏可离线运行。

**[下载离线游戏](https://github.com/qcao7113-cmd/ahucm-shaoquanhu-3d/releases/latest/download/shaoquanhu-game.zip)** · [Blender、GLB 模型和航拍视频](https://github.com/qcao7113-cmd/ahucm-shaoquanhu-3d/releases/latest) · [玩法说明](docs/玩法说明.md) · [参与共创](CONTRIBUTING.md)

![南门、教学楼、食堂、地超、操场与校园全景的实机截图](docs/campus.jpg)

## 玩起来

下载并解压游戏包，在支持 WebGL 的 Chrome 或 Edge 中打开 **少荃湖骑行记·写实3D.html**。常规画风选「少荃湖骑行记.html」，只看模型选「少荃湖校区.html」。

- 开场按 **O** 浏览 39 个机位，按 **Enter** 原地落地游玩。
- 按 **M** 搜「地下超市」→「立即前往」→ **I** 进门。两侧商铺和中央超市可以连续步行逛，靠近柜台后按 **I** 购买。
- **WASD** 移动，**Shift** 加速，转弯时按空格漂移。**F** 切换交通方式，**C** 切换视角，**R** 重置。

## 从源码运行

~~~sh
git clone https://github.com/qcao7113-cmd/ahucm-shaoquanhu-3d.git
cd ahucm-shaoquanhu-3d
node 项目源码/build.cjs
~~~

使用 Node.js 22 或 24，不需要安装 npm 包。根目录会生成三个独立 HTML。也可以直接用浏览器打开 [项目源码/index.html](项目源码/index.html)，在本地地址末尾加上 `#ride` 进入游戏。

## 一起完善校园

欢迎 [提交实景纠错或功能建议](https://github.com/qcao7113-cmd/ahucm-shaoquanhu-3d/issues/new/choose)，也欢迎 Fork 后新建分支，向本仓库的 `main` 发起 Pull Request。详见 [贡献指南](CONTRIBUTING.md) 和 [开发说明](项目源码/README.md)。

| 想改什么 | 从哪里开始（项目源码目录） |
| --- | --- |
| 校园布局、外立面、学院门头 | `campus.js`、`architecture.js`、`faculties.js` |
| 食堂、地超、商品和室内 | `refectory.js`、`market.js`、`venues.js`、`interiors.js` |
| 驾驶、交通、游船、碰撞 | `ride.js`、`traffic.js`、`lake.js`、`rigid.js`、`collapse.js` |
| 导览、航拍、界面 | `atlas.js`、`flyover.js`、`lobby.js`、`style.css` |

## 素材与署名

制作人：睡够8小时。校园依据手绘地图与公开影像建模，尺寸和部分外观为估算，商铺、挑战及校外区域包含游戏创作。详见 [建模依据](参考资料/建模依据.md)。

Three.js 和 Cannon.js 随源码提供：[Three.js 许可](项目源码/vendor/LICENSE) · [Cannon.js 许可](项目源码/vendor/cannon.LICENSE)。校徽、手绘地图及第三方素材归各自权利人所有。
