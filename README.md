# dsh-campus-map · 校园 3D 地图

> 一个 [DeepSeek Harness](https://github.com/deepseek-ai) 左侧栏常驻插件：高德底图 + 2D/3D 切换 + 地点标记（行程/待办）+ 搜索定位 + 路线指引。

![面板预览](docs/preview.svg)

## 功能

- **真实高德底图**：JS API 2.0，3D 视角（pitch 58° + 建筑白模）↔ 2D 俯视一键切换
- **搜索定位**：输入「博学楼」或「博学楼 早上八点上课」→ 解析时间 + 定位
- **校园地点词典**：内置楼栋坐标（图书馆/体育馆/梅园/竹园/榴园/樱园/活动中心/西南楼/博文馆等），高德查不到也能秒定位；「博学楼」别名映射到「博文馆」
- **标记持久化**：待办/行程，存 `~/.dsh/storages/campus-map/markers.json`，跨重启不丢
- **标记详情**：每条标记可编辑备注、完成/还原、删除
- **到点提醒**：带时间的标记自动提醒（提前 10 分钟，面板打开时每 20s 检查；浏览器通知需授权 🔔）
- **路线指引**：步行/驾车/骑行，起点为「初始位置」或校区中心
- **自定义初始位置**：搜索地点后点「设为初始位置」，持久化到 `settings.json`
- **多校区切换**：顶栏下拉切换（内置烟台校区 + 济南本部，可按需扩展）
- **共享到会话**：一键把标记发到 DSH 对话输入框
- **侧栏可折叠**：右侧标记栏可收起，地图全屏；折叠后右上角悬浮「◧ 展开」
- **左侧栏常驻**：与「插件市场/模板库」同构，自动跟随 DSH 深/浅色主题

## 安装

```bash
git clone https://github.com/<you>/dsh-campus-map.git
cd dsh-campus-map
npm install          # 安装 esbuild
npm run build        # 构建 lib/index.js + lib/client.js
npm run install-plugin   # 软链到 desktop profile + 写 cordis.patch.yml
```

装完 **重启 DSH**，再硬刷新浏览器（`Ctrl+Shift+R`）。

卸载：

```bash
npm run uninstall-plugin
```

> `install.mjs` 默认写入 `~/.dsh/profiles/desktop`；可用 `DSH_HOME` / `DSH_PROFILE` 环境变量覆盖。

## 高德 Key 配置

插件**不内置任何高德密钥**，需要你自己申请一个（免费）：

1. 打开 [高德开放平台控制台](https://console.amap.com/dev/key/app) → 创建应用
2. 添加 Key，**服务平台选「Web 端 (JS API)」**
3. 拿到 `Key` 和 `安全密钥 securityJsCode`，任选一种方式配置：

**方式 A — 环境变量（推荐，最干净）**

```bash
# Windows (PowerShell)
$env:AMAP_JS_KEY="你的Key"
$env:AMAP_SECURITY_JS_CODE="你的安全密钥"

# macOS / Linux
export AMAP_JS_KEY="你的Key"
export AMAP_SECURITY_JS_CODE="你的安全密钥"
```

**方式 B — 写入本地文件**（在 `~/.dsh/` 下，不进仓库，也不会被其它功能覆盖）

`~/.dsh/storages/campus-map/amap.json`：

```json
{
  "key": "你的 JS API Key",
  "security": "你的 securityJsCode"
}
```

未配置时，地图区域会显示配置提示（不会白屏）。

### 关于密钥安全

高德 **JS API Key 本质上会出现在浏览器里**（前端 SDK 必须带 key 请求），所以它是「可公开的 key」，靠高德控制台的**域名白名单**做限制，而不是靠保密。请在控制台把你的部署域名加进白名单，避免被他人盗用配额。

本仓库的做法：密钥不写进源码、不进提交历史，由宿主半在运行时下发。

## 开发

```bash
npm run build     # 构建
node build.mjs    # 同上
```

项目结构：

| 文件 | 说明 |
|---|---|
| `src/index.js` | 宿主半（Node）：markers / settings 持久化 + 高德密钥下发 |
| `src/client.jsx` | 浏览器半（React）：地图 + 搜索 + 标记 + 路线 + 提醒 UI |
| `src/places.js` | 校园地点词典 + 校区数据（**公开信息**，见下） |
| `lib/` | 构建产物（esbuild + `__ModuleLoader__` 外壳），已提交 |
| `build.mjs` | 构建脚本 |
| `install.mjs` | 安装/卸载脚本 |

宿主半只 `import node:*`，浏览器半只依赖 `react`（平台 seed）。

## 自定义学校

`src/places.js` 里改 `CAMPUSES`（校区中心点）和 `PLACES`（楼栋词典），重新构建即可。

坐标可以用高德「坐标拾取器」获取：<https://lbs.amap.com/tools/picker>

## 隐私

本仓库只包含代码与**公开的校园地理信息**（校区/楼栋名称与经纬度，来自高德公开 POI）：
不含任何个人身份信息、账号、学号、真实凭据或本地绝对路径。

你的个人数据只存在本地：

- 标记：`~/.dsh/storages/campus-map/markers.json`
- 设置：`~/.dsh/storages/campus-map/settings.json`
- 高德密钥（若用方式 B）：`~/.dsh/storages/campus-map/amap.json`

这两个文件都在用户自己的机器上，插件不会上传到任何服务器。

## License

[MIT](LICENSE)
