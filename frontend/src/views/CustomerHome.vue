<template>
  <div class="customer-container">
    <header class="header">
      <h2>Merhaba, {{ userData.first_name }} {{ userData.last_name }} 👋</h2>
      <p>Kahve sadakat profiline hoş geldin.</p>
    </header>

    <div class="stats-card">
      <div class="stat-item">
        <span class="stat-value">{{ userData.kernel_count }} / 9</span>
        <span class="stat-label">Mevcut Çekirdek</span>
      </div>
      <div class="stat-item">
        <span class="stat-value highlight">{{
          userData.free_coffee_count
        }}</span>
        <span class="stat-label">Bedava Kahve</span>
      </div>
    </div>

    <div class="progress-container">
      <div class="beans-grid">
        <div
          v-for="n in 9"
          :key="n"
          class="bean"
          :class="{ filled: n <= userData.kernel_count }"
        >
          ☕
        </div>
      </div>
      <p v-if="userData.kernel_count < 9" class="progress-text">
        Bedava kahvene sadece {{ 9 - userData.kernel_count }} çekirdek kaldı!
      </p>
      <p v-else class="progress-text highlight">
        Tebrikler! Yeni bir bedava kahve kazandın!
      </p>
    </div>

    <div class="action-buttons">
      <button @click="goToScanner" class="btn-primary">
        📷 QR Kod Okut ve Çekirdek Kazan
      </button>

      <button
        v-if="userData.free_coffee_count > 0"
        @click="consumeCoffee"
        class="btn-success"
      >
        🎁 1 Adet Bedava Kahvemi Kullan
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";

const router = useRouter();

// Ekranda gösterilecek reaktif (değişken) veriler
const userData = ref({
  first_name: "Yükleniyor...",
  last_name: "",
  kernel_count: 0,
  free_coffee_count: 0,
});

// Test için kullanıcı ID'mizi 1 olarak sabitliyoruz
const currentUserId = 1;

// Backend'den müşteri verilerini çeken fonksiyon
const fetchUserData = async () => {
  try {
    const response = await axios.get(
      `https://cafe-sadakat.vercel.app/api/users/${currentUserId}`,
    );
    userData.value = response.data;
  } catch (error) {
    console.error("Kullanıcı verisi çekilemedi:", error);
  }
};

// Kamera (QR Okuyucu) sayfasına yönlendirme fonksiyonu
const goToScanner = () => {
  router.push("/musteri/tara");
};

// Bedava kahveyi harcama fonksiyonu
const consumeCoffee = async () => {
  const isConfirmed = confirm(
    "Bir adet bedava kahve hakkınızı şu an kullanmak istiyor musunuz?",
  );
  if (!isConfirmed) return;

  try {
    const response = await axios.post(
      "https://cafe-sadakat.vercel.app/api/users/consume-coffee",
      {
        user_id: currentUserId,
      },
    );
    alert(response.data.mesaj);
    fetchUserData(); // Veritabanı güncellendiği için ekranı da güncelliyoruz
  } catch (error) {
    console.error(error);
    alert("Bir hata oluştu.");
  }
};

// Sayfa ilk açıldığında verileri otomatik çek
onMounted(() => {
  fetchUserData();
});
</script>

<style scoped>
.customer-container {
  max-width: 450px;
  margin: 40px auto;
  padding: 20px;
  text-align: center;
  background: #fdfbf7;
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
}
.header h2 {
  color: #2c3e50;
  margin-bottom: 5px;
}
.header p {
  color: #7f8c8d;
  margin-top: 0;
  margin-bottom: 25px;
}

.stats-card {
  display: flex;
  justify-content: space-around;
  background: #fff;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.03);
  margin-bottom: 25px;
}
.stat-item {
  display: flex;
  flex-direction: column;
}
.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #2c3e50;
}
.highlight {
  color: #e67e22;
}
.stat-label {
  font-size: 14px;
  color: #95a5a6;
  margin-top: 5px;
}

.beans-grid {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 15px;
}
.bean {
  font-size: 28px;
  filter: grayscale(100%);
  opacity: 0.2;
  transition: 0.3s;
}
.bean.filled {
  filter: none;
  opacity: 1;
}

.progress-text {
  color: #34495e;
  font-size: 15px;
  margin-bottom: 30px;
  font-weight: 500;
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 15px;
}
button {
  padding: 16px;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s ease;
}
.btn-primary {
  background: #2c3e50;
  color: white;
}
.btn-primary:hover {
  background: #1a252f;
  transform: translateY(-2px);
}
.btn-success {
  background: #e67e22;
  color: white;
}
.btn-success:hover {
  background: #d35400;
  transform: translateY(-2px);
}
</style>
