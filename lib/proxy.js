const { requireW2, LOCALHOST, sudoPrompt } = require('./util');

const {
  enableProxy, disableProxy, sudoMacProxyHelper, getServerProxy,
} = requireW2('set-global-proxy');

const TITLE = 'Whistle Web Debugging Proxy (System Proxy Enabled)';
const DISABLED_TITLE = TITLE.replace('Enabled', 'Not Enabled');
let isEnabled;

exports.enableProxy = async (options) => {
  await sudoMacProxyHelper(sudoPrompt);
  enableProxy({
    port: options.port,
    host: options.host || LOCALHOST,
    bypass: options.bypass,
  });
  isEnabled = true;
};

exports.disableProxy = async () => {
  await sudoMacProxyHelper(sudoPrompt);
  disableProxy();
  isEnabled = false;
};

exports.isEnabled = () => isEnabled;

// 判断当前系统代理是否指向指定 host:port，避免退出时误关其他程序设置的代理
exports.isSystemProxyFor = (options) => new Promise((resolve) => {
  if (!options || !options.port) {
    resolve(false);
    return;
  }
  getServerProxy((err, proxy) => {
    if (err || !proxy) {
      resolve(false);
      return;
    }
    const host = options.host || LOCALHOST;
    const port = String(options.port);
    const { http, https } = proxy;
    const matches = (item) => !!item && item.enabled
      && item.host === host && String(item.port) === port;
    resolve(matches(http) && matches(https));
  });
});

exports.setEnabled = (flag) => {
  isEnabled = flag;
};

exports.getTitle = () => (isEnabled ? TITLE : DISABLED_TITLE);
