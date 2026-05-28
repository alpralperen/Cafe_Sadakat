import { createRouter, createWebHistory } from 'vue-router'

// Sayfalarımızı içeri aktarıyoruz
import AdminLogin from '../views/AdminLogin.vue'
import AdminDashboard from '../views/AdminDashboard.vue'
import CustomerHome from '../views/CustomerHome.vue'
import CustomerScanner from '../views/CustomerScanner.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // --- KASİYER (ADMİN) ROTALARI ---
    {
      path: '/admin',
      name: 'adminLogin',
      component: AdminLogin
    },
    {
      path: '/admin/dashboard',
      name: 'adminDashboard',
      component: AdminDashboard
    },
    // --- MÜŞTERİ ROTALARI ---
    {
      path: '/musteri',
      name: 'customerHome',
      component: CustomerHome
    },
    {
      path: '/musteri/tara',
      name: 'customerScanner',
      component: CustomerScanner
    },
    // Yanlış link girilirse müşteriyi ana sayfaya yönlendir
    {
      path: '/:pathMatch(.*)*',
      redirect: '/musteri'
    }
  ]
})

export default router