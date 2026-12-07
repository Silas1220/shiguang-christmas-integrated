# 🎄 拾光圣诞 · 星光整合版

✨ 粒子开场 × 四种形态 × 照片回忆｜🛠️ Silas1220 整合适配

点击「点亮这份回忆」，星芒从远处旋入，镜头缓缓推进，落位闪光后进入四形态主场景。无需摄像头。

## 🤝 作者与来源

| 贡献 | 作者与项目地址 |
| --- | --- |
| 开场动画参考与适配 | [lishiyun821/christmas-tree](https://github.com/lishiyun821/christmas-tree) |
| 四形态场景、照片与光效基础 | [Iris-change/shiguang-christmas-tree](https://github.com/Iris-change/shiguang-christmas-tree) |
| 整合与适配 | [Silas1220](https://github.com/Silas1220) · [整合仓库](https://github.com/Silas1220/shiguang-christmas-integrated) |

B 项目注明的原始来源另见 [Mzying022/christmas-tree](https://github.com/Mzying022/christmas-tree)。本项目不主张上游作品的原创权。

## ✨ 功能

- 保留圣诞树、星光云、圣诞花环、爱心四种形式。
- 用 C 的实际粒子和相机适配 B 的开场时序，不是两个独立页面切屏。
- 支持照片球、缩略图、翻页、光效、画质、旋转与缩放。
- 支持重播和跳过开场；尊重系统减少动态效果设置。
- 无摄像头与手势模型依赖；Three.js 资源本地化。

## 🚀 运行与 GitHub Pages

本地在此目录运行 `python -m http.server 5173`，访问 `http://127.0.0.1:5173`，不要直接双击 HTML。

上传后在仓库 **Settings → Pages → Build and deployment → Source** 选择 **Deploy from a branch**；分支选 **main**、目录选 **/(root)** 并保存。等待部署完成，以 GitHub 显示的站点地址为准。仅上传文件并不代表 Pages 已上线。

## 🖼️ 照片

浏览器临时导入不等于云端保存。预置照片可通过 custom-config.json 中的 photos 数组配置，例如 `{"src":"./photos/memory.jpg","title":"冬日回忆"}`，并将图片一并放入仓库。公开仓库里的照片会对所有人公开，请勿上传隐私照片。

## 📜 许可与使用边界

各上游和第三方部分遵守其各自许可，不提供覆盖全部代码的统一再许可。

- B 项目声明 MIT；其原始许可证完整保存在 `UPSTREAM-B-LICENSE.txt`。
- C 项目仓库未附独立 LICENSE，作者保留的使用限制不能因页面调整而视为取消。若用于再分发、商用或转售，请先向 C 原作者确认授权。
- Three.js 文件中的版权和许可证注释保留。

## ✅ 验证范围

本机 Edge 已验证开场衔接、四形态切换、照片浏览翻页关闭、自转画质光效、重播跳过、390px 布局及减少动态效果；尚未进行真实手机性能和新增照片上传的完整验证。
