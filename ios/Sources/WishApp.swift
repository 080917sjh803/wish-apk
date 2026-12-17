import SwiftUI
import WebKit

@main
struct WishApp: App {
    var body: some Scene {
        WindowGroup {
            RootView().ignoresSafeArea()
        }
    }
}

struct RootView: UIViewRepresentable {
    func makeUIView(context: Context) -> WKWebView { WebShell.shared.web }
    func updateUIView(_ uiView: WKWebView, context: Context) {}
}

/// iOS 壳：没有本地 GGUF，只能走 PC 的云端算力。
/// 启动时从仓库清单拿 cloudUrl / cloudKey，注入 window.__WISH_IOS，再加载内置 webui。
final class WebShell: NSObject {
    static let shared = WebShell()
    let web: WKWebView
    private var timer: Timer?
    private var currentURL = ""
    private let defaults = UserDefaults.standard
    private let manifestURLs = [
        "https://ghproxy.net/https://raw.githubusercontent.com/080917sjh803/wish-apk/main/update.json",
        "https://raw.githubusercontent.com/080917sjh803/wish-apk/main/update.json"
    ]

    override init() {
        let cfg = WKWebViewConfiguration()
        cfg.allowsInlineMediaPlayback = true
        cfg.mediaTypesRequiringUserActionForPlayback = []
        web = WKWebView(frame: .zero, configuration: cfg)
        super.init()
        web.customUserAgent = "WishApp/1.0 (iOS)"
        web.scrollView.contentInsetAdjustmentBehavior = .never
        let cached = defaults.dictionary(forKey: "wishCloud") as? [String: String]
        load(cached)
        refresh(force: true)
        timer = Timer.scheduledTimer(withTimeInterval: 300, repeats: true) { [weak self] _ in
            self?.refresh(force: false)
        }
    }

    /// 隧道地址会变，每 5 分钟对一次清单；变了就重载页面（聊天记录在 localStorage 里不会丢）
    func refresh(force: Bool) {
        var idx = 0
        func tryNext() {
            guard idx < manifestURLs.count else { return }
            let u = manifestURLs[idx]; idx += 1
            guard let url = URL(string: u) else { tryNext(); return }
            var req = URLRequest(url: url, cachePolicy: .reloadIgnoringLocalAndRemoteCacheData, timeoutInterval: 12)
            req.setValue("no-cache", forHTTPHeaderField: "Cache-Control")
            URLSession.shared.dataTask(with: req) { d, _, _ in
                guard let d = d,
                      let j = try? JSONSerialization.jsonObject(with: d) as? [String: Any],
                      let cloud = j["cloudUrl"] as? String, !cloud.isEmpty else { tryNext(); return }
                let cfg = ["url": cloud, "token": (j["cloudKey"] as? String) ?? ""]
                DispatchQueue.main.async {
                    self.defaults.set(cfg, forKey: "wishCloud")
                    if force || cloud != self.currentURL { self.load(cfg) }
                }
            }.resume()
        }
        tryNext()
    }

    func load(_ cfg: [String: String]?) {
        currentURL = cfg?["url"] ?? ""
        let js: String
        if let c = cfg, let u = c["url"], !u.isEmpty {
            js = "window.__WISH_IOS={url:\(jsString(u)),token:\(jsString(c["token"] ?? ""))};"
        } else {
            js = "window.__WISH_IOS=null;"
        }
        let uc = web.configuration.userContentController
        uc.removeAllUserScripts()
        uc.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        guard let page = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "webui") else { return }
        web.loadFileURL(page, allowingReadAccessTo: page.deletingLastPathComponent())
    }

    private func jsString(_ s: String) -> String {
        guard let d = try? JSONEncoder().encode(s), let out = String(data: d, encoding: .utf8) else { return "\"\"" }
        return out
    }
}
