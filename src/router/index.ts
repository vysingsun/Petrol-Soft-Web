import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import Default_header from '@/layouts/default_header.vue'
import { MODULE_APP_ROUTES } from '@/modules'
import { AUTH } from '@/modules/auth/router/index'
import { isAuthenticated } from '@/middlewares/auth'
import { ONBOARDINGVIEW } from '@/modules/OnboardingView/router'
import { useAppStore } from '@/modules/app/store'
import { getFromCache, setCache } from '@/composables/useCache'
import { useThemeStore } from '@/stores/theme'
import { appService } from '@/modules/app/services/api.service'
import { getRoleName } from '@/composables/useAuth'
import { LANDING_ROUTES } from '@/modules/landing/router'
import { paymentService } from '@/modules/payment/services/api.service'

// Routes that skip all guards
const PUBLIC_ROUTES = ['Login', 'Register', 'Policy', 'not-found', 'ForgotPassword', 'LandingHome', 'LandingPolicy']

const router = createRouter({
    history: createWebHistory('/'),
    routes: [
        // ── Landing page routes (no auth) ──────────────────────
        ...LANDING_ROUTES,
        ...AUTH.AUTH_ROUTES,
        // ── App dashboard ──────────────────────────────────────
        {
            path: '/home',
            name: 'home',
            beforeEnter: isAuthenticated,
            component: HomeView,
        },
        // ── App module pages (staff, fuel, fuel-stock, etc.) ────
        {
            path: '/home',
            beforeEnter: isAuthenticated,
            component: Default_header,
            children: [...MODULE_APP_ROUTES],
        },
        ...ONBOARDINGVIEW.ONBOARDINGVIEW_ROUTES,
        {
            path: '/profile',
            name: 'Profile',
            beforeEnter: isAuthenticated,
            component: () => import('@/modules/app/views/form.vue'),
        },
        {
            path: '/:pathMatch(.*)*',
            name: 'not-found',
            component: () => import('@/components/app/404.vue'),
        },
        {
            path: '/comingsoon',
            name: 'ComingSoon',
            beforeEnter: isAuthenticated,
            component: () => import('@/components/app/ComingSoon.vue'),
        },
        {
            path: '/policy',
            name: 'Policy',
            component: () => import('@/components/home/Policy.vue'),
        },
        {
            path: '/fuelsalesgraph',
            name: 'menu.salesGraph',
            beforeEnter: isAuthenticated,
            component: Default_header,
            children: [
                {
                    path: '',
                    name: 'menu.salesGraph',
                    component: () => import('@/components/home/SideNavs/FuelSalesGraph.vue'),
                },
            ],
        },
        {
            path: '/fuelstockgraph',
            name: 'menu.stockGraph',
            beforeEnter: isAuthenticated,
            component: Default_header,
            meta: {
                roles: ['Admin'],
            },
            children: [
                {
                    path: '',
                    name: 'menu.stockGraph',
                    component: () => import('@/components/home/SideNavs/FuelStocksGraph.vue'),
                },
            ],
        },
        {
            path: '/overview',
            name: 'menu.overview',
            beforeEnter: isAuthenticated,
            component: Default_header,
            children: [
                {
                    path: '',
                    name: 'menu.overview',
                    component: () => import('@/components/home/SideNavs/OverView.vue'),
                },
            ],
        },
        {
            name: 'payment',
            path: '/payment',
            beforeEnter: isAuthenticated,
            meta: {
                title: 'payment',
                roles: ['Admin'],
            },
            component: () => import('@/modules/payment/views/form.vue'),
        },
        // ── No isAuthenticated — avoids infinite redirect loop ──
        {
            name: 'suspended',
            path: '/suspended',
            component: () => import('@/components/home/SuspendedAccount.vue'),
        },
        {
            path: '/unauthorized',
            name: 'Unauthorized',
            component: () => import('@/components/home/Unauthorized.vue'),
            meta: { title: 'Unauthorized' },
        },
        {
            path: '/account-deleted',
            name: 'AccountDeleted',
            component: () => import('@/components/home/AccountDeleted.vue'),
            meta: { title: 'Account Deactivated' },
        },
    ],
})

// Set after the first guarded navigation of each full page load.
let refreshedThisLoad = false

router.beforeEach(async (to, from, next) => {
    const appStore = useAppStore()

    // Skip all checks for public routes
    if (PUBLIC_ROUTES.includes(to.name as string)) {
        appStore.loading = false
        return next()
    }

    // ── Fetch user if not in cache ─────────────────────────
    let appData = getFromCache('app_data')

    // ── Once per page load, refresh the cached user + station from the API,
    //    so changes made elsewhere (e.g. station settings changed on the
    //    mobile app by the same owner) show after a simple page refresh.
    if (appData?.value && !refreshedThisLoad) {
        refreshedThisLoad = true
        try {
            const res = await appService.init()
            if (res.data?.success && res.data?.data) {
                setCache('app_data', res.data.data)
                useThemeStore().initializeTheme()
                appData = getFromCache('app_data')
            }
        } catch {
            /* offline / server down → keep using the cached copy */
        }
    }

    if (!appData?.value) {
        try {
            const res = await appService.init()
            const result = res.data
            setCache('app_data', result.data)
            const themeStore = useThemeStore()
            themeStore.initializeTheme()
            appData = getFromCache('app_data')
        } catch {
            return next({ name: 'Login' })
        }
    }

    // ── Still no data → go to login ────────────────────────
    if (!appData?.value) {
        return next({ name: 'Login' })
    }

    const user = appData.value
    const isSuspended = user?.isSuspended === true
    const isUserRole = user?.role?.role_name === 'User'

    // Soft Delected Acc
    const isDeleted = user?.isDeleted
    if (isDeleted && to.path !== '/account-deleted') {
        return next('/account-deleted')
    }
    // ── Suspended staff ────────────────────────────────────
    if (isSuspended && isUserRole) {
        // Already on /suspended — allow, stop redirect loop
        if (to.name === 'suspended') {
            appStore.loading = false
            return next()
        }
        // Any other route → force to /suspended
        return next({ name: 'suspended' })
    }

    // ── Non-suspended user manually visits /suspended ──────
    if (to.name === 'suspended') {
        return next({ name: 'home' })
    }

    const allowedRoles = to.meta.roles as string[] | undefined
    const role = getRoleName()

    if (allowedRoles && allowedRoles.length > 0) {
        const isAllowed = allowedRoles.includes(role) || role === 'Super_Admin'
        if (!isAllowed) {
            return next('/unauthorized') // or next('/') or next(false)
        }
    }

    // ── Plan-gated routes (Pro / Pro Max features) ─────────
    // Super_Admin always bypasses — they operate the system, not a paying station.
    const requiredPlan = to.meta.requiredPlan as 'pro' | 'pro_max' | undefined
    if (requiredPlan && role !== 'Super_Admin') {
        try {
            const res = await paymentService.getSubscriptionStatus()
            const status = res.data?.data
            const hasAccess = requiredPlan === 'pro_max' ? status?.canViewOilEstimation : status?.hasProAccess
            if (!hasAccess) {
                return next('/unauthorized')
            }
        } catch {
            return next('/unauthorized')
        }
    }

    appStore.loading = true
    next()
})

router.afterEach(() => {
    const appStore = useAppStore()
    setTimeout(() => {
        appStore.loading = false
    }, 200)
})

export default router
