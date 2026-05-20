<script setup>
import { useI18n } from 'vue-i18n'

defineProps({
  isOpen: Boolean,
  title: String,
  text: String,
})

defineEmits(['close'])

const { t } = useI18n()
</script>

<template>
  <div v-if="isOpen" class="modal-mask" @click.self="$emit('close')">
    <div class="modal-box">
      <h3>{{ title }}</h3>
      <p>{{ text }}</p>

      <div class="modal-actions">
        <button class="main-btn" @click="$emit('close')">{{ t('common.close') }}</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(9, 16, 32, 0.45);
  display: grid;
  place-items: center;
  padding: 16px;
  z-index: 20;
}

.modal-box {
  width: 100%;
  max-width: 420px;
  background: var(--panel-main);
  border: 1px solid var(--border-main);
  border-radius: 24px;
  padding: 24px;
  box-shadow: var(--shadow-strong);
}

.modal-box h3 {
  margin: 0 0 10px;
}

.modal-box p {
  margin: 0;
  color: var(--text-muted);
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}

.main-btn {
  border-radius: 12px;
  border: 1px solid var(--border-main);
  background: var(--accent-strong);
  color: #fff;
  padding: 10px 16px;
  font: inherit;
  cursor: pointer;
}
</style>
