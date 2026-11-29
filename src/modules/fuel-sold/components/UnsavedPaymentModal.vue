<template>
    <Teleport to="body">
        <Transition
            enter-active-class="transition ease-out duration-200"
            enter-from-class="opacity-0"
            enter-to-class="opacity-100"
            leave-active-class="transition ease-in duration-150"
            leave-from-class="opacity-100"
            leave-to-class="opacity-0"
        >
            <div
                v-if="show"
                class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 px-0 sm:px-4"
                @click.self="emit('stay')"
            >
                <div
                    class="w-full sm:max-w-md bg-white dark:bg-gray-800 rounded-t-2xl sm:rounded-2xl shadow-2xl p-5"
                    role="alertdialog"
                    aria-modal="true"
                >
                    <h3 class="text-lg font-bold text-gray-900 dark:text-white">
                        {{ t('fuel_sold.payment.unsaved_title') }}
                    </h3>
                    <p class="mt-1 text-sm text-gray-600 dark:text-gray-300">
                        {{ t(create ? 'fuel_sold.payment.unsaved_desc_create' : 'fuel_sold.payment.unsaved_desc') }}
                    </p>

                    <div class="mt-5 flex flex-col gap-2">
                        <button type="button" class="btn-primary" @click="emit('save')">
                            {{ t(create ? 'fuel_sold.payment.save_now' : 'fuel_sold.payment.update_now') }}
                        </button>
                        <button type="button" class="btn-danger" @click="emit('discard')">
                            {{ t('fuel_sold.payment.discard') }}
                        </button>
                        <button type="button" class="btn-ghost" @click="emit('stay')">
                            {{ t('fuel_sold.payment.keep_editing') }}
                        </button>
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<script setup lang="ts">
    import { useI18n } from 'vue-i18n'

    defineProps<{ show: boolean; create?: boolean }>()
    const emit = defineEmits<{
        (e: 'save'): void
        (e: 'discard'): void
        (e: 'stay'): void
    }>()
    const { t } = useI18n()
</script>

<style lang="scss" scoped>
    .btn-primary {
        @apply w-full py-3 px-4 rounded-xl text-white text-sm font-semibold active:scale-[0.98] transition;
        background-color: var(--color-secondary);
    }
    .btn-danger {
        @apply w-full py-3 px-4 rounded-xl border border-red-300 text-red-600 text-sm font-medium
            hover:bg-red-50 dark:border-red-500/60 dark:text-red-400 dark:hover:bg-red-900/20 transition;
    }
    .btn-ghost {
        @apply w-full py-3 px-4 rounded-xl border border-gray-300 text-gray-700 text-sm font-medium
            hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700 transition;
    }
</style>
