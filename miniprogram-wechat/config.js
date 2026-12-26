/**
 * 周末去哪儿？微信小程序 · 远程高清图片配置
 *
 * 支持两种模式（二选一，推荐正式上线用「微信云存储」，免买域名与服务器）：
 *
 * 【模式 A：微信云存储（正式上线推荐，免域名备案）】
 *   1. 在微信开发者工具顶部点击「云开发」，开通云开发并复制你的「环境 ID」填入 CLOUD_ENV_ID。
 *   2. 在云开发控制台 -> 存储 -> 上传项目根目录的 7 个出发地文件夹与 assets/landmarks/。
 *   3. 复制任意已上传图片的文件 ID 前缀（形如 cloud://环境ID.xxxx-xxxx）填入 CLOUD_FILE_PREFIX。
 *
 * 【模式 B：HTTPS 静态图床（开发调试最快）】
 *   1. 保持 CLOUD_FILE_PREFIX 为空，把 IMAGE_BASE_URL 填为你的 GitHub Pages 根地址（不要以 / 结尾）。
 *   2. 在微信开发者工具「详情 -> 本地设置」勾选「不校验合法域名」，即可立刻看到全部 1,261 张高清实拍图。
 */
const CLOUD_ENV_ID = '';
const CLOUD_FILE_PREFIX = '';
const IMAGE_BASE_URL = '';

function resolveImageUrl(relPath) {
  if (!relPath) return '';
  if (
    relPath.indexOf('/assets/') === 0 ||
    relPath.indexOf('cloud://') === 0 ||
    relPath.indexOf('http://') === 0 ||
    relPath.indexOf('https://') === 0
  ) {
    return relPath;
  }
  const clean = String(relPath).replace(/^\.\.\//, '').replace(/^\/+/, '');
  if (CLOUD_FILE_PREFIX) {
    return CLOUD_FILE_PREFIX.replace(/\/+$/, '') + '/' + clean;
  }
  const base = (IMAGE_BASE_URL || '').replace(/\/+$/, '');
  if (!base) return '';
  return base + '/' + encodeURI(clean);
}

module.exports = {
  CLOUD_ENV_ID,
  CLOUD_FILE_PREFIX,
  IMAGE_BASE_URL,
  resolveImageUrl
};
