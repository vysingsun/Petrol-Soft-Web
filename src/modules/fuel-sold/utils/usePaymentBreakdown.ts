import { computed, onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { onBeforeRouteLeave, onBeforeRouteUpdate, useRouter, type RouteLocationNormalized } from 'vue-router'
import { PAYMENT_KEYS, type PaymentValues, type SaleTotals } from './paymentBreakdown'

/**
 * State for the "Payment Received" field on a fuel-sale form.
 * The field is shown only while the station setting is ON.
 *
 * The popup's Save only keeps the values on the form; they reach the server
 * when the sale itself is saved. So while there are popup changes that have
 * not been saved yet, leaving the form (Cancel, Back, sidebar, browser back,
 * reload) asks first instead of silently dropping them.
 *
 * Call this BEFORE the form's own onBeforeRouteUpdate: guards run in the
 * order they were registered, and the form's guard reloads the record.
 */
export const usePaymentBreakdown = (
    formData: Ref<Record<string, any>>,
    appData: Ref<any>,
    liters: () => number,
    options: { submit?: () => void } = {},
) => {
    const router = useRouter()
    const station = computed(() => appData.value?.stations?.[0] ?? {})
    const enabled = computed(() => !!station.value?.isPaymentBreakdown)

    const sale = computed<SaleTotals>(() => ({
        liters: Number(liters()) || 0,
        currency: station.value?.currency ?? 'USD',
        pricePerLiterKhr: Number(formData.value.amount_per_liter_khr) || 0,
        pricePerLiterUs: Number(formData.value.amount_per_liter_us) || 0,
        rate: Number(formData.value.exchange_rate) || 0,
    }))

    const values = computed<Partial<PaymentValues>>(() => {
        const out: Partial<PaymentValues> = {}
        PAYMENT_KEYS.forEach(k => (out[k] = formData.value[k] ?? null))
        return out
    })

    // ── Unsaved popup changes ──────────────────────────────────────────
    const dirty = ref(false)
    const leavePrompt = ref(false)
    let pendingTo: RouteLocationNormalized | null = null

    /** Popup saved → keep the values on the form (sent with the sale). */
    const apply = (v: PaymentValues) => {
        Object.assign(formData.value, v)
        dirty.value = true
    }

    /** The sale is being saved — the popup values go with it. */
    const markSaved = () => {
        dirty.value = false
    }

    const guard = (to: RouteLocationNormalized) => {
        if (!dirty.value) return true
        pendingTo = to
        leavePrompt.value = true
        return false
    }
    onBeforeRouteLeave(guard)
    onBeforeRouteUpdate(guard)

    /** Leave anyway; the popup changes are dropped. */
    const discardAndLeave = () => {
        leavePrompt.value = false
        dirty.value = false
        if (pendingTo) router.push(pendingTo.fullPath)
        pendingTo = null
    }

    /** Save/Update the sale now (runs the form's normal validation). */
    const saveNow = () => {
        leavePrompt.value = false
        pendingTo = null
        options.submit?.()
    }

    const stay = () => {
        leavePrompt.value = false
        pendingTo = null
    }

    // Reload / close tab → the browser's own "Leave site?" prompt.
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
        if (!dirty.value) return
        e.preventDefault()
        e.returnValue = ''
    }
    onMounted(() => window.addEventListener('beforeunload', onBeforeUnload))
    onBeforeUnmount(() => window.removeEventListener('beforeunload', onBeforeUnload))

    return { enabled, sale, values, apply, markSaved, leavePrompt, discardAndLeave, saveNow, stay }
}
