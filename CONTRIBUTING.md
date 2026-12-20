# 一起共创少荃湖校区

第一次参与也可以只提 [Issue](https://github.com/qcao7113-cmd/ahucm-shaoquanhu-3d/issues/new/choose)。指出地点、观察方向、游戏机位编号或复现步骤就很有帮助。照片请只分享可公开的部分，遮住人脸和个人信息。

## 用 Git 提交修改

1. 在仓库右上角点 **Fork**，把仓库复制到自己账号下。
2. 将下面的 `YOUR-NAME` 换成自己的 GitHub 用户名。

~~~sh
git clone https://github.com/YOUR-NAME/ahucm-shaoquanhu-3d.git
cd ahucm-shaoquanhu-3d
git remote add upstream https://github.com/qcao7113-cmd/ahucm-shaoquanhu-3d.git
git switch -c fix/north-canteen
~~~

3. 编辑 `项目源码`。例如修改北食堂台阶可从 `refectory.js` 入手。运行下面两条命令，打开生成的写实版，检查外观、进出门和碰撞。

~~~sh
node 项目源码/build.cjs
node 项目源码/check-build.cjs
~~~

4. 只提交与本次修改相关的源码、素材和文档。将下面的文件名替换成你实际修改的文件。

~~~sh
git add 项目源码/refectory.js
git diff --cached
git commit -m "修正北食堂入口台阶与扶手"
git push -u origin fix/north-canteen
~~~

5. 打开自己的 Fork，点击 **Compare & pull request**。目标选择 `qcao7113-cmd/ahucm-shaoquanhu-3d:main`。写明修改和验证结果，外观改动尽量附同机位前后对比。维护者审核后合并。

## 下一次开始前

先保存本地修改。同步上游后从最新版本创建另一条分支：

~~~sh
git fetch upstream
git switch -c feature/campus-signs upstream/main
~~~

## 约定

- 一个 PR 集中处理一件事。校区坐标为 X 向东、Z 向南。涉及实景还原时请说明参考依据和估算的部分。
- 提交可编辑源文件。离线 HTML、导出模型、录屏和工具缓存由维护者打包到版本发布或保留在本地。
- 修改游戏机制时，在 PR 里说明进入哪种模式、按哪些键，以及期望结果。进阶测试命令见 [开发说明](项目源码/README.md)。
- 请确保你有权提交对应内容，并同意将修改合并到本项目、随项目公开发布。第三方素材附上来源和许可。
