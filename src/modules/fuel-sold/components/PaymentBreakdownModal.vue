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
                @click.self="emit('close')"
            >
                <div
                    class="w-full sm:max-w-lg bg-white dark:bg-gray-800 rounded-t-2xl sm:rounded-2xl shadow-2xl max-h-[92vh] overflow-y-auto"
                    role="dialog"
                    aria-modal="true"
                >
                    <!-- Header -->
                    <div class="px-5 pt-5 pb-3 border-b border-gray-100 dark:border-gray-700">
                        <h3 class="text-lg font-bold text-gray-900 dark:text-white">{{ t('fuel_sold.payment.title') }}</h3>
                        <p v-if="!readonly" class="text-sm text-gray-500 dark:text-gray-400">
                            {{ t('fuel_sold.payment.subtitle') }}
                        </p>
                        <div class="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                            <span class="text-gray-600 dark:text-gray-300">
                                {{ t('fuel_sold.payment.total') }}:
                                <b class="text-gray-900 dark:text-white">{{ fmtStation(result.total) }}</b>
                            </span>
                            <span class="text-gray-500 dark:text-gray-400">
                                {{ fmtLiters(sale.liters) }} {{ t('fuel_sold.payment.liters') }}
                            </span>
                            <span v-if="sale.rate > 0" class="text-gray-500 dark:text-gray-400">
                                {{ t('fuel_sold.payment.rate') }}: 1$ = {{ Math.round(sale.rate).toLocaleString('en-US') }}៛
                            </span>
                        </div>
                    </div>

                    <!-- Entry / detail -->
                    <div class="px-5 py-4">
                        <!-- 2 × 2 grid: method × currency -->
                        <div class="grid grid-cols-[auto_1fr_1fr] gap-x-3 gap-y-2 items-center">
                            <span></span>
                            <span class="text-xs font-semibold text-gray-500 dark:text-gray-400">{{ t('fuel_sold.payment.riel') }}</span>
                            <span class="text-xs font-semibold text-gray-500 dark:text-gray-400">{{ t('fuel_sold.payment.dollar') }}</span>

                            <template v-for="method in methods" :key="method">
                                <span class="text-sm font-semibold text-gray-700 dark:text-gray-200 pr-1">
                                    {{ t(`fuel_sold.payment.${method}`) }}
                                </span>
                                <div v-for="cur in ['khr', 'usd'] as const" :key="cur" class="relative">
                                    <input
                                        :value="display[`${method}_${cur}`]"
                                        type="text"
                                        :inputmode="cur === 'usd' ? 'decimal' : 'numeric'"
                                        autocomplete="off"
                                        :placeholder="readonly ? '—' : '0'"
                                        :disabled="readonly"
                                        class="pay-input"
                                        @input="onInput(`${method}_${cur}`, $event)"
                                    />
                                    <span class="pay-suffix">{{ cur === 'usd' ? '$' : '៛' }}</span>
                                </div>
                            </template>
                        </div>

                        <!-- Live received vs total -->
                        <div v-if="hasAnyValue || !readonly" class="mt-4 rounded-xl px-4 py-3 text-sm" :class="statusClass">
                            <div class="flex justify-between gap-2">
                                <span>{{ t('fuel_sold.payment.received') }}</span>
                                <b>{{ fmtStation(result.received) }}</b>
                            </div>
                            <div class="flex justify-between gap-2 mt-0.5">
                                <span>{{ statusLabel }}</span>
                                <b v-if="result.status !== 'matched'">{{ fmtStation(Math.abs(result.diff)) }}</b>
                                <b v-else>✓</b>
                            </div>
                            <p v-if="missingRate" class="mt-1 text-xs">{{ t('fuel_sold.payment.no_rate') }}</p>
                        </div>

                        <!-- Actions -->
                        <div class="mt-5 flex gap-3">
                            <template v-if="readonly">
                                <button type="button" class="btn-ghost flex-1" @click="emit('close')">
                                    {{ t('fuel_sold.payment.close') }}
                                </button>
                            </template>
                            <template v-else>
                                <button type="button" class="btn-ghost flex-1" @click="emit('close')">
                                    {{ t('fuel_sold.payment.cancel') }}
                                </button>
                                <button type="button" class="btn-primary flex-1" :disabled="missingRate" @click="onSave">
                                    {{ t('fuel_sold.payment.save') }}
                                </button>
                            </template>
                        </div>
                    </div>
                </div>
            </div>
        </Transition>
    </Teleport>
</template>

<script setup lang="ts">
    import { computed, reactive, watch } from 'vue'
    import { useI18n } from 'vue-i18n'
    import {
        PAYMENT_KEYS,
        compare,
        formatMoney,
        isUsdKey,
        isUsdStation,
        needsRate,
        roundFor,
        type PaymentKey,
        type PaymentValues,
        type SaleTotals,
    } from '@/modules/fuel-sold/utils/paymentBreakdown'

    const props = defineProps<{
        show: boolean
        sale: SaleTotals
        /** Current values (null = not tracked). */
        initial?: Partial<PaymentValues>
        /** Detail view: show values only, no editing. */
        readonly?: boolean
    }>()

    const emit = defineEmits<{
        /** Values to keep on the form (all null = not tracked). */
        (e: 'save', values: PaymentValues): void
        (e: 'close'): void
    }>()

    const { t } = useI18n()
    const methods = ['cash', 'khqr'] as const

    const values = reactive<Record<PaymentKey, number | null>>({
        cash_khr: null,
        khqr_khr: null,
        cash_usd: null,
        khqr_usd: null,
    })
    const display = reactive<Record<PaymentKey, string>>({ cash_khr: '', khqr_khr: '', cash_usd: '', khqr_usd: '' })

    // ── Formatting ─────────────────────────────────────────────────────
    const usdStation = computed(() => isUsdStation(props.sale.currency))
    const fmtStation = (v: number) => formatMoney(v, usdStation.value)
    const fmtLiters = (v: number) => (Number(v) || 0).toLocaleString('en-US', { maximumFractionDigits: 2 })

    /** "1234567.5" → "1,234,567.5" (keeps a trailing "." while typing). */
    const groupDigits = (raw: string) => {
        const [int, dec] = raw.split('.')
        const grouped = (int || '').replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',')
        return dec !== undefined ? `${grouped || '0'}.${dec}` : grouped
    }

    const setValue = (key: PaymentKey, v: number | null) => {
        values[key] = v
        display[key] = v === null ? '' : groupDigits(String(v))
    }

    const onInput = (key: PaymentKey, e: Event) => {
        const el = e.target as HTMLInputElement
        let raw = el.value.replace(/[^\d.]/g, '')
        if (isUsdKey(key)) {
            const [int, ...rest] = raw.split('.')
            raw = rest.length ? `${int}.${rest.join('').slice(0, 2)}` : int
        } else {
            raw = raw.replace(/\./g, '') // Riel has no decimals
        }
        display[key] = groupDigits(raw)
        el.value = display[key]
        values[key] = raw === '' || raw === '.' ? null : Number(raw)
    }

    // ── Live comparison ────────────────────────────────────────────────
    const result = computed(() => compare(values, props.sale))
    const missingRate = computed(() => needsRate(values, props.sale))
    const hasAnyValue = computed(() => PAYMENT_KEYS.some(k => values[k] !== null))

    const statusClass = computed(() =>
        result.value.status === 'matched'
            ? 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300'
            : result.value.status === 'short'
              ? 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300'
              : 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    )
    const statusLabel = computed(() =>
        t(
            result.value.status === 'matched'
                ? 'fuel_sold.payment.matched'
                : result.value.status === 'short'
                  ? 'fuel_sold.payment.remaining'
                  : 'fuel_sold.payment.over',
        ),
    )

    // ── Save ───────────────────────────────────────────────────────────
    // All boxes empty → all null (not tracked); otherwise empty boxes = 0.
    const finalValues = (): PaymentValues => {
        const out = {} as PaymentValues
        PAYMENT_KEYS.forEach(k => (out[k] = hasAnyValue.value ? roundFor(k, values[k] ?? 0) : null))
        return out
    }

    // No warning when received ≠ total: the status line already shows it.
    const onSave = () => {
        if (missingRate.value) return
        emit('save', finalValues())
    }

    // ── Reset each time the popup opens ────────────────────────────────
    watch(
        () => props.show,
        open => {
            if (!open) return
            PAYMENT_KEYS.forEach(k => {
                const v = props.initial?.[k]
                setValue(k, v === null || v === undefined || v === ('' as any) ? null : Number(v))
            })
        },
        { immediate: true },
    )
</script>

<style lang="scss" scoped>
    .pay-input {
        @apply w-full bg-gray-50 border border-gray-300 text-gray-900 text-base rounded-lg p-2.5 pr-7 text-right
            focus:outline-none focus:ring-2 dark:bg-gray-700 dark:border-gray-600 dark:text-white
            disabled:cursor-default disabled:opacity-100;
    }
    .pay-input:focus {
        border-color: var(--color-secondary);
        --tw-ring-color: var(--color-secondary);
    }
    .pay-suffix {
        @apply absolute right-2.5 top-1/2 -translate-y-1/2 text-sm text-gray-400 pointer-events-none;
    }
    /* Theme color comes from the --color-secondary CSS variable (set per station theme) */
    .btn-primary {
        @apply py-3 px-4 rounded-xl text-white text-sm font-semibold
            disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98] transition;
        background-color: var(--color-secondary);
    }
    .btn-ghost {
        @apply py-3 px-4 rounded-xl border border-gray-300 text-gray-700 text-sm font-medium
            hover:bg-gray-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700 transition;
    }
</style>
