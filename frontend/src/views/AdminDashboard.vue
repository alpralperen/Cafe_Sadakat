<template>
  <div class="dashboard-container">
    <div class="dashboard-card">
      <!-- Üst Menü / Çıkış Alanı -->
      <header class="header">
        <h2>Kasiyer Paneli ☕</h2>
        <button @click="logout" class="btn-logout">🚪 Çıkış Yap</button>
      </header>

      <!-- ADIM 1: QR KOD OLUŞTURMA EKRANI (QR Token Yoksa Görünür) -->
      <div class="content" v-if="!qrToken">
        <p class="instruction">
          Müşteriye eklenecek kahve (çekirdek) miktarını seçin:
        </p>

        <!-- Miktar Ayarlama (Artı / Eksi Butonları) -->
        <div class="counter-group">
          <button
            @click="coffeeAmount > 1 ? coffeeAmount-- : null"
            class="btn-counter"
          >
            -
          </button>
          <div class="amount-display">{{ coffeeAmount }}</div>
          <button @click="coffeeAmount++" class="btn-counter">+</button>
        </div>

        <button @click="generateQR" class="btn-primary" :disabled="isLoading">
          {{ isLoading ? "Oluşturuluyor..." : "🔲 QR Kod Oluştur" }}
        </button>

        <div v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>
      </div>

      <!-- ADIM 2: QR KOD GÖSTERİM EKRANI (QR Token Varsa Görünür) -->
      <div class="qr-display" v-else>
        <div class="success-badge">✅ Kod Başarıyla Oluşturuldu</div>
        <p class="amount-text">
          Aktarılacak Miktar: <strong>{{ coffeeAmount }} Kahve</strong>
        </p>

        <!-- Karekodun Ekrana Çizildiği Kısım -->
        <div class="qr-box">
          <qrcode-vue :value="qrToken" :size="250" level="H" />
        </div>

        <p class="warning-text">
          ⏳ Bu kod <strong>10 dakika</strong> boyunca geçerlidir ve müşteri
          tarattıktan sonra imha olur.
        </p>

        <button @click="resetPanel" class="btn-secondary">
          🔄 Yeni Müşteri İçin Sıfırla
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import QrcodeVue from "qrcode.vue"; // Karekod oluşturucu kütüphane

const router = useRouter();

// Değişkenler
const coffeeAmount = ref(1); // Varsayılan kahve miktarı 1
const qrToken = ref(""); // Backend'den gelecek eşsiz şifre
const isLoading = ref(false);
const errorMessage = ref("");

// QR Kod Üretme Fonksiyonu
const generateQR = async () => {
  isLoading.value = true;
  errorMessage.value = "";

  try {
    const response = await axios.post(
      "https://cafe-sadakat.vercel.app/api/admins/generate-qr",
      {
        coffee_amount: coffeeAmount.value,
      },
    );

    // Backend'den gelen token'ı değişkene atıyoruz, bu sayede ekranda karekod beliriyor
    qrToken.value = response.data.qr_bilgisi.token;
  } catch (error) {
    if (error.response && error.response.data) {
      errorMessage.value = error.response.data.hata;
    } else {
      errorMessage.value = "Sunucuya bağlanılamadı.";
    }
  } finally {
    isLoading.value = false;
  }
};

// Ekranı sıfırlama (Yeni müşteri geldiğinde)
const resetPanel = () => {
  qrToken.value = "";
  coffeeAmount.value = 1;
};

// Sistemden Çıkış Yapma
const logout = () => {
  localStorage.removeItem("admin_token");
  router.push("/admin");
};
</script>

<style scoped>
/* Genel Tasarım */
.dashboard-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #2c3e50;
  padding: 20px;
}

.dashboard-card {
  background: white;
  padding: 30px;
  border-radius: 16px;
  box-shadow: 0 15px 30px rgba(0, 0, 0, 0.3);
  width: 100%;
  max-width: 450px;
  text-align: center;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 2px solid #ecf0f1;
  padding-bottom: 15px;
  margin-bottom: 25px;
}
.header h2 {
  color: #2c3e50;
  margin: 0;
  font-size: 22px;
}

.btn-logout {
  background: #e74c3c;
  color: white;
  border: none;
  padding: 8px 12px;
  border-radius: 6px;
  font-weight: bold;
  cursor: pointer;
  transition: background 0.2s;
}
.btn-logout:hover {
  background: #c0392b;
}

/* Adım 1: Sayaç ve Oluşturma Ekranı */
.instruction {
  color: #7f8c8d;
  margin-bottom: 20px;
}

.counter-group {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin-bottom: 30px;
}
.btn-counter {
  width: 50px;
  height: 50px;
  font-size: 24px;
  font-weight: bold;
  background: #ecf0f1;
  border: none;
  border-radius: 12px;
  color: #2c3e50;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-counter:hover {
  background: #bdc3c7;
}
.amount-display {
  font-size: 36px;
  font-weight: bold;
  color: #2c3e50;
  width: 50px;
}

.btn-primary {
  width: 100%;
  padding: 16px;
  background: #3498db;
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 18px;
  font-weight: bold;
  cursor: pointer;
  transition: background 0.2s;
}
.btn-primary:hover:not(:disabled) {
  background: #2980b9;
}

/* Adım 2: QR Gösterim Ekranı */
.success-badge {
  display: inline-block;
  background: #d5f5e3;
  color: #27ae60;
  padding: 8px 16px;
  border-radius: 20px;
  font-weight: bold;
  margin-bottom: 15px;
}
.amount-text {
  font-size: 18px;
  color: #34495e;
  margin-bottom: 20px;
}

.qr-box {
  display: flex;
  justify-content: center;
  align-items: center;
  background: white;
  padding: 20px;
  border: 2px dashed #bdc3c7;
  border-radius: 16px;
  margin-bottom: 20px;
}

.warning-text {
  color: #e67e22;
  font-size: 14px;
  margin-bottom: 25px;
  line-height: 1.5;
}

.btn-secondary {
  width: 100%;
  padding: 16px;
  background: #95a5a6;
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: background 0.2s;
}
.btn-secondary:hover {
  background: #7f8c8d;
}
</style>
