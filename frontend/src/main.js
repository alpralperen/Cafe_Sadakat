import { createApp } from 'vue'
import App from './App.vue'
import router from './router' // YENİ EKLENDİ

const app = createApp(App)

app.use(router) // YENİ EKLENDİ
app.mount('#app')