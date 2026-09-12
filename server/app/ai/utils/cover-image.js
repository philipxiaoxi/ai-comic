'use strict';

const { PNG } = require('pngjs');

/** 全站漫画封面标准比：宽 / 高 = 3 / 4 */
const COVER_ASPECT_WIDTH = 3;
const COVER_ASPECT_HEIGHT = 4;
const COVER_ASPECT_RATIO = COVER_ASPECT_WIDTH / COVER_ASPECT_HEIGHT;
const COVER_ASPECT_TOLERANCE = 0.02;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

function isPng(buffer) {
  return Buffer.isBuffer(buffer)
    && buffer.length >= 8
    && PNG_SIGNATURE.equals(buffer.subarray(0, 8));
}

/**
 * 按协议 / 模型选择最接近 3:4 的竖版 size。
 * 调用方显式传入 size 时尊重传入值；落盘前仍会居中裁到 3:4。
 *
 * @param {{ protocol?: string, model?: string, requestedSize?: string }} params
 * @returns {string}
 */
function resolveCoverSize({ protocol, model, requestedSize } = {}) {
  if (requestedSize && String(requestedSize).trim() && requestedSize !== 'auto') {
    return String(requestedSize).trim();
  }

  const proto = String(protocol || '').toLowerCase();
  const modelName = String(model || '').toLowerCase();

  if (proto === 'grok') {
    return '768x1024';
  }

  if (modelName.includes('dall-e-3') || modelName.includes('dalle-3') || modelName.includes('dall-e3')) {
    return '1024x1792';
  }

  // gpt-image / 多数 OpenAI 兼容中转支持 1024x1536（2:3），裁切量约 6%
  if (
    proto === 'openai'
    || modelName.startsWith('gpt-image')
    || modelName.includes('gpt-image')
  ) {
    return '1024x1536';
  }

  return '1024x1536';
}

function computeCenterCrop({ width, height, aspectRatio = COVER_ASPECT_RATIO }) {
  const srcW = Number(width);
  const srcH = Number(height);
  if (!srcW || !srcH) {
    throw new Error('封面裁切需要有效宽高');
  }

  const srcRatio = srcW / srcH;
  if (Math.abs(srcRatio - aspectRatio) <= COVER_ASPECT_TOLERANCE) {
    return { sx: 0, sy: 0, cropW: srcW, cropH: srcH, changed: false };
  }

  let cropW;
  let cropH;
  let sx;
  let sy;

  if (srcRatio > aspectRatio) {
    cropH = srcH;
    cropW = Math.max(1, Math.round(srcH * aspectRatio));
    sx = Math.floor((srcW - cropW) / 2);
    sy = 0;
  } else {
    cropW = srcW;
    cropH = Math.max(1, Math.round(srcW / aspectRatio));
    sx = 0;
    sy = Math.floor((srcH - cropH) / 2);
  }

  return { sx, sy, cropW, cropH, changed: true };
}

/**
 * 将 PNG buffer 居中裁切为 3:4。非 PNG 或已接近标准比时原样返回。
 *
 * @param {Buffer} buffer
 * @returns {Buffer}
 */
function cropBufferToCoverAspect(buffer) {
  if (!isPng(buffer)) {
    return buffer;
  }

  const source = PNG.sync.read(buffer);
  const crop = computeCenterCrop({
    width: source.width,
    height: source.height,
    aspectRatio: COVER_ASPECT_RATIO,
  });

  if (!crop.changed) {
    return buffer;
  }

  const dest = new PNG({ width: crop.cropW, height: crop.cropH });
  PNG.bitblt(source, dest, crop.sx, crop.sy, crop.cropW, crop.cropH, 0, 0);
  return PNG.sync.write(dest);
}

module.exports = {
  COVER_ASPECT_WIDTH,
  COVER_ASPECT_HEIGHT,
  COVER_ASPECT_RATIO,
  COVER_ASPECT_TOLERANCE,
  isPng,
  resolveCoverSize,
  computeCenterCrop,
  cropBufferToCoverAspect,
};
