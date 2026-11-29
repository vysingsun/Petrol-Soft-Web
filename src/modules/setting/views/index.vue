<template>
    <div class="p-4">
        <!-- Loading -->
        <BaseLoading v-if="store.loading" />

        <!-- Main Content -->
        <Transition name="slide-up">
            <div v-if="!store.loading && store.station" class="relative z-10 w-full max-w-lg mx-auto">
                <!-- Modals -->
                <SuccessModal
                    :show="successModal.show"
                    type="success"
                    :title="successModal.title"
                    :description="successModal.description"
                    @close="successModal.show = false"
                    @confirm="handleSuccessModal"
                />
                <ErrorModal
                    :show="errorModal.show"
                    :description="errorModal.description"
                    :error-message="errorModal.message"
                    @confirm="handleErrorModalConfirm"
                />

                <!-- Glass Card -->
                <div class="glass-card rounded-3xl overflow-hidden">
                    <!-- Header -->
                    <div class="relative p-4">
                        <div class="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-1 rounded-full bg-slate-200 mt-3" />
                        <div class="flex items-start gap-4 mt-2">
                            <!-- Logo of the station's company (from its theme) -->
                            <div
                                class="flex-shrink-0 w-14 h-14 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-center overflow-hidden p-1.5"
                            >
                                <img
                                    :src="companyTheme.logo"
                                    :alt="companyTheme.name"
                                    class="max-w-full max-h-full object-contain"
                                />
                            </div>
                            <div class="flex-1 min-w-0">
                                <h1 class="text-slate-800 text-xl font-semibold tracking-tight leading-tight">
                                    {{ t('station.settings') }}
                                </h1>
                                <p class="text-slate-500 text-sm mt-0.5">
                                    {{ store.station.station_name }} · {{ store.station.owner }}
                                </p>
                            </div>
                        </div>
                        <div class="mt-6 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
                    </div>

                    <!-- Form Body -->
                    <div class="px-4 pb-4 space-y-5">
                        <!-- Currency -->
                        <div class="space-y-2">
                            <label class="block text-slate-500 text-xs font-semibold tracking-widest uppercase px-1">
                                {{ t('station.currency') }}
                            </label>
                            <div class="relative">
                                <div class="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                                    <svg
                                        class="w-4 h-4 text-slate-400"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        stroke-width="1.5"
                                    >
                                        <path
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                            d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33"
                                        />
                                    </svg>
                                </div>
                                <select
                                    v-model="localCurrency"
                                    class="glass-input w-full pl-10 pr-10 py-3.5 rounded-2xl text-slate-700 text-sm appearance-none cursor-pointer focus:outline-none transition-all"
                                >
                                    <option v-for="(label, code) in currencies" :key="code" :value="code">
                                        {{ label }}
                                    </option>
                                </select>
                                <div class="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                                    <svg
                                        class="w-4 h-4 text-slate-400"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                        stroke-width="2"
                                    >
                                        <path
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                            d="M19.5 8.25l-7.5 7.5-7.5-7.5"
                                        />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        <!-- Nozzle Toggle -->
                        <div class="glass-field rounded-2xl px-5 py-4">
                            <div class="flex items-center justify-between gap-4">
                                <div class="flex items-center gap-3 min-w-0">
                                    <div
                                        class="flex-shrink-0 w-9 h-9 rounded-xl glass-icon-sm flex items-center justify-center"
                                    >
                                        <svg
                                            style="width: 18px; height: 18px"
                                            class="icon-secondary"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                            stroke-width="1.5"
                                        >
                                            <path
                                                stroke-linecap="round"
                                                stroke-linejoin="round"
                                                d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z"
                                            />
                                        </svg>
                                    </div>
                                    <div class="min-w-0">
                                        <p class="text-slate-700 text-sm font-semibold leading-tight">
                                            {{ t('station.isNozzle') }}
                                        </p>
                                    </div>
                                </div>

                                <!-- Toggle — secondary color -->
                                <button
                                    type="button"
                                    :class="['toggle-track', localIsNozzle ? 'toggle-on bg-secondary' : 'toggle-off']"
                                    :aria-checked="localIsNozzle"
                                    role="switch"
                                    @click="localIsNozzle = !localIsNozzle"
                                >
                                    <span
                                        :class="['toggle-thumb', localIsNozzle ? 'translate-x-7' : 'translate-x-0']"
                                    />
                                </button>
                            </div>

                            <!-- Hint — swaps based on toggle -->
                            <Transition name="expand" mode="out-in">
                                <div
                                    v-if="localIsNozzle"
                                    key="on"
                                    class="mt-3 flex items-start gap-2 px-3 py-2.5 rounded-xl hint-box-on"
                                >
                                    <svg
                                        class="w-3.5 h-3.5 mt-0.5 flex-shrink-0 icon-secondary"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                    >
                                        <path
                                            fill-rule="evenodd"
                                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z"
                                            clip-rule="evenodd"
                                        />
                                    </svg>
                                    <p class="text-xs leading-relaxed hint-text-on">{{ t('station.isNozzleHint') }}</p>
                                </div>
                                <div
                                    v-else
                                    key="off"
                                    class="mt-3 flex items-start gap-2 px-3 py-2.5 rounded-xl hint-box-off"
                                >
                                    <svg
                                        class="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-slate-400"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                    >
                                        <path
                                            fill-rule="evenodd"
                                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z"
                                            clip-rule="evenodd"
                                        />
                                    </svg>
                                    <p class="text-xs leading-relaxed text-slate-400">
                                        {{ t('station.isNotNozzleHint') }}
                                    </p>
                                </div>
                            </Transition>
                        </div>

                        <!-- Payment Breakdown Toggle (cash / KHQR × ៛ / $) -->
                        <div class="glass-field rounded-2xl px-5 py-4">
                            <div class="flex items-center justify-between gap-4">
                                <div class="flex items-center gap-3 min-w-0">
                                    <div
                                        class="flex-shrink-0 w-9 h-9 rounded-xl glass-icon-sm flex items-center justify-center"
                                    >
                                        <svg
                                            style="width: 18px; height: 18px"
                                            class="icon-secondary"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                            stroke-width="1.5"
                                        >
                                            <path
                                                stroke-linecap="round"
                                                stroke-linejoin="round"
                                                d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm3 0h.008v.008H18V10.5Zm-12 0h.008v.008H6V10.5Z"
                                            />
                                        </svg>
                                    </div>
                                    <div class="min-w-0">
                                        <p class="text-slate-700 text-sm font-semibold leading-tight">
                                            {{ t('station.isPaymentBreakdown') }}
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    :class="[
                                        'toggle-track',
                                        localIsPaymentBreakdown ? 'toggle-on bg-secondary' : 'toggle-off',
                                    ]"
                                    :aria-checked="localIsPaymentBreakdown"
                                    role="switch"
                                    @click="localIsPaymentBreakdown = !localIsPaymentBreakdown"
                                >
                                    <span
                                        :class="[
                                            'toggle-thumb',
                                            localIsPaymentBreakdown ? 'translate-x-7' : 'translate-x-0',
                                        ]"
                                    />
                                </button>
                            </div>

                            <Transition name="expand" mode="out-in">
                                <div
                                    v-if="localIsPaymentBreakdown"
                                    key="on"
                                    class="mt-3 flex items-start gap-2 px-3 py-2.5 rounded-xl hint-box-on"
                                >
                                    <svg
                                        class="w-3.5 h-3.5 mt-0.5 flex-shrink-0 icon-secondary"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                    >
                                        <path
                                            fill-rule="evenodd"
                                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z"
                                            clip-rule="evenodd"
                                        />
                                    </svg>
                                    <p class="text-xs leading-relaxed hint-text-on">
                                        {{ t('station.isPaymentBreakdownHint') }}
                                    </p>
                                </div>
                                <div
                                    v-else
                                    key="off"
                                    class="mt-3 flex items-start gap-2 px-3 py-2.5 rounded-xl hint-box-off"
                                >
                                    <svg
                                        class="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-slate-400"
                                        fill="currentColor"
                                        viewBox="0 0 20 20"
                                    >
                                        <path
                                            fill-rule="evenodd"
                                            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a.75.75 0 000 1.5h.253a.25.25 0 01.244.304l-.459 2.066A1.75 1.75 0 0010.747 15H11a.75.75 0 000-1.5h-.253a.25.25 0 01-.244-.304l.459-2.066A1.75 1.75 0 009.253 9H9z"
                                            clip-rule="evenodd"
                                        />
                                    </svg>
                                    <p class="text-xs leading-relaxed text-slate-400">
                                        {{ t('station.isNotPaymentBreakdownHint') }}
                                    </p>
                                </div>
                            </Transition>
                        </div>

                        <!-- Actions -->
                        <div class="flex gap-3 pt-1">
                            <button
                                type="button"
                                :disabled="store.saving || !hasChanges"
                                class="flex-1 py-3.5 rounded-2xl btn-secondary text-sm font-medium transition-all active:scale-[0.98] disabled:opacity-40"
                                @click="handleCancel"
                            >
                                {{ t('station.cancel') }}
                            </button>
                            <button
                                type="button"
                                :disabled="store.saving || !hasChanges"
                                class="flex-[2] py-3.5 rounded-2xl bg-secondary text-white text-sm font-semibold transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2.5"
                                @click="handleSave"
                            >
                                <div
                                    v-if="store.saving"
                                    class="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"
                                />
                                <svg
                                    v-else
                                    class="w-4 h-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    stroke-width="2"
                                >
                                    <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                </svg>
                                {{ store.saving ? t('station.saving') : t('station.save') }}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </Transition>
    </div>
</template>

<script setup lang="ts">
    import { onMounted, computed, ref, reactive } from 'vue'
    import { useI18n } from 'vue-i18n'
    import { getFromCache, setCache } from '@/composables/useCache'
    import { useStationSettingsStore } from '@/modules/setting/store/index'
    import { userService } from '@/modules/app/services/api.service'
    import { getThemeByStationName } from '@/configs/themes'

    const { t } = useI18n()
    const store = useStationSettingsStore()

    // ── Cache ──────────────────────────────────────────────────────────
    let appData = getFromCache('app_data')

    const companyTheme = computed(() => getThemeByStationName(store.station?.station_name ?? ''))
    const stationId = ref<string>('')

    // ── Local form state (does NOT mutate store or cache until Save) ───
    const localCurrency = ref<string>('')
    const localIsNozzle = ref<boolean>(false)
    const localIsPaymentBreakdown = ref<boolean>(false)

    // ── Detect unsaved changes to enable/disable Save & Cancel ─────────
    const hasChanges = computed(() => {
        return (
            localCurrency.value !== store.station?.currency ||
            localIsNozzle.value !== store.station?.isNozzle ||
            localIsPaymentBreakdown.value !== !!store.station?.isPaymentBreakdown
        )
    })

    // ── Modal state ────────────────────────────────────────────────────
    const successModal = reactive({
        show: false,
        title: '',
        description: '',
    })

    const errorModal = reactive({
        show: false,
        description: '',
        message: '',
    })

    // ── Currencies list ────────────────────────────────────────────────
    // Only Khmer Riel and US Dollar are offered.
    const currencies = computed(() => ({
        KHR: t('station.currencies.KHR'),
        USD: t('station.currencies.USD'),
    }))

    // A station saved earlier with a removed currency (VND, EUR, …) shows KHR
    // instead of an empty select; Save lights up so the owner can confirm it.
    const toSupportedCurrency = (code?: string | null) =>
        code === 'KHR' || code === 'USD' ? code : 'KHR'

    // ── Handlers ───────────────────────────────────────────────────────
    const handleCancel = () => {
        // Reset local values back to current station values (no API call)
        localCurrency.value = toSupportedCurrency(store.station!.currency)
        localIsNozzle.value = store.station!.isNozzle
        localIsPaymentBreakdown.value = !!store.station!.isPaymentBreakdown
    }

    const handleSave = async () => {
        // Guard: only call API if something actually changed
        if (!hasChanges.value) return

        const success = await store.updateSettings(stationId.value, {
            currency: localCurrency.value,
            isNozzle: localIsNozzle.value,
            isPaymentBreakdown: localIsPaymentBreakdown.value,
        })

        if (success) {
            // Update store state locally — no extra GET request
            store.station!.currency = localCurrency.value
            store.station!.isNozzle = localIsNozzle.value
            store.station!.isPaymentBreakdown = localIsPaymentBreakdown.value

            // Update cache so app_data stays in sync
            if (appData.value?.stations?.[0]) {
                appData.value.stations[0].currency = localCurrency.value
                appData.value.stations[0].isNozzle = localIsNozzle.value
                appData.value.stations[0].isPaymentBreakdown = localIsPaymentBreakdown.value
                setCache('app_data', appData.value)
            }

            successModal.title = t('station.successTitle')
            successModal.description = t('station.successDesc')
            successModal.show = true
        } else {
            errorModal.description = t('station.errorDesc')
            errorModal.message = store.error ?? ''
            errorModal.show = true
        }
    }

    const handleSuccessModal = () => {
        successModal.show = false
    }

    const handleErrorModalConfirm = () => {
        errorModal.show = false
    }

    // ── Init ───────────────────────────────────────────────────────────
    const hydrate = (station: any) => {
        store.station = { ...store.station, ...station } as any
        localCurrency.value = toSupportedCurrency(station.currency)
        localIsNozzle.value = !!station.isNozzle
        localIsPaymentBreakdown.value = !!station.isPaymentBreakdown
    }

    // The same owner may change settings on the mobile app: always ask the
    // API for the latest station and keep the cache in sync with it.
    const refreshFromApi = async () => {
        try {
            const res = await userService.get()
            const fresh = res.data?.data
            if (!res.data?.success || !fresh?.stations?.[0]) return
            setCache('app_data', fresh)
            appData = getFromCache('app_data')
            // Don't overwrite choices the user is still editing here.
            if (!hasChanges.value || !store.station) hydrate(fresh.stations[0])
        } catch {
            /* offline → keep what the cache had */
        }
    }

    onMounted(async () => {
        stationId.value = appData?.value?.stations?.[0]?._id ?? ''

        // Render from cache immediately, then refresh from the API.
        const cached = appData?.value?.stations?.[0]
        if (cached?.currency !== undefined && cached?.isNozzle !== undefined) {
            hydrate(cached)
            await refreshFromApi()
        } else {
            // Fall back to API only if cache has no data
            await store.fetchStation(stationId.value)
            localCurrency.value = toSupportedCurrency(store.station?.currency)
            localIsNozzle.value = store.station?.isNozzle ?? false
            localIsPaymentBreakdown.value = !!store.station?.isPaymentBreakdown
        }
    })
</script>

<style scoped>
    /* ─── Brand tokens ─── */
    :root,
    :host {
        --primary: #3b82f6;
        --secondary: #6366f1;
    }

    .icon-primary {
        color: var(--primary);
    }
    .icon-secondary {
        color: var(--secondary);
    }

    /* ─── Light Glass Card ─── */
    .glass-card {
        background: rgba(255, 255, 255, 0.75);
        backdrop-filter: blur(32px) saturate(160%);
        -webkit-backdrop-filter: blur(32px) saturate(160%);
        border: 1px solid rgba(255, 255, 255, 0.92);
        box-shadow:
            0 20px 48px rgba(99, 102, 241, 0.1),
            0 1px 0 #fff inset;
    }

    .glass-panel {
        background: rgba(255, 255, 255, 0.65);
        backdrop-filter: blur(20px);
        border: 1px solid rgba(255, 255, 255, 0.85);
    }

    .glass-input {
        background: rgba(255, 255, 255, 0.75);
        border: 1px solid rgba(203, 213, 225, 0.85);
        backdrop-filter: blur(8px);
        transition:
            border-color 0.2s,
            background 0.2s,
            box-shadow 0.2s;
    }
    .glass-input:hover {
        background: rgba(255, 255, 255, 0.95);
        border-color: #94a3b8;
    }
    .glass-input:focus {
        background: #fff;
        border-color: var(--primary);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--primary) 15%, transparent);
    }

    .glass-field {
        background: rgba(248, 250, 252, 0.82);
        border: 1px solid rgba(226, 232, 240, 0.92);
    }

    .glass-icon {
        background: linear-gradient(135deg, #fff, #f1f5f9);
        border: 1px solid #e2e8f0;
        box-shadow: 0 2px 8px rgba(99, 102, 241, 0.08);
    }

    .glass-icon-sm {
        background: rgba(241, 245, 249, 0.92);
        border: 1px solid #e2e8f0;
    }

    /* ─── Toggle ─── */
    .toggle-track {
        position: relative;
        flex-shrink: 0;
        width: 3.5rem;
        height: 1.75rem;
        border-radius: 9999px;
        transition:
            background 0.3s,
            box-shadow 0.3s;
        border: none;
        cursor: pointer;
    }
    .toggle-on {
        box-shadow: 0 0 14px color-mix(in srgb, var(--secondary) 35%, transparent);
    }
    .toggle-off {
        background: #cbd5e1;
    }
    .toggle-on:focus,
    .toggle-off:focus {
        outline: none;
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--secondary) 30%, transparent);
    }
    .toggle-thumb {
        position: absolute;
        top: 2px;
        left: 2px;
        width: 1.5rem;
        height: 1.5rem;
        border-radius: 9999px;
        background: #fff;
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.18);
        transition: transform 0.3s cubic-bezier(0.34, 1.4, 0.64, 1);
        display: block;
    }

    /* ─── Hints ─── */
    .hint-box-on {
        background: color-mix(in srgb, var(--secondary) 8%, transparent);
        border: 1px solid color-mix(in srgb, var(--secondary) 20%, transparent);
    }
    .hint-text-on {
        color: color-mix(in srgb, var(--secondary) 80%, #1e293b);
    }
    .hint-box-off {
        background: rgba(241, 245, 249, 0.9);
        border: 1px solid rgba(226, 232, 240, 0.9);
    }

    /* ─── Buttons ─── */
    .bg-secondary {
        background-color: var(--secondary);
    }

    .btn-secondary {
        background: rgba(255, 255, 255, 0.85);
        border: 1px solid rgba(203, 213, 225, 0.9);
        color: #64748b;
        backdrop-filter: blur(8px);
        transition:
            background 0.2s,
            border-color 0.2s,
            color 0.2s;
    }
    .btn-secondary:hover:not(:disabled) {
        background: #fff;
        color: #1e293b;
        border-color: #94a3b8;
    }

    /* ─── Transitions ─── */
    .slide-up-enter-active {
        transition: all 0.45s cubic-bezier(0.34, 1.4, 0.64, 1);
    }
    .slide-up-enter-from {
        opacity: 0;
        transform: translateY(20px) scale(0.98);
    }

    .expand-enter-active {
        transition: all 0.3s ease;
        transform-origin: top;
    }
    .expand-leave-active {
        transition: all 0.2s ease;
        transform-origin: top;
    }
    .expand-enter-from,
    .expand-leave-to {
        opacity: 0;
        transform: scaleY(0.85);
    }
</style>
