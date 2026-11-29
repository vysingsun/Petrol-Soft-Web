<template>
    <BaseForm
        ref="baseFormRef"
        :title="t('fuel_sold.title')"
        :is-loading="loadingFrom"
        :editing-id="fuel_sold_id"
        :form-data="store.formData"
        :api-service="fuel_soldService"
        @on-save="handleSaveLoading"
    >
        <div class="form-grid">
            <!-- ① Fuel Type -->
            <div>
                <label class="field-label"> {{ t('fuel_sold.fuel_type') }} <span class="req">*</span> </label>
                <select v-model="selectedFuelId" class="field-input" required :disabled="mode === 'view'">
                    <option value="" disabled>{{ t('fuel_sold.fuel_type_placeholder') }}</option>
                    <option v-for="item in store.fuels" :key="item?._id" :value="item._id">
                        {{ item.fuel_name }}
                    </option>
                </select>
            </div>

            <!-- ② Quantity Sold (liters) -->
            <div>
                <label class="field-label"> {{ t('fuel_sold.quantity_as_liter') }} <span class="req">*</span> </label>
                <div class="relative">
                    <input
                        v-model="store.formData.quantity_sold_liter"
                        type="number"
                        step="0.01"
                        min="0"
                        class="field-input pr-12"
                        required
                        :disabled="mode === 'view'"
                    />
                    <button
                        v-if="mode !== 'view'"
                        type="button"
                        class="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-secondary dark:text-gray-400 dark:hover:text-secondary"
                        @click="openScanner"
                    >
                        <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="w-5 h-5">
                            <path
                                fill-rule="evenodd"
                                clip-rule="evenodd"
                                d="M5 8a1 1 0 0 1-2 0V5.923c0-.76.082-1.185.319-1.627.223-.419.558-.754.977-.977C4.738 3.082 5.162 3 5.923 3H8a1 1 0 0 1 0 2H5.923c-.459 0-.57.022-.684.082a.364.364 0 0 0-.157.157c-.06.113-.082.225-.082.684V8zm3 11a1 1 0 1 1 0 2H5.923c-.76 0-1.185-.082-1.627-.319a2.363 2.363 0 0 1-.977-.977C3.082 19.262 3 18.838 3 18.077V16a1 1 0 1 1 2 0v2.077c0 .459.022.57.082.684.038.07.087.12.157.157.113.06.225.082.684.082H8zm7-15a1 1 0 0 0 1 1h2.077c.459 0 .57.022.684.082.07.038.12.087.157.157.06.113.082.225.082.684V8a1 1 0 1 0 2 0V5.923c0-.76-.082-1.185-.319-1.627a2.363 2.363 0 0 0-.977-.977C19.262 3.082 18.838 3 18.077 3H16a1 1 0 0 0-1 1zm4 12a1 1 0 1 1 2 0v2.077c0 .76-.082 1.185-.319 1.627a2.364 2.364 0 0 1-.977.977c-.442.237-.866.319-1.627.319H16a1 1 0 1 1 0-2h2.077c.459 0 .57-.022.684-.082a.363.363 0 0 0 .157-.157c.06-.113.082-.225.082-.684V16zM3 11a1 1 0 1 0 0 2h18a1 1 0 1 0 0-2H3z"
                                fill="currentColor"
                            />
                        </svg>
                        <span class="sr-only">Scan number</span>
                    </button>
                </div>
            </div>

            <!-- ③ Amount per Liter — label uses station currency -->
            <div>
                <label class="field-label"> {{ amountPerLiterLabel }} <span class="req">*</span> </label>
                <!-- Non-USD: user enters local currency amount -->
                <input
                    v-if="!isUSD"
                    v-model="store.formData.amount_per_liter_khr"
                    type="number"
                    min="0"
                    step="0.01"
                    class="field-input"
                    required
                    :disabled="mode === 'view'"
                />

                <!-- USD: user enters USD amount directly -->
                <input
                    v-else
                    v-model="store.formData.amount_per_liter_us"
                    type="number"
                    min="0"
                    step="0.01"
                    class="field-input"
                    required
                    :disabled="mode === 'view'"
                />
            </div>

            <!-- ④ Exchange Rate — label dynamic, hidden when USD -->
            <div>
                <label class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">{{
                    t('fuel_sold.exchange_rate')
                }}</label>
                <input
                    v-model="store.formData.exchange_rate"
                    type="number"
                    step="0.01"
                    min="0"
                    :disabled="mode === 'view'"
                    class="field-input"
                    required
                />
            </div>

            <!-- ⑤ Date · Start Time · End Time — inline row -->
            <div class="col-span-full">
                <div class="date-time-row">
                    <!-- Date -->
                    <div class="date-time-cell">
                        <label class="field-label"> {{ t('fuel_sold.date') }} <span class="req">*</span> </label>
                        <VueDatePicker
                            v-model="store.formData.createdAt"
                            class="DatePicker"
                            auto-apply
                            :partial-range="false"
                            :enable-time-picker="false"
                        />
                    </div>

                    <div class="w-full flex justify-between gap-2">
                        <!-- Start Time -->
                        <div class="w-1/2 date-time-cell">
                            <label class="field-label"> {{ t('fuel_sold.start_time') }} </label>
                            <TimePicker
                                v-model="store.formData.startTime"
                                :disabled="mode === 'view'"
                                :placeholder="t('fuel_sold.time_placeholder')"
                            />
                        </div>

                        <!-- End Time -->
                        <div class="w-1/2 date-time-cell">
                            <label class="field-label"> {{ t('fuel_sold.end_time') }} </label>
                            <TimePicker
                                v-model="store.formData.endTime"
                                :disabled="mode === 'view'"
                                :placeholder="t('fuel_sold.time_placeholder')"
                            />
                        </div>
                    </div>
                </div>
            </div>

            <!-- Payment received (cash / KHQR × ៛ / $) — only when station setting is ON -->
            <PaymentBreakdownField
                v-if="payment.enabled.value"
                class="col-span-full"
                :model-value="payment.values.value"
                :sale="payment.sale.value"
                :readonly="mode === 'view'"
                @update:model-value="payment.apply"
            />

            <!-- ⑥ Description — optional, full width -->
            <div class="col-span-full">
                <label class="field-label">
                    {{ t('fuel_sold.description') }}
                </label>
                <textarea
                    v-model="store.formData.description"
                    rows="3"
                    :disabled="mode === 'view'"
                    :placeholder="mode !== 'view' ? t('fuel_sold.description_placeholder') : ''"
                    class="field-input resize-none"
                />
            </div>

            <!-- ④ Sale by or Created by -->
            <div v-if="mode !== 'create'">
                <label class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                    {{ t('fuel_sold.sold_by') }}
                </label>
                <select v-if="mode === 'edit' && isAdmin" v-model="selectedCreatedById" class="field-input">
                    <option v-for="s in staffOptions" :key="s._id" :value="s._id">{{ s.name }}</option>
                </select>
                <input v-else :value="createdByName" disabled class="field-input" />
            </div>

            <!-- ④ Edit by or Updated by -->
            <div v-if="mode === 'view' && store.formData.updatedBy">
                <label class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">
                    {{ t('fuel_sold.updated_by') }}
                </label>
                <input :value="updatedByName" disabled class="field-input" />
            </div>
        </div>
    </BaseForm>

    <!-- Payment Received changed but the sale not saved yet -->
    <UnsavedPaymentModal
        :show="payment.leavePrompt.value"
        :create="mode === 'create'"
        @save="payment.saveNow"
        @discard="payment.discardAndLeave"
        @stay="payment.stay"
    />

    <!-- Fullscreen Camera Scanner -->
    <Teleport to="body">
        <div v-if="showScanner" class="scanner-modal">
            <div class="scanner-container">
                <video ref="videoRef" autoplay playsinline></video>
                <canvas ref="canvasRef" style="display: none"></canvas>
                <div class="scanner-overlay">
                    <div class="scanner-header">
                        <button class="close-btn" @click="closeScanner">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke-width="2"
                                stroke="currentColor"
                                class="w-6 h-6"
                            >
                                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                    <div class="scanner-guide">
                        <div class="guide-frame"></div>
                        <p class="guide-text">Point camera at numbers</p>
                    </div>
                    <div class="scanner-controls">
                        <button class="capture-btn" :disabled="scanning" @click="captureAndScan">
                            <div v-if="scanning" class="spinner"></div>
                            <span v-else class="capture-circle"></span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </Teleport>
</template>

<script setup lang="ts">
    import { ref, onMounted, computed, onBeforeUnmount, onUnmounted, watch, inject, toRef } from 'vue'
    import PaymentBreakdownField from '@/modules/fuel-sold/components/PaymentBreakdownField.vue'
    import UnsavedPaymentModal from '@/modules/fuel-sold/components/UnsavedPaymentModal.vue'
    import { usePaymentBreakdown } from '@/modules/fuel-sold/utils/usePaymentBreakdown'
    import { useRoute, onBeforeRouteUpdate } from 'vue-router'
    import { useI18n } from 'vue-i18n'
    import { fuel_soldService } from '@/modules/fuel-sold/services/api.service'
    import { useFuelSoldStore } from '@/modules/fuel-sold/store/index'
    import { lookupService } from '@/atoms/lookup/lookup.services'
    import { getFromCache } from '@/composables/useCache'
    import { AuthKey } from '@/composables/useAuth'
    import { staffService } from '@/modules/staff/services/api.service'
    import VueDatePicker from '@vuepic/vue-datepicker'
    import '@vuepic/vue-datepicker/dist/main.css'
    import { initFlowbite } from 'flowbite'
    import { createWorker, type Worker } from 'tesseract.js'
    import TimePicker from '@/components/app/TimePicker.vue'

    const props = defineProps<{
        fuels: any[]
    }>()
    const { t } = useI18n()
    const { isAdmin } = inject(AuthKey)!

    // ── Camera / OCR ──────────────────────────────────────────────────
    const videoRef = ref<HTMLVideoElement | null>(null)
    const canvasRef = ref<HTMLCanvasElement | null>(null)
    const showScanner = ref(false)
    const scanning = ref(false)
    let stream: MediaStream | null = null
    let ocrWorker: Worker | null = null

    // ── Store / Route ─────────────────────────────────────────────────
    const store = useFuelSoldStore()
    const route = useRoute()
    const mode = ref(route.params.mode)
    const loading = ref(false)
    const loadingFrom = ref(true)
    const stationId = ref('')
    const fuel_sold_id = route.path.split('/').pop()

    // ── Cache ─────────────────────────────────────────────────────────
    const appData = getFromCache('app_data')

    // Station currency — fallback USD
    const currency = computed<string>(() => appData.value?.stations?.[0]?.currency ?? 'USD')
    const isUSD = computed(() => currency.value === 'USD')

    // ── Payment received popup (cash / KHQR × ៛ / $) ───────────────────
    // Registered before onBeforeRouteUpdate below, so its leave guard runs first.
    const baseFormRef = ref<{ submit: () => void } | null>(null)
    const payment = usePaymentBreakdown(
        toRef(store, 'formData') as any,
        appData,
        () => Number(store.formData.quantity_sold_liter) || 0,
        { submit: () => baseFormRef.value?.submit() },
    )
    // ── Dynamic labels ────────────────────────────────────────────────
    /**
     * "Amount per Liter" label shows the station currency in parentheses.
     *   - Original KM key had "(គិតជារៀល)" hard-coded.
     *   - We now inject the real currency so it reads e.g.  "(USD)" or "(KHR)"
     */
    const amountPerLiterLabel = computed(() => t('fuel_sold.amount_per_lite_dynamic', { currency: currency.value }))

    // ── Fuel select ───────────────────────────────────────────────────
    const selectedFuelId = computed({
        get() {
            return typeof store.formData.fuel === 'object' ? store.formData.fuel?._id : store.formData.fuel
        },
        set(value) {
            store.formData.fuel = value
        },
    })

    const handleSaveLoading = (isLoading: boolean) => {
        if (isLoading) payment.markSaved()
        loadingFrom.value = isLoading
    }

    // ── OCR ───────────────────────────────────────────────────────────
    const initializeOCR = async () => {
        ocrWorker = await createWorker('eng')
        await ocrWorker.setParameters({ tessedit_char_whitelist: '0123456789.' })
    }

    const createdByName = computed(() => {
        const user = store.formData.createdBy
        if (!user) return '—'
        return `${user.firstName} ${user.lastName}`.trim()
    })

    const updatedByName = computed(() => {
        const user = store.formData.updatedBy
        if (!user) return '—'
        return `${user.firstName} ${user.lastName}`.trim()
    })

    // ── Sold-by reassignment (Admin/Super_Admin only) ──────────────────
    const staffOptions = ref<{ _id: string; name: string }[]>([])

    const selectedCreatedById = computed({
        get() {
            const user = store.formData.createdBy as any
            return typeof user === 'object' ? user?._id : user
        },
        set(value: string) {
            store.formData.createdBy = value as any
        },
    })

    const loadStaffOptions = async () => {
        try {
            const res = await staffService.getStaffByStationId()
            staffOptions.value = (res.data.data ?? []).map((s: any) => ({
                _id: s._id,
                name: `${s.firstName} ${s.lastName}`.trim(),
            }))
        } catch {
            staffOptions.value = []
        }
    }

    const openScanner = async () => {
        showScanner.value = true
        try {
            stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
            })
            await new Promise(r => setTimeout(r, 100))
            if (videoRef.value) videoRef.value.srcObject = stream
        } catch {
            alert('Could not access camera. Please check permissions.')
            closeScanner()
        }
    }

    const closeScanner = () => {
        stream?.getTracks().forEach(t => t.stop())
        stream = null
        showScanner.value = false
        scanning.value = false
    }

    const captureAndScan = async () => {
        if (!ocrWorker || scanning.value) return
        scanning.value = true
        const video = videoRef.value
        const canvas = canvasRef.value
        if (!video || !canvas) {
            scanning.value = false
            return
        }
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
        const ctx = canvas.getContext('2d')
        if (!ctx) {
            scanning.value = false
            return
        }
        ctx.drawImage(video, 0, 0)
        try {
            const {
                data: { text },
            } = await ocrWorker.recognize(canvas)
            const numbers = text.replace(/[^\d.]/g, '').trim()
            if (numbers) {
                store.formData.quantity_sold_liter = parseFloat(numbers)
                closeScanner()
            } else {
                alert('No numbers detected. Please try again.')
                scanning.value = false
            }
        } catch {
            alert('Failed to scan. Please try again.')
            scanning.value = false
        }
    }

    // ── Lifecycle ─────────────────────────────────────────────────────
    // Shared by onMounted and onBeforeRouteUpdate — the route reuses this
    // component when only :mode changes (e.g. view → edit → view via Cancel),
    // so both must reload the pristine record rather than trusting stale state.
    const loadRecordForMode = async () => {
        if (mode.value === 'edit') {
            await store.readDataFromApi(fuel_sold_id)
            store.fuels = []
            store.fuels = props.fuels
            if (isAdmin.value) {
                await loadStaffOptions()
                // Normalize to a plain id — readDataFromApi loads it as a populated
                // user object, but submitting must always send just the id.
                const createdBy = store.formData.createdBy as any
                if (createdBy && typeof createdBy === 'object') {
                    store.formData.createdBy = createdBy._id
                }
            }
        } else if (mode.value === 'view') {
            await store.readDataFromApi(fuel_sold_id)
        }
    }

    onMounted(async () => {
        initializeOCR()
        initFlowbite()

        stationId.value = appData.value?.stations?.[0]?._id ?? ''
        store.formData.station_id = stationId.value

        if (mode.value === 'create') {
            store.formData.createdAt = new Date()
            store.fuels = []
            store.fuels = props.fuels

            // Pre-fill start/end time from cache — user can override.
            store.formData.startTime = appData.value?.startTime ?? ''
            store.formData.endTime = appData.value?.endTime ?? ''
        } else {
            await loadRecordForMode()
        }

        loadingFrom.value = false
    })

    // Re-sync fuels if parent updates the prop (e.g. after refresh)
    watch(
        () => props.fuels,
        fuels => {
            store.fuels = fuels
        },
        { immediate: false },
    )

    onBeforeUnmount(() => {
        closeScanner()
        store.resetData()
    })
    onUnmounted(() => {
        ocrWorker?.terminate()
    })
    onBeforeRouteUpdate(async (to, _from, next) => {
        mode.value = to.params.mode
        await loadRecordForMode()
        next()
    })
</script>

<style lang="scss" scoped>
    /* ── Shared field styles ── */
    .field-label {
        @apply block mb-2 text-sm font-medium text-gray-900 dark:text-white;
    }
    .req {
        @apply text-red-500 ml-0.5;
    }
    .optional {
        @apply text-gray-400 font-normal text-xs ml-1;
    }
    .field-input {
        @apply bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg
           focus:ring-secondary focus:border-secondary block w-full p-2.5
           dark:bg-gray-600 dark:border-gray-500 dark:placeholder-gray-400 dark:text-white;
    }

    /* ── Date + Time inline row ── */
    .date-time-row {
        display: grid;
        grid-template-columns: 1fr;
        gap: 1rem;
    }
    @media (min-width: 640px) {
        .date-time-row {
            grid-template-columns: 1fr 1fr;
        }
    }
    @media (min-width: 1024px) {
        /* Date gets a bit more space than the two time pickers */
        .date-time-row {
            grid-template-columns: 1.5fr 1fr 1fr;
        }
    }
    .date-time-cell {
        display: flex;
        flex-direction: column;
    }

    /* ── DatePicker ── */
    :deep(.DatePicker) {
        .dp__pointer {
            border-radius: 8px;
            padding-top: 10px;
            padding-bottom: 10px;
        }
    }

    /* ── Form grid ── */
    .form-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 1.25rem;
    }
    @media (min-width: 768px) {
        .form-grid {
            grid-template-columns: 1fr 1fr;
        }
    }
    @media (min-width: 1280px) {
        .form-grid {
            grid-template-columns: 1fr 1fr 1fr 1fr;
        }
        .form-grid .col-span-full {
            grid-column: 1 / -1;
        }
    }

    /* ── Scanner ── */
    .scanner-modal {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 9999;
        background: #000;
    }
    .scanner-container {
        width: 100%;
        height: 100%;
        position: relative;
        overflow: hidden;
    }
    video {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    .scanner-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        display: flex;
        flex-direction: column;
    }
    .scanner-header {
        padding: 20px;
        display: flex;
        justify-content: flex-end;
    }
    .close-btn {
        background: rgba(0, 0, 0, 0.5);
        border: none;
        border-radius: 50%;
        width: 44px;
        height: 44px;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        cursor: pointer;
    }
    .close-btn:hover {
        background: rgba(0, 0, 0, 0.7);
    }
    .scanner-guide {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 20px;
    }
    .guide-frame {
        width: 95%;
        max-width: 400px;
        height: 90px;
        border: 3px solid rgba(255, 255, 255, 0.8);
        border-radius: 12px;
        box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.5);
    }
    .guide-text {
        margin-top: 30px;
        color: white;
        font-size: 18px;
        font-weight: 500;
        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
    }
    .scanner-controls {
        padding: 40px 20px;
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 20px;
    }
    .capture-btn {
        background: transparent;
        border: 4px solid white;
        border-radius: 50%;
        width: 80px;
        height: 80px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.2s;
    }
    .capture-btn:active:not(:disabled) {
        transform: scale(0.95);
    }
    .capture-btn:disabled {
        opacity: 0.6;
        cursor: not-allowed;
    }
    .capture-circle {
        width: 64px;
        height: 64px;
        background: white;
        border-radius: 50%;
    }
    .spinner {
        width: 40px;
        height: 40px;
        border: 4px solid rgba(255, 255, 255, 0.3);
        border-top-color: white;
        border-radius: 50%;
        animation: spin 1s linear infinite;
    }

    @keyframes spin {
        to {
            transform: rotate(360deg);
        }
    }
</style>
