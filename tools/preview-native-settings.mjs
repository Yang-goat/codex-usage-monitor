// Model the desktop settings service and its loaded module for the standalone preview.
const listeners=new Set();
let enabled=false;
const settings={
  async read(key) {
    if(key!=='show-context-window-usage')throw new Error('Unknown preview setting');
    return {effective:enabled};
  },
  async subscribe(key,listener) {
    await settings.read(key);
    listeners.add(listener);
    return {[Symbol.dispose]:()=>listeners.delete(listener)};
  },
  async write(key,next) {
    await settings.read(key);
    enabled=next;
    document.querySelector('.native-context-preview').hidden=!next;
    for(const listener of listeners)listener({effective:next});
  },
};

export const previewAccount={
  auth:'chatgpt',provider:'openai',availableCount:2,readCount:0,fail:false,delay:0,details:true,copilot:false,
};
const authListeners=new Set();
export function changePreviewAuth(auth) {
  previewAccount.auth=auth;
  for(const listener of authListeners)listener();
}
// Returning an account or manager stub does not transfer ownership away from
// the RPC request. Access through a released request must fail in the preview.
function disposableRequest(createValue) {
  let active=true;
  const assertActive=()=>{if(!active)throw new Error('RPC stub has been disposed');};
  const request=Promise.resolve(createValue(assertActive));
  request[Symbol.dispose]=()=>{active=false;};
  return request;
}
const appServerManagers={
  openAccount() {
    return disposableRequest(assertAccount=>({
      async getAuthMethod(){assertAccount();return previewAccount.auth;},
      subscribeAuthStatus(listener) {
        assertAccount();
        return disposableRequest(assertSubscription=>{
          const notify=()=>{assertAccount();assertSubscription();listener();};
          authListeners.add(notify);
          return {[Symbol.dispose]:()=>authListeners.delete(notify)};
        });
      },
    }));
  },
  open() {
    return disposableRequest(assertManager=>({status:'ready',manager:{
      async sendRequest(method,params) {
        assertManager();
        if(method==='thread/read'&&params.includeTurns===false)return {thread:{modelProvider:previewAccount.provider}};
        if(method!=='account/rateLimits/read'||params.excludeResetCreditDetails!==false)throw new Error('Unknown preview request');
        previewAccount.readCount++;
        if(previewAccount.fail)throw new Error('Simulated offline query');
        const result={
          accountId:'preview-account-id',
          rateLimits:{secondary:{windowDurationMins:10080,resetsAt:Date.now()/1000+345678}},
          rateLimitResetCredits:{
            availableCount:previewAccount.availableCount,
            credits:previewAccount.details?[{
              id:'preview-credit-id',title:'preview-private-title',description:'preview-private-description',
              status:'available',grantedAt:1796112000,expiresAt:1798790400,
            },{
              id:'preview-credit-2',status:'available',grantedAt:1796198400,expiresAt:null,
            }].slice(0,previewAccount.availableCount):null,
          },
        };
        if(previewAccount.delay)await new Promise(resolve=>setTimeout(resolve,previewAccount.delay));
        return result;
      },
    }}));
  },
};
const copilot={
  async getPreferences(){return {useForInference:previewAccount.copilot};},
  async isAvailable(){return true;},
};

export const __webpack_require__={
  c:{preview:{exports:{appServices:{settings,appServerManagers,copilot},setAppServices(){}}}},
};
