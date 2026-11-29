<template>
    <div>
        <label class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
            {{ t('fuel_sold.payment.title') }}
        </label>

        <!-- Looks like a form field; opens the popup -->
        <button
            type="button"
            class="pay-field"
            :aria-label="t('fuel_sold.payment.title')"
            @click="open = true"
        >
            <span class="flex-1 min-w-0 text-left">
                <span v-if="parts.length" class="flex flex-wrap gap-x-3 gap-y-0.5 text-gray-900 dark:text-white">
                    <span v-for="(p, i) in parts" :key="i" class="whitespace-nowrap">
                        <span class="text-gray-500 dark:text-gray-300">{{ p.label }}</span>
                        {{ p.amount }}
                    </span>
                </span>
                <span v-else class="block truncate text-gray-400">
                    {{ readonly ? t('fuel_sold.payment.not_recorded') : t('fuel_sold.payment.placeholder') }}
                </span>
                <span v-if="parts.length && status !== 'matched'" class="block text-xs mt-0.5" :class="statusText">
                    {{ status === 'short' ? t('fuel_sold.payment.remaining') : t('fuel_sold.payment.over') }}:
                    {{ formatMoney(Math.abs(cmp.diff), isUsdStation(sale.currency)) }}
                </span>
            </span>
            <svg class="w-5 h-5 flex-shrink-0 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z"
                />
            </svg>
        </button>

        <PaymentBreakdownModal
            :show="open"
            :sale="sale"
            :initial="modelValue"
            :readonly="readonly"
            @save="onSave"
            @close="open = false"
        />
    </div>
</template>

<script setup lang="ts">
    import { computed, ref } from 'vue'
    import { useI18n } from 'vue-i18n'
    import PaymentBreakdownModal from './PaymentBreakdownModal.vue'
    import {
        PAYMENT_KEYS,
        compare,
        formatMoney,
        isUsdKey,
        isUsdStation,
        type PaymentValues,
        type SaleTotals,
    } from '@/modules/fuel-sold/utils/paymentBreakdown'

    const props = defineProps<{
        modelValue: Partial<PaymentValues>
        sale: SaleTotals
        readonly?: boolean
    }>()
    const emit = defineEmits<{ (e: 'update:modelValue', v: PaymentValues): void }>()

    const { t } = useI18n()
    const open = ref(false)

    const tracked = computed(() => PAYMENT_KEYS.some(k => props.modelValue[k] !== null && props.modelValue[k] !== undefined))

    // e.g. "Cash 800,000 ៛ · KHQR 200,000 ៛ · Cash $19.63" (non-zero only);
    // the amount already carries the currency symbol.
    const parts = computed(() =>
        tracked.value
            ? PAYMENT_KEYS.filter(k => Number(props.modelValue[k] ?? 0) > 0).map(k => ({
                  label: t(`fuel_sold.payment.${k.split('_')[0]}`),
                  amount: formatMoney(Number(props.modelValue[k]), isUsdKey(k)),
              }))
            : [],
    )

    const cmp = computed(() => compare(props.modelValue, props.sale))
    const status = computed(() => cmp.value.status)
    const statusText = computed(() => (status.value === 'short' ? 'text-red-600' : 'text-amber-600'))

    const onSave = (values: PaymentValues) => {
        emit('update:modelValue', values)
        open.value = false
    }
</script>

<style lang="scss" scoped>
    .pay-field {
        @apply w-full flex items-center gap-2 bg-gray-50 border border-gray-300 text-sm rounded-lg p-2.5 min-h-[42px]
            hover:border-gray-400 focus:outline-none focus:ring-2
            dark:bg-gray-600 dark:border-gray-500 transition;
    }
    .pay-field:focus {
        border-color: var(--color-secondary);
        --tw-ring-color: var(--color-secondary);
    }
</style>
