# Boxwood 格子墙

给 Hugo Stack 博客用的书影音年历。按北京时间从 2027 年元旦开始记录，外观可以提前设置。点击日期查看短评，支持按电影、恐怖片、书籍筛选和周、月、年统计。

## 接入博客

1. 在使用 Stack 主题、main 分支的博客工作副本中合并 assets、content、data、layouts、scripts 目录，复制根目录的格子墙.bat。已有 data/wall.json 时务必保留原件。独立仓库只提供空样本。
2. scripts/wall.ps1 中 Test-WallRepo 限定了目标为 b0xwood/boxwood-blog。其他站点请将校验表达式中的用户名和仓库名改成本人的 GitHub HTTPS 地址对应值，避免误发。需要 Windows PowerShell 5.1、Git for Windows 和已登录的 Git 凭据。
3. 先将组件提交、推送到博客 main，在 Hugo 菜单中添加 /wall/，图标名 wall。用 hugo server 预览。自动上线需博客已有跟随 main 的部署服务。
4. 在博客工作副本双击格子墙.bat。不要从组件仓库直接向博客发记录。

## 日常操作

- 右栏切换字体、色阶和字色，取色或输入 #RRGGBB。仅保存外观并发布不会写入左栏草稿。暗色页面自动提亮文字。
- 选日期和类型，填写标题和短评，确认公开后保存。当天同名同类记录可更新。每个格子表示当天的 0、1、2 或 3 件以上作品。
- 断网导致推送失败时，成功提交的内容仍保留在本地。联网后点「一键上传待发内容」。只上传已经提交的记录和外观，不上传未保存的输入。远端有冲突时先核对历史，程序不会强推。
- 预设见 data/wallpresets.json。字体依赖读者设备，缺少时使用替代字形。汇文明朝体仅在选中时请求 [ZeoSeven 字体样式](https://fonts.zeoseven.com/items/256/)，本仓库不包含字体文件。桌面预览使用本机字体。

## 测试

在仓库外的临时工作目录执行 powershell.exe -NoProfile -STA -ExecutionPolicy RemoteSigned -File 路径\tests\smoke.ps1。脚本创建独立测试目录，实际写入本地 Git，模拟远端推送，不发出网络请求。
