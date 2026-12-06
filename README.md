# QingForm

QingForm 将 24 道情境选择转为一件可携带、可恢复的个人视觉作品。项目采用 Vite、浏览器 ES 模块、SVG 和 Canvas。作答、档案、形状合影、二维码和导出均在本机完成。

## 启动与验收

建议使用 Node.js 22.12+ 或 24。

```sh
npm ci
npm run dev
npm test
npm run build
npm run test:browser
```

`npm run dev` 会显示本地访问地址。`npm run build` 生成 `dist/`，可将此目录放在任意支持静态文件的 HTTP(S) 主机（也支持子目录）。已经构建的版本可以用 `npm run preview` 预览。使用分享链接或 Form Card 前，应从收件人可访问的地址打开站点。

浏览器测试默认覆盖桌面 Chrome 和 390 × 844 的触屏移动尺寸。Windows 可以使用已安装的 Chrome，其他环境可执行 `npx playwright install chromium`，也可以用 `QINGFORM_BROWSER_PATH` 指向兼容浏览器。生产构建须先完成。测试截图写入忽略的 `.transfer/qa/`。

## 发布

网页的 GitHub Pages 地址为 `https://maihou.github.io/QingForm/`。仓库在 Settings → Pages 选择 GitHub Actions 后，`main` 的更新会触发测试、构建并发布 `dist/`。

小红书版本使用 `npm run build:minitool` 单独生成 ZIP，使用 `node mini-tool/verify.mjs` 验证。网页发布流程只上传 `dist/`。

## 开发入口

| 路径 | 内容 |
|---|---|
| `AGENTS.md`、`PRODUCT_SPEC.md`、`QUESTION_BANK.md` | 原始产品决策及历史题库 |
| `SCORING_SPEC.md`、`engine/questions.mjs`、`engine/core.mjs` | 计分矩阵、18 项艺术规则、编码协议 |
| `engine/render-v1.mjs`、`engine/render-v2.mjs` | 旧版保留渲染、新版正式美术 |
| `docs/brand/` | 品牌补充原件、已确认小 Q SVG、截图、字标草案 |
| `engine/brand.mjs`、`assets/` | 小 Q 分层绘制、官方图标、几何字标 |
| `src/` | 页面、状态和档案管理、导出流程 |
| `docs/IMPLEMENTATION.md` | 实施决策、验收及后续会话接续记录 |

当前网页发出 `QF2-`。V1 代码继续通过旧版渲染器恢复。首发后应冻结与各版本相连的路径、色彩、标题和布局默认值。增量作品可引入下一版本，旧码仍指向旧资产版本。

恢复和收藏仅访问当前设备。若浏览器数据丢失，可以用 Form Code 或档案继续恢复此前的作品。分享链接及卡片二维码依赖站点可访问。题目和艺术转译是创作规则，没有实证效度数据。

