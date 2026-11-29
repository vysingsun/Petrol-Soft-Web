import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { fuel_soldService } from '@/modules/fuel-sold/services/api.service'

interface Ifuel {
    _id: any
    fuel_name: string
    station_id: any
    coefficient_id: any
    createdAt: any
}

class FormData {
    fuel: any
    nozzle_start?: string | null
    nozzle_end?: string | null
    quantity_sold_liter?: number | null
    exchange_rate?: number | null
    amount_per_liter_khr?: number | null
    amount_per_liter_us?: number | null
    station_id: any
    fuel_old?: string | null
    createdAt: any
    description?: string | null = ''
    startTime?: string = ''
    endTime?: string = ''
    // Payment breakdown (optional) — undefined/null = not tracked
    cash_khr?: number | null
    khqr_khr?: number | null
    cash_usd?: number | null
    khqr_usd?: number | null
    createdBy?: {
        _id: string
        firstName: string
        lastName: string
    }
    updatedBy?: {
        _id: string
        firstName: string
        lastName: string
    }
}

class ReportFilters {
    date_range?: any
    fuel_type?: any
    createdBy?: string
}

export interface IFuelSold {
    _id: string
    fuel: {
        _id: string
        fuel_name: string
        color: string
        coefficient_value: number
    }
    quantity_sold_liter: number
    exchange_rate: number
    amount_per_liter_khr: number
    amount_per_liter_us: number
    total_amount_us: number
    total_amount_khr: number
    station_id: string
    createdAt: string
    updatedAt: string
    description?: string
    startTime?: string
    endTime?: string
    // Payment breakdown (optional) — null = not tracked
    cash_khr?: number | null
    khqr_khr?: number | null
    cash_usd?: number | null
    khqr_usd?: number | null
    createdBy?: {
        _id: string
        firstName: string
        lastName: string
    }
    updatedBy?: any
}

interface IFuelSoldFilters {
    search: string
    fuel_type: string
    createdBy: string
    date_from: string
    date_to: string
    page_number: number
    page_size: number
}

export const useFuelSoldStore = defineStore('fuelSoldStore', () => {
    const { t } = useI18n()
    const formData = ref(new FormData())
    const isCreatedSuccess = ref(true)
    const filterForm = ref<any>(new ReportFilters())
    const fuels = ref<any[]>([])

    const loading = ref(false)
    const fuelSales = ref<IFuelSold[]>([])

    const totalCount = ref(0)
    const totals = ref({
        amount_khr: 0,
        quantity_liter: 0,
        total_amount_us: 0,
        total_amount_khr: 0,
    })

    const filters = ref<IFuelSoldFilters>({
        search: '',
        fuel_type: '',
        createdBy: '',
        date_from: '',
        date_to: '',
        page_number: 1,
        page_size: 10,
    })

    const headers = ref([
        { text: t('fuel_sold.fuel_type'), value: 'fuel' },
        { text: t('fuel_sold.sold_by'), value: 'createdBy' },
        { text: t('fuel_sold.quantity_as_liter'), value: 'quantity_sold_liter' },
        { text: t('fuel_sold.quantity_as_ton'), value: 'quantity_sold_ton' },
        { text: t('fuel_sold.amount_per_liter_khr'), value: 'amount_per_liter_khr' },
        { text: t('fuel_sold.amount_per_liter_us'), value: 'amount_per_liter_us' },
        { text: t('fuel_sold.exchange_rate'), value: 'exchange_rate' },
        { text: t('fuel_sold.total_amount_khr'), value: 'total_amount_khr' },
        { text: t('fuel_sold.total_amount_us'), value: 'total_amount_us' },
        { text: t('fuel_sold.start_time'), value: 'startTime' },
        { text: t('fuel_sold.end_time'), value: 'endTime' },
        { text: t('fuel_sold.date'), value: 'createdAt' },
    ])

    function prepareFuelSoldParams() {
        const params: any = {}
        const filter = filterForm.value
        if (filter.fuel_type) params['fuelId'] = filter.fuel_type
        if (filter.createdBy) params['createdBy'] = filter.createdBy
        if (filter.date_range) {
            params['start_date'] = filter.date_range?.start
            params['end_date'] = filter.date_range?.end
        }
        return params
    }

    const getFuelSales = async () => {
        try {
            loading.value = true
            const params: any = {
                page_number: filters.value.page_number,
                page_size: filters.value.page_size,
            }
            if (filters.value.search) params.search = filters.value.search
            if (filters.value.fuel_type) params.fuelId = filters.value.fuel_type
            if (filters.value.createdBy) params.createdBy = filters.value.createdBy
            if (filters.value.date_from) params.start_date = filters.value.date_from
            if (filters.value.date_to) params.end_date = filters.value.date_to

            const res = await fuel_soldService.getFuelSoldByStationId(params)
            if (res.data.success) {
                fuelSales.value = filters.value.page_number > 1 ? [...fuelSales.value, ...res.data.data] : res.data.data
                totalCount.value = res.data.count || 0
                totals.value = res.data.totals || { quantity_sold_liter: 0, total_amount_us: 0, total_amount_khr: 0 }
            }
        } catch (error) {
            console.error('Error fetching fuel sales:', error)
        } finally {
            loading.value = false
        }
    }

    const groupedByDate = computed(() => {
        const groups: Record<string, IFuelSold[]> = {}
        fuelSales.value.forEach(sale => {
            const date = new Date(sale.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                timeZone: 'Asia/Phnom_Penh',
            })
            if (!groups[date]) groups[date] = []
            groups[date].push(sale)
        })
        return groups
    })

    const deleteFuelSale = async (id: string) => {
        try {
            const res = await fuel_soldService.delete(id)
            return res.data.success
        } catch (error) {
            console.error('Error deleting fuel sale:', error)
            return false
        }
    }

    const resetFilters = () => {
        filters.value = {
            search: '',
            fuel_type: '',
            createdBy: '',
            date_from: '',
            date_to: '',
            page_number: 1,
            page_size: 10,
        }
    }

    const saveFuelSold = async () => {
        const res = await fuel_soldService.create(formData.value)
        if (!res.data.success) isCreatedSuccess.value = false
    }

    const resetData = () => {
        formData.value = new FormData()
        fuels.value = []
    }

    const readDataFromApi = async (id: any) => {
        const { data } = await fuel_soldService.get(id)
        readFuedSold(data.data)
        fuels.value = [data.data.fuel]
        formData.value.fuel = data.data.fuel._id
        formData.value.fuel_old = data.data.fuel._id
    }

    const readFuedSold = ({
        fuel = undefined,
        quantity_sold_liter = undefined,
        exchange_rate = undefined,
        nozzle_start = undefined,
        nozzle_end = undefined,
        amount_per_liter_khr = undefined,
        amount_per_liter_us = undefined,
        station_id = undefined,
        createdAt = undefined,
        description = '',
        startTime = '',
        endTime = '',
        cash_khr = null,
        khqr_khr = null,
        cash_usd = null,
        khqr_usd = null,
        createdBy = undefined,
        updatedBy = undefined,
    }: Partial<FormData> = {}) => {
        formData.value = {
            fuel,
            quantity_sold_liter,
            exchange_rate,
            nozzle_start,
            nozzle_end,
            amount_per_liter_khr,
            amount_per_liter_us,
            station_id,
            createdAt,
            description,
            startTime,
            endTime,
            cash_khr,
            khqr_khr,
            cash_usd,
            khqr_usd,
            createdBy,
            updatedBy,
        }
    }

    return {
        fuels,
        headers,
        formData,
        resetData,
        filterForm,
        saveFuelSold,
        readDataFromApi,
        isCreatedSuccess,
        prepareFuelSoldParams,

        totals,
        loading,
        filters,
        fuelSales,
        totalCount,
        getFuelSales,
        resetFilters,
        groupedByDate,
        deleteFuelSale,
    }
})
