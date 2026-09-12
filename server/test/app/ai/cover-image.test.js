'use strict';

const assert = require('assert');
const { PNG } = require('pngjs');
const {
  COVER_ASPECT_RATIO,
  resolveCoverSize,
  computeCenterCrop,
  cropBufferToCoverAspect,
} = require('../../../app/ai/utils/cover-image');
const { buildComicCoverPrompt } = require('../../../app/ai/prompt/comic-cover');

function makePng(width, height) {
  const png = new PNG({ width, height });
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (width * y + x) << 2;
      png.data[idx] = x % 256;
      png.data[idx + 1] = y % 256;
      png.data[idx + 2] = 80;
      png.data[idx + 3] = 255;
    }
  }
  return PNG.sync.write(png);
}

describe('test/app/ai/cover-image.test.js', () => {
  describe('resolveCoverSize()', () => {
    it('keeps explicit size', () => {
      assert.strictEqual(
        resolveCoverSize({ protocol: 'openai', requestedSize: '512x768' }),
        '512x768'
      );
    });

    it('maps grok to portrait 3:4-ish size', () => {
      assert.strictEqual(resolveCoverSize({ protocol: 'grok' }), '768x1024');
    });

    it('maps dall-e-3 to portrait 1024x1792', () => {
      assert.strictEqual(
        resolveCoverSize({ protocol: 'openai', model: 'dall-e-3' }),
        '1024x1792'
      );
    });

    it('maps gpt-image / openai to 1024x1536', () => {
      assert.strictEqual(
        resolveCoverSize({ protocol: 'openai', model: 'gpt-image-2' }),
        '1024x1536'
      );
    });
  });

  describe('computeCenterCrop()', () => {
    it('does not crop near 3:4', () => {
      const crop = computeCenterCrop({ width: 768, height: 1024 });
      assert.strictEqual(crop.changed, false);
      assert.strictEqual(crop.cropW, 768);
      assert.strictEqual(crop.cropH, 1024);
    });

    it('crops 2:3 portrait to 3:4', () => {
      const crop = computeCenterCrop({ width: 1024, height: 1536 });
      assert.strictEqual(crop.changed, true);
      assert.strictEqual(crop.cropW, 1024);
      assert.strictEqual(crop.cropH, Math.round(1024 / COVER_ASPECT_RATIO));
      assert.ok(crop.sy > 0);
    });

    it('crops square to 3:4', () => {
      const crop = computeCenterCrop({ width: 1024, height: 1024 });
      assert.strictEqual(crop.changed, true);
      assert.strictEqual(crop.cropW, 768);
      assert.strictEqual(crop.cropH, 1024);
      assert.strictEqual(crop.sx, 128);
    });
  });

  describe('cropBufferToCoverAspect()', () => {
    it('crops square png to 3:4', () => {
      const cropped = cropBufferToCoverAspect(makePng(1024, 1024));
      const png = PNG.sync.read(cropped);
      assert.strictEqual(png.width, 768);
      assert.strictEqual(png.height, 1024);
    });

    it('returns original buffer when already 3:4', () => {
      const original = makePng(768, 1024);
      const cropped = cropBufferToCoverAspect(original);
      assert.strictEqual(cropped, original);
    });
  });

  describe('buildComicCoverPrompt()', () => {
    it('includes title, style and 3:4 constraints', () => {
      const prompt = buildComicCoverPrompt({
        title: '星际冒险记',
        stylePrompt: '日系全彩',
        hasCharacters: true,
      });
      assert(prompt.includes('星际冒险记'));
      assert(prompt.includes('日系全彩'));
      assert(prompt.includes('3:4'));
      assert(prompt.includes('禁止黑边'));
      assert(prompt.includes('主要角色形象'));
    });

    it('appends constraints to custom prompt', () => {
      const prompt = buildComicCoverPrompt({
        title: 'x',
        customPrompt: '自定义封面：夜色都市',
      });
      assert(prompt.startsWith('自定义封面：夜色都市'));
      assert(prompt.includes('满版出血'));
    });
  });
});