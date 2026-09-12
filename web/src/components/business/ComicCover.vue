<!-- web/src/components/business/ComicCover.vue -->
<template>
  <div class="comic-cover" :class="coverClasses">
    <v-img
      v-if="src"
      :src="src"
      :alt="alt"
      cover
      :aspect-ratio="aspectRatio"
      class="comic-cover__image"
    >
      <template #placeholder>
        <div class="comic-cover__placeholder">
          <v-icon :size="iconSize" color="grey-lighten-1">mdi-book-open-variant</v-icon>
        </div>
      </template>
    </v-img>

    <div v-else class="comic-cover__empty">
      <v-icon :size="iconSize" color="grey-lighten-1">mdi-book-open-variant</v-icon>
      <span v-if="emptyText" class="comic-cover__empty-text">{{ emptyText }}</span>
    </div>

    <slot />
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  src: {
    type: String,
    default: '',
  },
  alt: {
    type: String,
    default: '',
  },
  emptyText: {
    type: String,
    default: '',
  },
  variant: {
    type: String,
    default: 'card',
    validator: (value) => ['card', 'featured', 'list'].includes(value),
  },
  hoverZoom: {
    type: Boolean,
    default: true,
  },
})

const aspectRatio = 3 / 4

const iconSize = computed(() => {
  if (props.variant === 'featured') return 72
  if (props.variant === 'list') return 40
  return 56
})

const coverClasses = computed(() => ({
  [`comic-cover--${props.variant}`]: true,
  'comic-cover--hover': props.hoverZoom,
  'comic-cover--empty': !props.src,
}))
</script>

<style scoped>
.comic-cover {
  position: relative;
  width: 100%;
  aspect-ratio: var(--comic-cover-aspect-ratio);
  overflow: hidden;
  background:
    radial-gradient(120% 80% at 50% 0%, rgba(99, 102, 241, 0.08), transparent 55%),
    var(--color-surface-variant);
}

.comic-cover--featured {
  max-width: var(--comic-cover-max-width);
  margin: 0 auto;
  border-radius: var(--border-radius-lg);
  box-shadow:
    0 18px 40px rgba(15, 23, 42, 0.16),
    0 2px 0 rgba(255, 255, 255, 0.35) inset;
}

.comic-cover--list {
  width: 200px;
  flex-shrink: 0;
}

.comic-cover__image,
.comic-cover__empty,
.comic-cover__placeholder {
  width: 100%;
  height: 100%;
}

.comic-cover__image {
  transform-origin: center;
  transition: transform var(--transition-slow);
}

.comic-cover--hover:hover .comic-cover__image {
  transform: scale(1.05);
}

.comic-cover__placeholder,
.comic-cover__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  background:
    linear-gradient(180deg, rgba(99, 102, 241, 0.06) 0%, transparent 42%),
    var(--color-surface-variant);
}

.comic-cover__empty-text {
  font-size: var(--font-size-caption);
  color: var(--color-on-surface-variant);
  letter-spacing: var(--letter-spacing-wide);
}

@media (max-width: 960px) {
  .comic-cover--list {
    width: 100%;
  }
}

[data-theme="dark"] .comic-cover--featured {
  box-shadow:
    0 18px 40px rgba(0, 0, 0, 0.35),
    0 1px 0 rgba(255, 255, 255, 0.04) inset;
}
</style>
