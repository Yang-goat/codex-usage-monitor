// Runs only in the local Codex renderer; no remote scripts or network requests.
(() => {
  const version='0.1.7';
  const revision=13;
  const installed=window.__codexComposerMeter?.state();
  if (installed?.version===version && installed.revision===revision) return;
  window.__codexComposerMeter?.destroy();
  const messages={
    'zh-CN':{
      product:'Codex 用量监控', settings:'Codex 用量监控设置', language:'界面语言',
      cache:'命中', reset:'重置',
      tokenDetails:'当前聊天 · Token 明细', cacheTip:'累计缓存输入 ÷ 累计输入', contextDetails:'上下文占用',
      nativeContext:'codex原生显示上下文使用情况', nativeContextUnavailable:'当前客户端无法使用此设置。',
      nativeContextFailed:'原生显示设置未保存，请重试。',
      total:'累计 token', input:'输入 token', output:'输出 token', reasoning:'推理 token', cached:'缓存输入 token',
      occupancy:'占用比例', used:'已用 token', remaining:'剩余 token', window:'窗口上限',
      check:'检查更新', download:'前往 GitHub 下载',
      install:'自动更新', updating:'正在更新…', updateFailed:'更新失败，可重试',
      runtime:'插件运行信息', helper:'辅助进程', pid:'进程 PID', port:'调试端口', clientPid:'客户端 PID', connection:'连接状态', uptime:'运行时间',
      connected:'已连接', waiting:'未连接', offline:'网络已断开', snapshot:'仅使用快照', usageUnavailable:'未取得实时用量', stop:'立即关闭', restart:'重启',
      stopping:'正在关闭状态条…', restarting:'正在重启状态条…', sendFailed:'操作未发送，请稍后重试。',
      restartFailed:'重启进程创建失败，请稍后重试。', previewControl:'预览已收到操作。',
      languageFailed:'语言设置保存失败，请重试。', current:'未发现更新', error:'检查失败，请重试',
      checking:'正在检查更新…', disconnected:'连接中断，请重试', available:'发现新版本',
      pendingReset:'待刷新', day:'天', hour:'时', minute:'分', second:'秒', unknown:'未知',
      resetsAt:'重置时间', quotaUnknown:'尚无额度重置时间。',
      resetDetails:'额度重置详情', resetCards:'额度重置卡', resetLoading:'正在查询重置卡…',
      resetAccountRequired:'请登录 OpenAI 账号并使用 OpenAI 模型，才能查看重置卡。',
      resetUnavailable:'暂时无法读取重置卡信息，请稍后重试。', resetNoDetails:'当前仅能查询可用张数。',
      resetWaiting:'联网后自动查询。', resetRetry:'查询失败，恢复连接后会自动重试。', resetChecked:'上次查询',
      availableCards:'可用张数', granted:'获得日期', expires:'到期日期', noExpiry:'无到期日',
      cardAvailable:'可用', cardRedeeming:'使用中', cardRedeemed:'已使用',
    },
    'en-US':{
      product:'Codex Usage Monitor', settings:'Codex Usage Monitor settings', language:'Language',
      cache:'Cache', reset:'Reset',
      tokenDetails:'Chat token usage', cacheTip:'Cached input ÷ total input', contextDetails:'Context usage',
      nativeContext:'Show native Codex context usage', nativeContextUnavailable:'This setting is unavailable in the current client.',
      nativeContextFailed:'Could not save the native display setting. Try again.',
      total:'Total tokens', input:'Input tokens', output:'Output tokens', reasoning:'Reasoning tokens', cached:'Cached input',
      occupancy:'Used capacity', used:'Tokens used', remaining:'Tokens left', window:'Window size',
      check:'Check for updates', download:'Download on GitHub',
      install:'Auto-update', updating:'Updating…', updateFailed:'Update failed. Retry.',
      runtime:'Monitor runtime info', helper:'Helper', pid:'Helper PID', port:'Debug port', clientPid:'Client PID', connection:'Connection', uptime:'Uptime',
      connected:'Connected', waiting:'Disconnected', offline:'Offline', snapshot:'Using a snapshot', usageUnavailable:'Live usage unavailable', stop:'Stop now', restart:'Restart',
      stopping:'Stopping the monitor…', restarting:'Restarting the monitor…', sendFailed:'Could not send command. Try again.',
      restartFailed:'Could not start the monitor. Try again.', previewControl:'Preview received the command.',
      languageFailed:'Could not save language. Try again.', current:'Up to date', error:'Check failed. Retry.',
      checking:'Checking…', disconnected:'Disconnected. Retry.', available:'New version',
      pendingReset:'Pending', day:'d', hour:'h', minute:'m', second:'s', unknown:'Unknown',
      resetsAt:'Resets', quotaUnknown:'No quota reset time yet.',
      resetDetails:'Quota reset details', resetCards:'Quota reset cards', resetLoading:'Checking reset cards…',
      resetAccountRequired:'Sign in with an OpenAI account and use an OpenAI model to see reset cards.',
      resetUnavailable:'Reset card information is unavailable. Try again later.', resetNoDetails:'Only the available count is known.',
      resetWaiting:'Checks automatically when connected.', resetRetry:'Check failed. It will retry after reconnecting.', resetChecked:'Last checked',
      availableCards:'Available cards', granted:'Granted', expires:'Expires', noExpiry:'No expiry date',
      cardAvailable:'Available', cardRedeeming:'Redeeming', cardRedeemed:'Redeemed',
    },
  };
  let locale;
  const t=key=>messages[locale][key];
  const supported=value=>value==='zh-CN'||value==='en-US';
  const id = 'codex-composer-meter';
  const root = document.createElement('div'); root.id = id;
  const shadow = root.attachShadow({ mode: 'open' });
  shadow.innerHTML = `<style>
    :host { position:fixed; z-index:100; display:block; color:var(--text-secondary,#6b7280); font:11px/1.45 system-ui,"Microsoft YaHei",sans-serif; }
    * { box-sizing:border-box; } button,select { font:inherit; color:inherit; cursor:pointer; }
    .bar { display:flex; align-items:center; justify-content:center; height:100%; gap:7px; white-space:nowrap; font-size:10.5px; }
    .total,.context,.settings,.reset { border:0; background:transparent; padding:0 2px; border-radius:4px; }
    .total,.context,.reset { display:inline-flex; align-items:center; justify-content:center; gap:2px; }
    .context { width:22px; height:100%; flex-shrink:0; }
    .reset { color:color-mix(in srgb,currentColor 75%,transparent); }
    .context-ring { width:14px; height:14px; border-radius:50%; background:conic-gradient(currentColor var(--context-fill,0%),color-mix(in srgb,currentColor 27%,transparent) 0); mask:radial-gradient(farthest-side,transparent calc(100% - 2px),#000 calc(100% - 1.5px)); }
    .context[hidden] { display:none; }
    .bar button:is(:hover,:focus-visible) { background:rgba(128,128,128,.12); outline:1px solid rgba(128,128,128,.3); }
    .settings { position:relative; display:inline-flex; align-items:center; justify-content:center; width:20px; height:20px; flex-shrink:0; }
    .settings svg { width:13px; height:13px; }
    .connection-dot { position:absolute; right:1px; bottom:1px; width:7px; height:7px; border:1px solid var(--surface-primary,#fff); background:#e45151; border-radius:50%; pointer-events:none; }
    .connection-dot[data-connected="true"] { background:#289951; }
    .panel.settings-panel { left:auto; right:0; transform:none; width:220px; max-width:calc(100vw - 24px); max-height:70vh; overflow:auto; padding-bottom:8px; }
    .settings-header { margin-bottom:8px; }
    .settings-header .heading { margin:0 0 8px; display:flex; align-items:baseline; gap:5px; }
    .settings-version { font-size:10px; font-weight:400; opacity:.72; }
    .settings-tools { display:flex; justify-content:space-between; align-items:flex-start; gap:8px; font-size:10px; }
    .language-control { display:grid; justify-items:start; gap:3px; }
    .native-context-control { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-top:8px; font-size:11px; }
    .native-context-control input { appearance:none; display:flex; align-items:center; flex-shrink:0; width:26px; height:15px; margin:0; padding:2px; border:0; border-radius:999px; background:color-mix(in srgb,currentColor 30%,transparent); color:inherit; cursor:pointer; }
    .native-context-control input::before { content:''; width:11px; height:11px; border-radius:50%; background:var(--surface-primary,#fff); }
    .native-context-control input:checked { justify-content:flex-end; background:var(--text-primary,#31363d); }
    .native-context-control input:disabled { opacity:.45; cursor:default; }
    .native-context-help { margin-top:3px; font-size:10px; color:var(--text-secondary,#6b7280); }
    .update-control { min-width:0; text-align:right; font-size:10px; overflow-wrap:anywhere; }
    .process-actions { display:flex; justify-content:space-between; gap:8px; margin-top:8px; }
    .process-actions button,.update-control button,.language-control select { border:1px solid rgba(128,128,128,.28); background:transparent; }
    .process-actions button { flex:0 1 80px; padding:3px 8px; border-radius:6px; }
    .update-control button,.language-control select { padding:2px 6px; border-radius:4px; white-space:nowrap; }
    .language-control option { background:var(--surface-primary,#fff); }
    .runtime { border-top:1px solid rgba(128,128,128,.17); padding-top:5px; }
    .runtime summary { display:flex; align-items:center; justify-content:space-between; cursor:pointer; padding:4px 0; font-weight:600; list-style:none; }
    .runtime summary::-webkit-details-marker { display:none; }
    .runtime summary::after { content:''; width:5px; height:5px; border-right:1px solid; border-bottom:1px solid; transform:rotate(-45deg); margin-right:3px; }
    .runtime[open] summary::after { transform:rotate(45deg); }
    .runtime .item { font-size:11px; }
    .process-actions button:hover:enabled,.update-control button:hover:enabled { background:rgba(128,128,128,.12); }
    .process-actions button:disabled,.update-control button:disabled { opacity:.45; cursor:default; }
    .process-actions [data-action="stop"] { color:#c54747; }
    .process-feedback { margin-top:8px; font-size:11px; }
    .process-feedback:empty,.update-feedback:empty { display:none; }
    .update-feedback,.update-link { margin-top:3px; }
    .update-link { display:block; color:inherit; text-decoration:underline; }
    .update-link[hidden] { display:none; }
    strong { font-weight:600; font-variant-numeric:tabular-nums; color:var(--text-primary,#31363d); }
    .warn { color:#b7791f; } .high { color:#c54747; }
    .panel { position:absolute; bottom:calc(100% + 12px); left:50%; transform:translateX(-50%); width:210px; padding:13px 12px; border:1px solid rgba(128,128,128,.23); border-radius:12px; background:var(--surface-primary,#fff); color:var(--text-primary,#31363d); box-shadow:0 8px 30px #0002; font-size:12px; }
    .panel[hidden] { display:none; } .heading { font-weight:600; margin-bottom:8px; }
    .reset-panel { left:auto; right:0; transform:none; width:250px; max-width:calc(100vw - 24px); max-height:min(320px,65vh); overflow:auto; }
    .reset-panel .heading:not(:first-child) { margin-top:10px; }
    .reset-panel p { margin:0; }
    .reset-panel p:empty { display:none; }
    .reset-card { border-top:1px solid rgba(128,128,128,.17); margin-top:6px; padding-top:6px; }
    .reset-card .item { font-size:11px; padding:2px 0; }
    dl { margin:0; } .item { display:flex; justify-content:space-between; gap:12px; padding:4px 0; }
    dt { color:var(--text-secondary,#6b7280); } dd { margin:0; font-variant-numeric:tabular-nums; }
    @media(prefers-color-scheme:dark) { :host { color:var(--text-secondary,#aaa); } strong,.panel { color:var(--text-primary,#ddd); } .panel { background:var(--surface-primary,#252525); } }
  </style><div class="bar">
    <button class="total" aria-expanded="false" aria-controls="details" data-tooltip="tokenDetails"><strong data-k="total">—</strong> tok</button>
    <span data-tooltip="cacheTip"><span data-text="cache"></span> <strong data-k="cache">—</strong></span>
    <button class="context" data-label="contextDetails" aria-expanded="false" aria-controls="context-details"><span class="context-ring" aria-hidden="true"></span></button>
    <button class="reset" data-k="reset" data-label="resetDetails" aria-expanded="false" aria-controls="reset-details">—</button>
    <button class="settings" data-label="settings" aria-expanded="false" aria-controls="process-details"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9.2 3-.6 2.2-1.9 1.1-2.2-.5-2 3.4 1.6 1.7v2.2l-1.6 1.7 2 3.4 2.2-.5 1.9 1.1.6 2.2h4l.6-2.2 1.9-1.1 2.2.5 2-3.4-1.6-1.7v-2.2l1.6-1.7-2-3.4-2.2.5-1.9-1.1-.6-2.2z"/><circle cx="11.2" cy="12" r="3"/></svg><span class="connection-dot" aria-hidden="true"></span></button>
  </div>
  <section class="panel" id="details" hidden data-label="tokenDetails"><div class="heading" data-text="tokenDetails"></div><dl>
  <div class="item"><dt data-text="total"></dt><dd data-detail="total">—</dd></div>
  <div class="item"><dt data-text="input"></dt><dd data-detail="input">—</dd></div>
  <div class="item"><dt data-text="output"></dt><dd data-detail="output">—</dd></div>
  <div class="item"><dt data-text="reasoning"></dt><dd data-detail="reasoning">—</dd></div>
  <div class="item"><dt data-text="cached"></dt><dd data-detail="cached">—</dd></div>
  </dl></section>
  <section class="panel reset-panel" id="reset-details" hidden data-label="resetDetails">
    <div class="heading" data-text="resetDetails"></div>
    <dl class="reset-windows"></dl>
    <div class="heading" data-text="resetCards"></div>
    <p class="reset-feedback" role="status"></p>
    <div class="reset-cards"></div>
  </section>
  <section class="panel" id="context-details" hidden data-label="contextDetails"><div class="heading" data-text="contextDetails"></div><dl>
  <div class="item"><dt data-text="occupancy"></dt><dd data-context-percent>—</dd></div>
  <div class="item"><dt data-text="used"></dt><dd data-context-detail="used">—</dd></div>
  <div class="item"><dt data-text="remaining"></dt><dd data-context-detail="remaining">—</dd></div>
  <div class="item"><dt data-text="window"></dt><dd data-context-detail="window">—</dd></div>
  </dl></section>
  <section class="panel settings-panel" id="process-details" hidden data-label="settings">
  <div class="settings-header">
    <div class="heading"><span data-text="product"></span><span class="settings-version">v${version}</span></div>
    <div class="settings-tools">
      <label class="language-control">
        <span data-text="language"></span>
        <select disabled><option value="zh-CN" lang="zh-CN">简体中文</option><option value="en-US" lang="en-US">English</option></select>
      </label>
      <div class="update-control">
        <button type="button" class="update-button" disabled></button>
        <div class="update-feedback" role="status" aria-live="polite"></div>
        <a class="update-link" target="_blank" rel="noopener noreferrer" data-text="download" hidden></a>
      </div>
    </div>
    <label class="native-context-control"><span data-text="nativeContext"></span><input type="checkbox" role="switch" disabled></label>
    <div class="native-context-help" id="native-context-help" data-text="nativeContextUnavailable" hidden></div>
  </div>
  <details class="runtime">
  <summary data-text="runtime"></summary><dl>
  <div class="item"><dt data-text="helper"></dt><dd data-process="name">—</dd></div>
  <div class="item"><dt data-text="pid"></dt><dd data-process="pid">—</dd></div>
  <div class="item"><dt data-text="port"></dt><dd data-process="endpoint">—</dd></div>
  <div class="item"><dt data-text="clientPid"></dt><dd data-process="clientPid">—</dd></div>
  <div class="item"><dt data-text="connection"></dt><dd data-process="connection">—</dd></div>
  <div class="item"><dt data-text="uptime"></dt><dd data-process="uptime">—</dd></div>
  </dl>
  </details>
  <div class="process-actions"><button type="button" data-action="stop" data-text="stop" disabled></button><button type="button" data-action="restart" data-text="restart" disabled></button></div>
  <div class="process-feedback" role="status" aria-live="polite"></div></section>`;
  const toggles = [...shadow.querySelectorAll('button[aria-controls]')];
  function close() {
    for(const button of toggles){shadow.getElementById(button.getAttribute('aria-controls')).hidden=true;button.setAttribute('aria-expanded','false');}
    runtimeDisclosure.open=false;
    clearResetDetails();
  }
  for(const button of toggles) button.addEventListener('click',()=>{
    const panel=shadow.getElementById(button.getAttribute('aria-controls')),open=panel.hidden;
    close();panel.hidden=!open;button.setAttribute('aria-expanded',String(open));
    if(open&&panel===resetPanel) {
      const session=resetSession, threadId=binding?.threadId;
      if(session.details&&session.onlineSince!==null&&!session.busy&&threadId) {
        // Check the local provider again before displaying cached account data.
        void refreshResetCards(session,threadId,true,true);
      }
      paintResetDetails();
    }
  });
  function outside(e) { if (!e.composedPath().includes(root)) close(); }
  function key(e) { if (e.key === 'Escape') close(); }
  document.addEventListener('pointerdown', outside); document.addEventListener('keydown', key);
  let data = null, lastThread = null, binding = null, hiddenReason='no-agent-composer',lastUpdate=0,controlPending=false;
  const feedback=shadow.querySelector('.process-feedback');
  const updateFeedback=shadow.querySelector('.update-feedback');
  const updateLink=shadow.querySelector('.update-link');
  const updateButton=shadow.querySelector('.update-button');
  const language=shadow.querySelector('.language-control select');
  const contextButton=shadow.querySelector('.context');
  const contextPanel=shadow.getElementById('context-details');
  const contextRing=shadow.querySelector('.context-ring');
  const nativeContextSwitch=shadow.querySelector('.native-context-control input');
  const nativeContextHelp=shadow.getElementById('native-context-help');
  const runtimeDisclosure=shadow.querySelector('.runtime');
  const settingsButton=shadow.querySelector('.settings');
  const connectionDot=shadow.querySelector('.connection-dot');
  const resetPanel=shadow.getElementById('reset-details');
  const resetFeedback=resetPanel.querySelector('.reset-feedback');
  const resetCards=resetPanel.querySelector('.reset-cards');
  const resetWindows=resetPanel.querySelector('.reset-windows');
  const resetRefreshInterval=86400000, resetReconnectDelay=60000;
  let resetSession=newResetSession(null), renderedReset=null;
  let pendingLocale=null, localeDeadline=0, controlMessage='';
  const nativeContextKey='show-context-window-usage';
  let nativeContextEnabled=null, nativeContextStatus=window.electronBridge?'loading':'unavailable';
  let nativeSettingsModule, nativeContextSubscription, nativeContextRead, nativeContextWriting=false;
  let nativeContextEvents=0, destroyed=false;
  function applyLocale(next) {
    if(!supported(next)||next===locale)return;
    locale=next;
    root.lang=locale;
    for(const el of shadow.querySelectorAll('[data-text]'))el.textContent=t(el.dataset.text);
    for(const el of shadow.querySelectorAll('[data-label]'))el.setAttribute('aria-label',t(el.dataset.label));
    for(const el of shadow.querySelectorAll('[data-tooltip]'))el.title=t(el.dataset.tooltip);
  }
  function canSend() {
    return !controlPending&&data?.process?.controlToken&&Date.now()-lastUpdate<=8000&&typeof window.__codexMeterControl==='function';
  }
  function send(command) {
    window.__codexMeterControl(JSON.stringify({...command,token:data.process.controlToken}));
  }
  async function getNativeServices() {
    if(!nativeSettingsModule) {
      // Reuse the native services already initialized by Codex, without
      // hard-coding asset or module IDs.
      for(const script of [...document.querySelectorAll('script[type="module"][src]')].reverse()) {
        const url=new URL(script.src,location.href);
        if(url.protocol!==location.protocol||url.host!==location.host||!url.pathname.startsWith('/assets/'))continue;
        const entry=await import(url.href).catch(()=>null);
        const loaded=entry?.__webpack_require__?.c;
        if(!loaded)continue;
        nativeSettingsModule=Object.values(loaded).map(module=>module.exports).find(exports=>
          exports&&Object.hasOwn(exports,'appServices')&&Object.hasOwn(exports,'setAppServices'));
        if(nativeSettingsModule)break;
      }
    }
    return nativeSettingsModule?.appServices;
  }
  async function nativeRequest(result) {
    try{return await result;}
    finally{result?.[Symbol.dispose]?.();}
  }
  function disposeNativeHandles(handles) {
    for(const handle of [...new Set(handles)].reverse()) {
      try{handle?.[Symbol.dispose]?.();}catch{}
    }
  }
  function clearResetDetails() {
    renderedReset=null;
    resetWindows.replaceChildren();
    resetCards.replaceChildren();
    resetFeedback.textContent='';
  }
  function newResetSession(startedAt) {
    return {startedAt,onlineSince:null,attempted:false,failed:false,checkedAt:null,details:null,threadId:null,gate:null,busy:null,auth:null};
  }
  function replaceResetSession(startedAt) {
    const previous=resetSession;
    resetSession=newResetSession(startedAt);
    clearTimeout(previous.busy?.timer);
    if(previous.auth)disposeNativeHandles(previous.auth.handles);
    clearResetDetails();
  }
  function validTimestamp(value) {
    return Number.isFinite(value)&&value>0&&value<=8.64e12?value:null;
  }
  function resetDetailsFrom(result) {
    const raw=result?.rateLimitResetCredits;
    const count=typeof raw?.availableCount==='bigint'||typeof raw?.availableCount==='number'
      ||typeof raw?.availableCount==='string'&&/^\d+$/.test(raw.availableCount)
      ?Number(raw.availableCount):NaN;
    if(!Number.isSafeInteger(count)||count<0)return null;
    // Keep only display fields. Discard account IDs, credit IDs and backend text.
    const bucket=result.rateLimitsByLimitId?.codex??result.rateLimits;
    const windows=[bucket?.primary,bucket?.secondary].flatMap(window=>{
      const resetsAt=validTimestamp(window?.resetsAt);
      return resetsAt===null?[]:[{minutes:window.windowDurationMins,resetsAt}];
    });
    const statusLabels={available:'cardAvailable',redeeming:'cardRedeeming',redeemed:'cardRedeemed'};
    const cards=Array.isArray(raw.credits)?raw.credits.filter(card=>card&&typeof card==='object').map(card=>({
      status:Object.hasOwn(statusLabels,card.status)?statusLabels[card.status]:'unknown',
      grantedAt:validTimestamp(card.grantedAt),
      expiresAt:validTimestamp(card.expiresAt),
      noExpiry:card.expiresAt===null,
    })):null;
    return {count,cards,windows};
  }
  function resetQueryDue(session,now) {
    if(session.onlineSince===null)return false;
    if(session.failed)return !session.attempted&&now-session.onlineSince>=resetReconnectDelay;
    return session.checkedAt===null||now-session.checkedAt>=resetRefreshInterval;
  }
  function updateResetSchedule(connected) {
    const startedAt=data?.process?.startedAt;
    if(startedAt&&startedAt!==resetSession.startedAt)replaceResetSession(startedAt);
    const session=resetSession;
    const now=Date.now();
    if(!connected) {
      session.onlineSince=null;
      session.attempted=false;
      return;
    }
    if(session.onlineSince===null) {
      session.onlineSince=now;
      // Revalidate the active provider and authentication after reconnecting.
      session.threadId=null;
    }
    const threadId=binding?.threadId;
    if(!threadId||session.busy)return;
    const needsGate=session.threadId!==threadId;
    if(needsGate||session.gate==='eligible'&&resetQueryDue(session,now)) {
      void refreshResetCards(session,threadId,needsGate);
    }
  }
  async function getResetAccount(session,managers,isCurrent) {
    if(session.auth)return session.auth.account;
    const handles=[];
    let retained=false;
    try {
      // The open request owns the returned RPC stub. Keep both alive while
      // the account monitor and its authentication subscription are in use.
      const accountRequest=managers.openAccount('local');
      handles.push(accountRequest);
      const account=await accountRequest;
      handles.push(account);
      if(!isCurrent()||typeof account?.subscribeAuthStatus!=='function')return null;
      const invalidate=()=>{
        if(destroyed||resetSession!==session||session.auth?.account!==account)return;
        replaceResetSession(session.startedAt);
        paint();
      };
      const subscriptionRequest=account.subscribeAuthStatus(invalidate);
      handles.push(subscriptionRequest);
      const subscription=await subscriptionRequest;
      handles.push(subscription);
      if(!subscription||!isCurrent())return null;
      session.auth={account,handles};
      retained=true;
      subscription.onRpcBroken?.(invalidate);
      return account;
    } finally {
      if(!retained)disposeNativeHandles(handles);
    }
  }
  async function refreshResetCards(session,threadId,needsGate,verifyOnly=false) {
    const request={reading:false};
    session.busy=request;
    if(needsGate){session.threadId=threadId;session.gate=null;}
    const isCurrent=()=>!destroyed&&resetSession===session&&session.busy===request;
    const canQuery=()=>isCurrent()&&session.onlineSince!==null&&navigator.onLine&&resolveComposer()?.threadId===threadId;
    const fail=()=>{
      if(request.reading)session.failed=true;
      else session.gate='resetUnavailable';
    };
    request.timer=setTimeout(()=>{
      if(!isCurrent())return;
      fail();
      session.busy=null;
      paint();
    },12000);
    const handles=[];
    try {
      const services=await getNativeServices();
      const managers=services?.appServerManagers;
      if(!isCurrent())return;
      if(!managers){fail();return;}
      if(services.copilot) {
        const preferences=await nativeRequest(services.copilot.getPreferences());
        const usingCopilot=preferences?.useForInference&&await nativeRequest(services.copilot.isAvailable());
        if(!isCurrent())return;
        if(usingCopilot){session.gate='resetAccountRequired';return;}
      }
      const account=await getResetAccount(session,managers,isCurrent);
      if(!isCurrent())return;
      if(!account){fail();return;}
      const auth=await nativeRequest(account.getAuthMethod({priority:'critical'}));
      if(!isCurrent())return;
      if(auth!=='chatgpt'&&auth!=='chatgptAuthTokens'){
        session.details=null;
        session.checkedAt=null;
        session.gate='resetAccountRequired';
        return;
      }
      const managerRequest=managers.open('local');
      handles.push(managerRequest);
      const connection=await managerRequest;
      const manager=connection?.manager;
      handles.push(manager);
      if(!isCurrent())return;
      if(connection?.status!=='ready'||!manager){fail();return;}
      const provider=(await nativeRequest(manager.sendRequest('thread/read',{threadId,includeTurns:false})))?.thread?.modelProvider;
      if(!isCurrent())return;
      session.gate=provider==='openai'?'eligible':'resetAccountRequired';
      if(verifyOnly||session.gate!=='eligible'||!canQuery()||!resetQueryDue(session,Date.now()))return;
      request.reading=true;
      session.attempted=true;
      const result=await nativeRequest(manager.sendRequest('account/rateLimits/read',{excludeResetCreditDetails:false}));
      if(!isCurrent())return;
      const details=resetDetailsFrom(result);
      if(!details){fail();return;}
      session.details=details;
      session.checkedAt=Date.now();
      session.failed=false;
    } catch {
      if(isCurrent())fail();
    } finally {
      clearTimeout(request.timer);
      disposeNativeHandles(handles);
      if(isCurrent()){session.busy=null;paint();}
    }
  }
  function addResetRow(list,label,value) {
    const row=document.createElement('div');
    row.className='item';
    const term=document.createElement('dt');
    const detail=document.createElement('dd');
    term.textContent=label;
    detail.textContent=value;
    row.append(term,detail);
    list.append(row);
  }
  function windowLabel(window) {
    const minutes=window.minutes;
    return minutes>=1440?`${Math.round(minutes/1440)}${t('day')}`:minutes>0?`${minutes/60}${t('hour')}`:'';
  }
  function paintResetDetails() {
    if(resetPanel.hidden)return;
    const session=resetSession;
    const threadId=binding?.threadId;
    const gate=session.threadId===threadId?session.gate:null;
    const view=gate==='eligible'&&session.onlineSince!==null?session.details:null;
    const message=view?(view.cards===null?'resetNoDetails':''):
      !threadId?'resetAccountRequired':
      gate&&gate!=='eligible'?gate:
      session.busy?'resetLoading':
      session.failed?'resetRetry':'resetWaiting';
    if(renderedReset?.view===view&&renderedReset.message===message&&renderedReset.locale===locale)return;
    clearResetDetails();
    renderedReset={view,message,locale};
    if(message)resetFeedback.textContent=t(message);
    if(!view)return;
    const time=timestamp=>timestamp==null?'—':new Date(timestamp*1000).toLocaleString(locale);
    for(const window of view.windows)addResetRow(resetWindows,[windowLabel(window),t('resetsAt')].filter(Boolean).join(' '),time(window.resetsAt));
    const count=document.createElement('dl');
    addResetRow(count,t('availableCards'),view.count.toLocaleString(locale));
    addResetRow(count,t('resetChecked'),new Date(session.checkedAt).toLocaleString(locale));
    resetCards.append(count);
    for(const card of view.cards??[]) {
      const item=document.createElement('div');
      item.className='reset-card';
      const status=document.createElement('strong');
      status.textContent=t(card.status);
      const dates=document.createElement('dl');
      addResetRow(dates,t('granted'),time(card.grantedAt));
      addResetRow(dates,t('expires'),card.noExpiry?t('noExpiry'):time(card.expiresAt));
      item.append(status,dates);
      resetCards.append(item);
    }
  }
  function applyNativeContext(result) {
    if(typeof result?.effective!=='boolean')throw new Error('Native context setting is unavailable');
    nativeContextEnabled=result.effective;
    nativeContextStatus='ready';
  }
  async function readNativeContext(settings) {
    const events=nativeContextEvents;
    const result=await nativeRequest(settings.read(nativeContextKey));
    if(events===nativeContextEvents)applyNativeContext(result);
  }
  function refreshNativeContext() {
    if(!binding||!window.electronBridge||nativeContextSubscription||nativeContextRead||nativeContextWriting)return;
    nativeContextRead=(async()=>{
      try {
        const settings=(await getNativeServices())?.settings;
        if(destroyed)return;
        if(typeof settings?.subscribe==='function') {
          const subscription=await nativeRequest(settings.subscribe(nativeContextKey,result=>{
            if(destroyed||typeof result?.effective!=='boolean')return;
            nativeContextEvents++;
            applyNativeContext(result);
            paint();
          })).catch(()=>null);
          if(destroyed){subscription?.[Symbol.dispose]?.();return;}
          nativeContextSubscription=subscription;
        }
        await readNativeContext(settings);
      } catch {
        nativeContextSubscription?.[Symbol.dispose]?.();
        nativeContextSubscription=null;
        if(nativeContextStatus!=='ready')nativeContextStatus='unavailable';
      } finally {
        nativeContextRead=null;
        if(!destroyed)paint();
      }
    })();
  }
  nativeContextSwitch.addEventListener('change',async()=>{
    if(nativeContextStatus!=='ready'||nativeContextWriting)return;
    const enabled=nativeContextSwitch.checked;
    nativeContextWriting=true;
    if(controlMessage==='nativeContextFailed')controlMessage='';
    paint();
    try {
      await nativeContextRead;
      if(destroyed)return;
      const settings=(await getNativeServices())?.settings;
      await nativeRequest(settings.write(nativeContextKey,enabled));
      await readNativeContext(settings);
      if(nativeContextEnabled!==enabled)throw new Error('Native context setting did not change');
    } catch {
      controlMessage='nativeContextFailed';
    } finally {
      nativeContextWriting=false;
      if(!destroyed)paint();
    }
  });
  language.addEventListener('change',()=>{
    if(canSend()&&supported(data?.locale)&&supported(language.value)&&language.value!==locale) {
      pendingLocale=language.value;
      localeDeadline=Date.now()+8000;
      if(controlMessage==='languageFailed')controlMessage='';
      try{send({action:'set-locale',locale:pendingLocale});}
      catch{pendingLocale=null;controlMessage='languageFailed';}
    }
    paint();
  });
  function canInstall(release) {
    return release?.installable&&['available','update-error'].includes(release.state);
  }
  updateButton.addEventListener('click',()=>{
    if(!canSend()||updateButton.disabled)return;
    const release=data.release;
    const install=canInstall(release);
    data.release=install?{...release,state:'updating'}:{state:'checking'};
    try{send({action:install?'update':'check-update'});}
    catch{data.release=install?{...release,state:'update-error'}:{state:'error'};}
    paint();
  });
  for(const button of shadow.querySelectorAll('.process-actions button'))button.addEventListener('click',()=>{
    if(!canSend())return;
    const action=button.dataset.action;
    controlPending=true;
    controlMessage=action==='restart'?'restarting':'stopping';
    try{send({action});}
    catch{controlPending=false;controlMessage='sendFailed';}
    paint();
  });
  const norm = x => typeof x === 'string' ? x.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i)?.[0]?.toLowerCase() ?? null : null;
  function isDotSurface() {
    const url=new URL(window.location.href);
    return [url.pathname,url.searchParams.get('initialRoute')].includes('/spotlight');
  }
  function resolveComposer() {
    // Dot reuses the agent composer in its dedicated Spotlight window.
    if(isDotSurface())return null;
    // ChatGPT Work and Codex share the agent composer; plain ChatGPT Chat uses
    // data-chatgpt-composer. Cached, hidden tabs must never supply the active ID.
    // Dot and side panels share this marker. Bind only the main chat, regardless of focus.
    const candidates=[...document.querySelectorAll('[data-codex-composer-root] [data-composer-footer-responsive]')]
      .filter(visible).filter(footer=>!footer.closest('[data-chatgpt-composer],.messaging-root,[data-role="composer"],[data-tab-id^="sidechat:"],[data-app-shell-focus-area="right-panel"]'))
      .map(footer=>({footer,composer:footer.closest('[data-codex-composer-root]')}));
    candidates.sort((a,b)=>b.footer.getBoundingClientRect().bottom-a.footer.getBoundingClientRect().bottom);
    const selected=candidates[0];
    if(!selected)return null;
    const direct=selected.composer.querySelector('[data-above-composer-conversation-id]');
    return {...selected,threadId:norm(direct?.getAttribute('data-above-composer-conversation-id'))};
  }
  function visible(el) {
    if(!el||el.closest('[hidden],[inert],[aria-hidden="true"]'))return false;
    const rect=el.getBoundingClientRect(),style=getComputedStyle(el);
    return rect.width>0&&rect.height>0&&style.visibility!=='hidden'&&style.display!=='none';
  }
  function controlGap(footer) {
    // The agent footer is a two-row grid. Its first child is the editor, and
    // its right column stretches across the free area. Measure actual controls.
    const f=footer.getBoundingClientRect();
    const selector='button,[role="button"],[role="combobox"],[role="img"][aria-label],input:not([type="hidden"]),select';
    const controls=[...footer.querySelectorAll(selector)].filter(visible)
      .filter(el=>!el.closest('[data-composer-input],[data-composer-input-layout],[contenteditable="true"]'))
      .filter(el=>!el.parentElement?.closest(selector))
      .map(el=>el.getBoundingClientRect());
    if(controls.length<2)return null;
    const lowest=controls.reduce((a,b)=>a.bottom>b.bottom?a:b);
    const row=controls.filter(r=>Math.abs((r.top+r.bottom-lowest.top-lowest.bottom)/2)<Math.min(r.height,lowest.height)/2).sort((a,b)=>a.left-b.left);
    const gaps=[];
    for(let i=1,right=row[0]?.right;i<row.length;i++){
      const r=row[i];
      if(r.left>right)gaps.push({start:right+8,end:r.left-8});
      right=Math.max(right,r.right);
    }
    const gap=gaps.sort((a,b)=>(b.end-b.start)-(a.end-a.start))[0];
    if(!gap)return null;
    return {...gap,top:Math.max(f.top,Math.min(...row.map(r=>r.top))),height:Math.min(f.bottom,Math.max(...row.map(r=>r.bottom)))-Math.max(f.top,Math.min(...row.map(r=>r.top)))};
  }
  function place() {
    binding=resolveComposer();
    const current=binding?.threadId??null;
    if (current !== lastThread) { close(); lastThread = current; paint(); }
    if (!binding) { hiddenReason=isDotSurface()?'dot-surface':'no-agent-composer';root.style.display = 'none';close();return; }
    const {footer}=binding;
    if (!root.isConnected) document.body.append(root);
    const gap=controlGap(footer);
    if(!gap){hiddenReason='no-control-gap';root.style.display='none';return;}
    const {start,end,top,height}=gap;
    let width=end-start;
    // Never cover native actions. Hide when there is no genuine free space.
    if (width < 220 || height < 20) { hiddenReason='insufficient-space';root.style.display = 'none'; return; }
    width = Math.min(430,width);
    hiddenReason=null;
    root.style.cssText = `position:fixed;z-index:100;display:block;left:${start+(end-start-width)/2}px;top:${top}px;width:${width}px;height:${height}px;`;
    const foreground = getComputedStyle(footer).color;
    root.style.setProperty('--text-primary',foreground);
    root.style.setProperty('--text-secondary',foreground);
    let surface=footer;
    while(surface){const bg=getComputedStyle(surface).backgroundColor;if(bg!=='rgba(0, 0, 0, 0)'&&bg!=='transparent'){root.style.setProperty('--surface-primary',bg);break;}surface=surface.parentElement;}
  }
  const fmt = n => n == null ? '—' : n >= 1e9 ? (n/1e9).toFixed(2)+'B' : n >= 1e6 ? (n/1e6).toFixed(2)+'M' : n >= 1e3 ? (n/1e3).toFixed(1)+'K' : String(n);
  const detailFormatter=new Intl.NumberFormat('en-US',{notation:'compact',maximumFractionDigits:2});
  function setDetail(el,value){el.textContent=value==null?'—':detailFormatter.format(value);el.title=value==null?'':value.toLocaleString(locale);}
  function remaining(resetsAt) {
    if (!resetsAt) return '—'; let s = Math.ceil(resetsAt - Date.now()/1000); if (s <= 0) return t('pendingReset');
    const d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);
    return d ? `${d}d${h}h` : h ? `${h}h${m}m` : `${m}m${s%60}s`;
  }
  function paint() {
    const u = data?.threadId === lastThread ? data?.usage : null;
    const put = (key,text) => { shadow.querySelector(`[data-k="${key}"]`).textContent = text; };
    put('total',fmt(u?.total)); put('cache',u?.cacheRate == null ? '—' : u.cacheRate.toFixed(1)+'%');
    const percent=u?.contextPercent;
    const fill=Number.isFinite(percent)?Math.min(100,Math.max(0,percent)):0;
    contextButton.hidden=nativeContextEnabled===true||nativeContextStatus==='loading';
    if(contextButton.hidden) {
      contextPanel.hidden=true;
      contextButton.setAttribute('aria-expanded','false');
    }
    contextRing.style.setProperty('--context-fill',fill+'%');
    contextRing.classList.toggle('warn',fill>=70&&fill<85);
    contextRing.classList.toggle('high',fill>=85);
    shadow.querySelector('[data-context-percent]').textContent=Number.isFinite(percent)?percent.toFixed(0)+'%':'—';
    for(const el of shadow.querySelectorAll('[data-detail]')) setDetail(el,u?.[el.dataset.detail]);
    const contextDetails={used:u?.context,window:u?.window,remaining:u?.context!=null&&u?.window!=null?Math.max(0,u.window-u.context):null};
    for(const el of shadow.querySelectorAll('[data-context-detail]'))setDetail(el,contextDetails[el.dataset.contextDetail]);
    const wins=data?.quota?.windows ?? [];
    const shownWins=root.getBoundingClientRect().width<340&&wins.length>1?[wins.reduce((a,b)=>a.remaining<b.remaining?a:b)]:wins;
    put('reset',`${t('reset')} ${shownWins.map(w=>remaining(w.resetsAt)).join(' / ')||'—'}`);
    shadow.querySelector('[data-k="reset"]').title=wins.length?wins.map(w=>
      [windowLabel(w),t('resetsAt'),w.resetsAt?new Date(w.resetsAt*1000).toLocaleString(locale):t('unknown')].filter(Boolean).join(' ')
    ).join(' · '):t('quotaUnknown');
    const process=data?.process,fresh=process&&Date.now()-lastUpdate<=8000;
    const quotaFresh=data?.quota?.source==='live'&&Date.now()-data.quota.observedAt<120000;
    const connection=!fresh?'waiting':!navigator.onLine?'offline':quotaFresh?'connected':wins.length?'snapshot':'usageUnavailable';
    connectionDot.dataset.connected=String(connection==='connected');
    settingsButton.title=`${t('settings')} · ${t(connection)}`;
    settingsButton.setAttribute('aria-label',settingsButton.title);
    updateResetSchedule(connection==='connected');
    paintResetDetails();
    const elapsed=process?.startedAt?Math.max(0,Math.floor((Date.now()-Date.parse(process.startedAt))/1000)):null;
    const uptime=elapsed==null?null:elapsed>=3600?`${Math.floor(elapsed/3600)}${t('hour')} ${Math.floor(elapsed%3600/60)}${t('minute')}`:`${Math.floor(elapsed/60)}${t('minute')} ${elapsed%60}${t('second')}`;
    const processFields={name:process?.name,pid:process?.pid,endpoint:process?.port?`127.0.0.1:${process.port}`:null,clientPid:process?.clientPid,connection:t(connection),uptime};
    for(const el of shadow.querySelectorAll('[data-process]'))el.textContent=processFields[el.dataset.process]??'—';
    const canControl=canSend();
    if(pendingLocale&&Date.now()>=localeDeadline){pendingLocale=null;controlMessage='languageFailed';}
    const selectedLocale=pendingLocale??locale;
    if(language.value!==selectedLocale)language.value=selectedLocale;
    language.disabled=!canControl||!supported(data?.locale)||pendingLocale!==null;
    nativeContextSwitch.checked=nativeContextEnabled===true;
    nativeContextSwitch.disabled=nativeContextStatus!=='ready'||nativeContextWriting;
    nativeContextHelp.hidden=nativeContextStatus!=='unavailable';
    if(nativeContextHelp.hidden)nativeContextSwitch.removeAttribute('aria-describedby');
    else nativeContextSwitch.setAttribute('aria-describedby',nativeContextHelp.id);
    const feedbackText=t(controlMessage)??controlMessage;
    if(feedback.textContent!==feedbackText)feedback.textContent=feedbackText;
    const release=data?.release;
    const checking=release?.state==='checking';
    const updating=release?.state==='updating';
    const failed=release?.state==='update-error';
    const updateAvailable=release?.state==='available';
    for(const button of shadow.querySelectorAll('.process-actions button'))button.disabled=!canControl||updating;
    let message=t(release?.state)??'';
    if(checking)message=t(fresh?'checking':'disconnected');
    if(updateAvailable)message=`${t('available')} ${release.tag}`;
    if(failed)message=t('updateFailed');
    if(updating)message=release.tag??'';
    if(updateFeedback.textContent!==message)updateFeedback.textContent=message;
    const updateLabel=updating?t('updating'):canInstall(release)?t('install'):t('check');
    if(updateButton.textContent!==updateLabel)updateButton.textContent=updateLabel;
    updateButton.title=updateLabel;
    updateButton.disabled=!canControl||checking||updating;
    updateLink.hidden=!updateAvailable&&!failed;
    if((updateAvailable||failed)&&release.tag)updateLink.href=`https://github.com/Yang-goat/codex-usage-monitor/releases/tag/${encodeURIComponent(release.tag)}`;
    const bar=shadow.querySelector('.bar'), available=root.getBoundingClientRect().width;
    bar.style.fontSize='10.5px';bar.style.gap='7px';
    if(available>0&&bar.scrollWidth>available+1){bar.style.fontSize='9px';bar.style.gap='4px';}
    root.style.visibility=available>0&&bar.scrollWidth>available+1?'hidden':'visible';
  }
  const timer=setInterval(()=>{place();paint();refreshNativeContext();},1000);
  window.__codexComposerMeter = {
    state:()=>{place();return {threadId:binding?.threadId??null,scope:binding?'agent':null,mounted:root.isConnected,visible:root.isConnected&&root.style.display!=='none'&&root.style.visibility!=='hidden',hiddenReason,version,revision,resetCardsReady:resetSession.details!==null};},
    update:payload=>{place();data=payload;lastUpdate=Date.now();applyLocale(payload.locale);paint();},
    controlError:message=>{controlPending=false;controlMessage=message;paint();},
    localeResult:({locale:next,saved})=>{
      pendingLocale=null;
      if(!saved)controlMessage='languageFailed';
      applyLocale(next);
      paint();
    },
    destroy:()=>{destroyed=true;clearInterval(timer);replaceResetSession(null);nativeContextSubscription?.[Symbol.dispose]?.();document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key);root.remove();delete window.__codexComposerMeter;}
  };
  applyLocale('zh-CN');place();paint();refreshNativeContext();
})();
