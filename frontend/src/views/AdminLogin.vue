<template>
  <div class="login-container">
    <div class="login-card">
      <header class="header">
        <h2>Kasiyer Girişi ☕</h2>
        <p>Yönetim paneline erişmek için giriş yapın.</p>
      </header>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="input-group">
          <label for="username">Kullanıcı Adı</label>
          <input
            type="text"
            id="username"
            v-model="username"
            placeholder="Örn: kasiyer_veli"
            required
          />
        </div>

        <div class="input-group">
          <label for="password">Şifre</label>
          <input
            type="password"
            id="password"
            v-model="password"
            placeholder="Şifrenizi girin"
            required
          />
        </div>

        <div v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>

        <button type="submit" class="btn-primary" :disabled="isLoading">
          {{ isLoading ? "Giriş Yapılıyor..." : "Giriş Yap" }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";

const router = useRouter();

// Form verilerini tutacağımız değişkenler
const username = ref("");
const password = ref("");
const errorMessage = ref("");
const isLoading = ref(false);

// Giriş butonuna basıldığında çalışacak fonksiyon
const handleLogin = async () => {
  isLoading.value = true;
  errorMessage.value = "";

  try {
    const response = await axios.post(
      "https://cafe-sadakat.vercel.app/api/admins/login",
      {
        username: username.value,
        password: password.value,
      },
    );

    // 1. Backend'den gelen yaka kartını (token) tarayıcının yerel hafızasına kaydet
    localStorage.setItem("admin_token", response.data.token);

    // 2. Başarılı girişten sonra QR kod üretme paneline (Dashboard) yönlendir
    router.push("/admin/dashboard");
  } catch (error) {
    // Backend'den hatalı şifre veya kullanıcı bulunamadı mesajı gelirse ekrana yazdır
    if (error.response && error.response.data) {
      errorMessage.value = error.response.data.hata;
    } else {
      errorMessage.value = "Sunucuya bağlanılamadı.";
    }
  } finally {
    isLoading.value = false; // İşlem bitince butonun kilidini aç
  }
};
</script>

<style scoped>
/* Kasiyer ekranını, müşteri ekranından ayırmak için tam ekran koyu mavi arka plan */
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #2c3e50;
}

.login-card {
  background: white;
  padding: 40px;
  border-radius: 12px;
  box-shadow: 0 15px 30px rgba(0, 0, 0, 0.3);
  width: 100%;
  max-width: 400px;
  text-align: center;
}

.header h2 {
  color: #2c3e50;
  margin-bottom: 5px;
}
.header p {
  color: #7f8c8d;
  margin-bottom: 30px;
  font-size: 14px;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.input-group {
  display: flex;
  flex-direction: column;
  text-align: left;
}

.input-group label {
  font-weight: bold;
  margin-bottom: 8px;
  color: #34495e;
  font-size: 14px;
}

.input-group input {
  padding: 12px;
  border: 1px solid #bdc3c7;
  border-radius: 8px;
  font-size: 15px;
  transition: border-color 0.2s;
}

.input-group input:focus {
  border-color: #3498db;
  outline: none;
}

.error-message {
  color: #c0392b;
  background: #fadbd8;
  padding: 12px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: bold;
}

.btn-primary {
  padding: 15px;
  background: #27ae60;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: background 0.2s;
  margin-top: 10px;
}

.btn-primary:hover:not(:disabled) {
  background: #219150;
}

.btn-primary:disabled {
  background: #95a5a6;
  cursor: not-allowed;
}
</style>
