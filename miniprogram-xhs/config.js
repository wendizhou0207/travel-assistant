/**
 * 周末去哪儿？小红书小程序 · 远程高清图片根地址配置
 *
 * 说明：
 * 1. 小程序主包体积上限 2MB，全部 1,261 张小红书实拍图与 182 张 3D 地标图通过下方根地址按需加载。
 * 2. 请在下方 IMAGE_BASE_URL 填入你的静态图片托管根地址（不要以 / 结尾）：
 *    - 调试预览：填入你的 GitHub Pages 仓库根地址，并在小红书开发者工具勾选「不校验合法域名」；
 *      或在项目根目录运行本地静态服务后填入本地调试地址。
 *    - 正式上线：将图片目录上传至阿里云 OSS / 腾讯云 COS / 小红书云存储，
 *      在「小红书小程序开放平台 -> 开发设置 -> 服务器域名」添加合法域名后填入。
 * 3. 若留空，小程序会自动使用精致渐变占位卡片，全部抽盲盒、筛选、攻略、登录与评论功能均可正常运行。
 */
const IMAGE_BASE_URL = '';

function resolveImageUrl(relPath) {
  if (!relPath) return '';
  if (relPath.indexOf('/assets/') === 0 || relPath.indexOf('http://') === 0 || relPath.indexOf('https://') === 0) {
    return relPath;
  }
  const base = (IMAGE_BASE_URL || '').replace(/\/+$/, '');
  if (!base) return '';
  const clean = String(relPath).replace(/^\.\.\//, '').replace(/^\/+/, '');
  return base + '/' + encodeURI(clean);
}

module.exports = {
  IMAGE_BASE_URL,
  resolveImageUrl
};
