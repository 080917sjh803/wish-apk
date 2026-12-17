# Wish iOS 壳（云端模式）

iPhone 上没有本地 GGUF 推理，这个壳只做三件事：

1. 用 WKWebView 加载内置的 `webui`（和安卓同源页面）；
2. 启动时从仓库清单 `update.json` 取 `cloudUrl` / `cloudKey`，注入 `window.__WISH_IOS`，让页面直接连 PC 的云端模型；
3. 自定义 UA `WishApp/1.0 (iOS)`，绕过 pinggy 免费隧道的浏览器提醒页；每 5 分钟对一次清单，隧道换地址会自动重载页面。

## 编译

CI（`.github/workflows/ios.yml`）：

- runner 用 `macos-15-intel`（`macos-14` 已于 2026-11-02 退役；`macos-15` 是 arm64 机型，公共仓库排队常因容量不足失败）
- `brew install xcodegen` + `xcodegen generate` 生成 `WishApp.xcodeproj`
- `xcodebuild -sdk iphoneos CODE_SIGNING_ALLOWED=NO` 出未签名 `WishApp.app`（arm64，iOS 15+）
- 打包成 `WishApp-unsigned.ipa` 作为 artifact，同时上传到 Release

成品：https://github.com/080917sjh803/wish-apk/releases/tag/ios-1.0.0 （资产 `WishApp-unsigned.ipa`，约 4.6MB）

## 安装（免费 Apple ID，7 天重签）

1. Windows 装 [Sideloadly](https://sideloadly.io/) 和 iTunes（或 Apple 驱动）；
2. iPhone 用数据线连电脑，信任此电脑；
3. Sideloadly 里选 `WishApp-unsigned.ipa`，Apple ID 填自己的，Bundle ID 可改成 `com.wish.app.ios` 避免冲突；
4. 开始后手机会提示「开发者」，去 设置 → 通用 → VPN与设备管理 里信任；
5. App 首次打开会读清单拿云端地址，聊天走 PC 的宁/灰。

## 已知限制

- 只能用云端模型；PC 关机/隧道断开时不可用（和安卓切「本机」不同，iOS 没有本地选项）。
- 免费签名 7 天过期，过期后 App 打不开，重签一次即可（聊天记录在 App 沙盒里，重签覆盖安装不会丢）。
- 没有推送通知；后台自检里也看不到 iOS 设备（未接设备上报）。
