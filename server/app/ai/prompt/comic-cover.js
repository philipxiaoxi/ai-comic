'use strict';

const COVER_CONSTRAINTS = [
  '画面必须是竖版漫画单行本封面，宽高比 3:4，满版出血，主体铺满整张画布。',
  '禁止黑边、白边、信箱条、画框、海报贴在墙上、二次构图。',
  '不要对白气泡、不要分镜格子、不要水印、不要二维码。',
  '标题文字放在画面上方 18% 或下方 18% 的安全区内，左右各留约 6% 边距，不要贴边。',
  '人物头脸与关键道具放在画面中心约 70% 区域内，避免被裁切。',
].join('');

/**
 * 漫画封面提示词：出版封面风 + 竖版 3:4 构图约束。
 * 自定义 prompt 时仍追加构图约束，避免生成信箱条或横版海报。
 *
 * @param {{
 *   title: string,
 *   stylePrompt?: string,
 *   hasCharacters?: boolean,
 *   customPrompt?: string,
 * }} params
 * @returns {string}
 */
function buildComicCoverPrompt({
  title,
  stylePrompt = '',
  hasCharacters = false,
  customPrompt = '',
} = {}) {
  if (customPrompt && String(customPrompt).trim()) {
    return `${String(customPrompt).trim()}。${COVER_CONSTRAINTS}`;
  }

  const styleText = stylePrompt
    ? `，完全沿用该漫画的画风：${stylePrompt}`
    : '';
  const characterText = hasCharacters
    ? '，画面中须包含参考图中的主要角色形象（保持角色外观、服装一致）'
    : '';

  return (
    `生成《${title}》的漫画封面主视觉图${characterText}${styleText}。`
    + '参考市面上正式出版的漫画封面风格：构图大气、富有故事感，'
    + `封面上须醒目展示标题文字“${title}”，标题排版美观、有设计感（如居中/上部留白处大字标题配精美字体与装饰）；`
    + COVER_CONSTRAINTS
  );
}

module.exports = {
  COVER_CONSTRAINTS,
  buildComicCoverPrompt,
};
