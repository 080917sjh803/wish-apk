/* UI 预览模式（mode.txt = ui）
   只画界面，不发真实推理请求：所有请求打到同端口的假服务（serve_ui.py）。
   快捷键 1~9、0 直接切到各屏；右下角面板也能点。 */
(function () {
  /* 预览里两个会话都当作已解锁，省得每次输码 */
  try {
    if (localStorage.getItem('wish_ui_seed') !== '1') {
      localStorage.setItem('wish_unlock_v1', JSON.stringify({ ning: true, hui: true }));
      localStorage.setItem('wish_ui_seed', '1');
      location.reload();
      return;
    }
  } catch (e) {}

  const $ = (id) => document.getElementById(id);

  /* 预览用的假档位 / 假人物数据，好让下载中心有东西可看 */
  try {
    const DEMO_PACKS = [
      { id: '1g', name: '1G 最小版', tag: '离线默认', desc: 'Qwen2.5-0.5B q4_k_m，不加载人物 LoRA', size: '约 420 MB', ram: '1GB 内存' },
      { id: '2g', name: '2G 轻量版', tag: '断网备用', desc: 'Qwen2.5-1.5B q3_k_m + 宁/灰 双 LoRA', size: '约 900 MB', ram: '2GB 内存' },
      { id: '4g', name: '4G 标准版', tag: '断网备用', desc: 'Qwen2.5-1.5B q4_k_m + 宁/灰 双 LoRA', size: '约 1.08 GB', ram: '4GB 内存' },
      { id: '6g', name: '6G 高质版', tag: '断网备用', desc: 'Qwen2.5-1.5B q6_k，人设更稳、更贴说话习惯', size: '约 1.39 GB', ram: '6GB 内存' },
      { id: '8g', name: '8G 极致版', tag: '断网备用', desc: 'Qwen2.5-1.5B q8_0，几乎无损，最吃内存和算力', size: '约 1.75 GB', ram: '8GB 内存' },
    ];
    if (typeof VER !== 'undefined' && (!VER.packs || !VER.packs.length)) VER.packs = DEMO_PACKS;
    if (!window.wishData) {
      window.wishData = {
        info: () => JSON.stringify({ ning: true, hui: false }),
        download: (k) => { try { toast('开始下载 ' + (k === 'ning' ? '宁' : '灰') + ' 的人物数据…'); } catch (e) {} },
        load: (k) => { try { toast('已载入 ' + (k === 'ning' ? '宁' : '灰') + ' 的人物数据'); } catch (e) {} },
      };
    }
  } catch (e) {}

  const panel = document.createElement('div');
  panel.id = 'uiPanel';
  panel.innerHTML = `
    <div class="hd" id="uiHd">界面预览 <span class="air">不连模型</span></div>
    <div class="grp" id="uiBtns" style="display:none"></div>
    <div class="ft" id="uiFt" style="display:none">1–9 / 0 切屏 · Esc 收起</div>`;
  document.body.appendChild(panel);

  const black = document.createElement('div');
  black.id = 'uiBlack';
  black.innerHTML = '<div class="logo">wish</div><div class="sub">正在启动…</div>';
  document.body.appendChild(black);

  const style = document.createElement('style');
  style.textContent = `
   #uiPanel{position:fixed;left:8px;top:56px;z-index:9999;width:176px;background:#15141c;border:1px solid #2f2b40;
     border-radius:12px;padding:8px;font-size:11px;color:#cfcbe6;box-shadow:0 8px 24px rgba(0,0,0,.45)}
   #uiPanel .hd{font-size:11.5px;color:#c9a6ff;letter-spacing:.06em;margin-bottom:6px}
   #uiPanel .hd .air{float:right;font-size:9.5px;color:#66627a}
   #uiPanel .grp{display:grid;grid-template-columns:1fr 1fr;gap:4px}
   #uiPanel button{font-size:10.5px;color:#d6d2ea;background:#1e1c2a;border:1px solid #312d44;border-radius:7px;
     padding:5px 6px;text-align:left;line-height:1.35}
   #uiPanel button b{color:#8f7bff;margin-right:3px;font-weight:600}
   #uiPanel button:active{background:#2a2740}
   #uiPanel .ft{margin-top:6px;font-size:9.5px;color:#5f5b72;line-height:1.5}
   #uiBlack{position:fixed;inset:0;z-index:9998;background:#000;display:none;flex-direction:column;
     align-items:center;justify-content:center;gap:10px}
   #uiBlack .logo{font-size:30px;letter-spacing:.32em;color:#f3f3f7;font-weight:300}
   #uiBlack .sub{font-size:11px;color:#4c4c58;letter-spacing:.18em}`;
  document.head.appendChild(style);

  const DEMO_NING = [
    ['user', '在干嘛'],
    ['assistant', '我在自习\n刚写完一套卷子'],
    ['user', '数学考砸了，感觉自己好废'],
    ['assistant', '哈哈哈\n考砸了咋了\n我滴妈，你这脑子咋回事'],
    ['user', '我想你了'],
    ['assistant', '打住\n别肉麻'],
    ['user', '那明天一起吃饭？'],
    ['assistant', '行啊\n你吃了吗'],
  ];
  const DEMO_HUI = [
    ['user', '在吗 十二点多了'],
    ['assistant', '不睡了\n你睡吧'],
    ['user', '今天被老师说了'],
    ['assistant', '6\n说啥了'],
    ['user', '上课睡觉'],
    ['assistant', '我了个\n那不活该'],
  ];

  function showSplash() {
    const sp = $('splash');
    sp.style.display = 'block';
    sp.classList.remove('hide');
  }
  function hideSplash() {
    const sp = $('splash');
    sp.classList.add('hide');
    setTimeout(() => { sp.style.display = 'none'; }, 400);
  }
  function closeSheets() {
    const s = $('sheet'); if (s) s.classList.remove('on');
    const d = $('dlSheet'); if (d) d.classList.remove('on');
  }
  function screenBlack() {
    closeSheets(); hideSplash();
    black.style.display = 'flex';
  }
  function restoreCards() {
    const a = $('stNing'), b = $('stHui');
    if (a) a.textContent = '拥有';
    if (b) b.textContent = '拥有';
  }
  function screenHome() {
    black.style.display = 'none'; closeSheets(); showSplash(); restoreCards();
    try { playBoot(); } catch (e) {}
    const who = $('unlockWho');
    if (who) { who.textContent = '选一个吧'; who.style.color = ''; }
    setTimeout(() => { try { $('code').blur(); } catch (e) {} }, 300);
  }
  function screenCodeErr() {
    screenHome();
    setTimeout(() => {
      const a = $('stNing'), b = $('stHui');
      if (a) a.textContent = '未解锁';
      if (b) b.textContent = '未解锁';
      $('code').value = 'NING-80';
      $('unlockWho').textContent = '不对哦，再给你两次机会';
      $('unlockWho').style.color = '#e0798a';
    }, 250);
  }
  function enterChat(p) {
    black.style.display = 'none'; closeSheets(); hideSplash();
    enterPersona(p, true);
  }
  function seed(rolePairs) {
    const chat = $('chat');
    chat.innerHTML = '';
    rolePairs.forEach(([r, t]) => {
      t.split('\n').forEach(line => { try { bubble(r, line); } catch (e) {} });
    });
    chat.scrollTop = chat.scrollHeight;
  }
  function screenChatNing() { enterChat('ning'); setTimeout(() => seed(DEMO_NING), 500); }
  function screenChatHui() { enterChat('hui'); setTimeout(() => seed(DEMO_HUI), 500); }
  function screenEmpty() {
    enterChat('ning');
    setTimeout(() => {
      $('chat').innerHTML = '<div style="text-align:center;color:#5f5b72;font-size:11.5px;margin-top:40px;line-height:2">' +
        '还没有消息<br>打个招呼吧</div>';
    }, 500);
  }
  function screenSettings() { black.style.display = 'none'; hideSplash(); $('btnMenu').click(); }
  function screenDownload() { black.style.display = 'none'; hideSplash(); try { openDlSheet(); } catch (e) {} }
  function screenUpdate() {
    black.style.display = 'none'; hideSplash();
    try { $('btnMenu').click(); } catch (e) {}
    try { toast('正在检查更新…'); } catch (e) {}
    let p = 0;
    try { updRing(0, '连接中'); } catch (e) {}
    const t = setInterval(() => {
      p += 5; if (p > 100) p = 100;
      try { updRing(p, p >= 100 ? '已最新' : '更新中'); } catch (e) {}
      if (p >= 100) { clearInterval(t); setTimeout(() => { try { updRingHide(); } catch (e) {} }, 1800); }
    }, 120);
  }
  function screenError() {
    enterChat('ning');
    setTimeout(() => {
      seed([['user', '在吗'], ['assistant', '…']]);
      try { toast('服务器好像没在线，先给你加载本地模型吧'); } catch (e) {}
      $('send').disabled = true;
      $('in').disabled = true;
    }, 500);
  }

  const SCR = [
    ['1', '启动黑屏', screenBlack],
    ['2', '主页选人', screenHome],
    ['3', '激活码错', screenCodeErr],
    ['4', '聊天·宁', screenChatNing],
    ['5', '聊天·灰', screenChatHui],
    ['6', '空会话', screenEmpty],
    ['7', '设置页', screenSettings],
    ['8', '下载中心', screenDownload],
    ['9', '更新提示', screenUpdate],
    ['0', '出错态', screenError],
  ];
  const wrap = $('uiBtns');
  function collapse() {
    $('uiBtns').style.display = 'none';
    $('uiFt').style.display = 'none';
    panel.style.width = 'auto';
  }
  SCR.forEach(([k, name, fn]) => {
    const b = document.createElement('button');
    b.innerHTML = '<b>' + k + '</b>' + name;
    b.onclick = () => { resetErr(); collapse(); fn(); };
    wrap.appendChild(b);
  });
  function resetErr() {
    const s = $('send'), i = $('in');
    if (s) s.disabled = false;
    if (i) { i.disabled = false; i.value = ''; }
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const g = $('uiBtns');
      if (g.style.display === 'none') { $('uiHd').click(); }
      else { collapse(); }
      return;
    }
    /* 面板展开时数字键优先当切屏用，哪怕焦点在输入框 */
    if ($('uiBtns').style.display === 'none') return;
    const hit = SCR.find(s => s[0] === e.key);
    if (hit) {
      e.preventDefault();
      resetErr();
      collapse();
      hit[2]();
      setTimeout(() => { const i = $('in'); if (i) i.value = ''; }, 350);
    }
  });

  /* 面板只留一行标题，点开才铺按钮，免得挡住聊天区 */
  $('uiHd').onclick = () => {
    const g = $('uiBtns'), f = $('uiFt');
    const open = g.style.display === 'none';
    g.style.display = open ? 'grid' : 'none';
    f.style.display = open ? 'block' : 'none';
    panel.style.width = open ? '176px' : 'auto';
  };
  /* 预览态固定状态文案，不让假推理把它改成「本地模型」 */
  setInterval(() => {
    const st = $('st');
    if (st && st.textContent !== '界面预览 · 不连模型') st.textContent = '界面预览 · 不连模型';
    const bd = $('cloudBadge');
    if (bd && bd.textContent !== 'UI') bd.textContent = 'UI';
  }, 1000);
})();
