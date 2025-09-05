import { createRouter, createWebHistory } from 'vue-router'
import { apiService } from '../services/api'
import PropertiesList from '../views/PropertiesList.vue'
import PropertyDetail from '../views/PropertyDetail.vue'
import Login from '../views/Login.vue'

const router = createRouter({
    history: createWebHistory('/'),
    routes: [
        {
            path: '/',
            redirect: '/properties'
        },
        {
            path: '/login',
            name: 'Login',
            component: Login
        },
        {
            path: '/properties',
            name: 'Properties',
            component: PropertiesList,
            meta: { requiresAuth: true }
        },
        {
            path: '/property/:id',
            name: 'PropertyDetail',
            component: PropertyDetail,
            meta: { requiresAuth: true }
        }
    ]
})

router.beforeEach((to, from, next) => {
    const requiresAuth = to.matched.some(record => record.meta.requiresAuth)
    const isAuthenticated = apiService.isAuthenticated()

    if (requiresAuth && !isAuthenticated) {
        next('/login')
    } else if (to.path === '/login' && isAuthenticated) {
        next('/properties')
    } else {
        next()
    }
})

export default router
