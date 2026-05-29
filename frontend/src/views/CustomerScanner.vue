<template>
  <div class="scanner-container">
    <header class="header">
      <h2>📷 QR Okuyucu</h2>
      <p>Kamerayı kasiyerin gösterdiği QR koda hizalayın.</p>
    </header>

    <!-- Kamera Ekranı -->
    <div class="camera-box">
      <!-- 
        @detect: Kamera bir QR gördüğünde tetiklenir
        @error: Kamera izni yoksa vb. durumlarda hata fırlatır
      -->
      <qrcode-stream @detect="onDetect" @error="onError"></qrcode-stream>
    </div>

    <!-- Bilgi ve Hata Mesajları -->
    <div v-if="statusMessage" class="status-message" :class="statusType">
      {{ statusMessage }}
    </div>

    <!-- İptal Butonu -->
    <button @click="goBack" class="btn-cancel">İptal Et ve Geri Dön</button>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import { QrcodeStream } from "vue-qrcode-reader"; // Kamera kütüphanesini çağırıyoruz

const router = useRouter();

// Ekranda kullanıcıya göstereceğimiz mesaj durumları
const statusMessage = ref("");
const statusType = ref(""); // 'success', 'error', veya 'loading' olabilir

// Test için kullanıcı ID'mizi 1 olarak sabitliyoruz
const currentUserId = 1;

// Kamera bir QR kod yakaladığında bu fonksiyon çalışır
const onDetect = async (detectedCodes) => {
  // Bazen kütüphane boş dizi döndürebilir, kontrol ediyoruz
  if (detectedCodes && detectedCodes.length > 0) {
    const qrToken = detectedCodes[0].rawValue; // QR içindeki şifreyi aldık
    await processQrCode(qrToken);
  }
};

// Yakalanan QR şifresini Backend'e (veritabanına) yolladığımız asıl fonksiyon
const processQrCode = async (token) => {
  statusMessage.value = "QR Kod işleniyor, lütfen bekleyin... ⏳";
  statusType.value = "loading";

  try {
    // Backend'deki büyük transaction rotamıza istek atıyoruz
    const response = await axios.post(
      "https://cafe-sadakat.vercel.app/api/qrs/scan",
      {
        token: token,
        user_id: currentUserId,
      },
    );

    // İşlem başarılı! Kullanıcıya mesajı göster.
    statusMessage.value = `🎉 ${response.data.mesaj}`;
    statusType.value = "success";

    // Başarılı olduktan 2 saniye sonra otomatik olarak anasayfaya yönlendir
    setTimeout(() => {
      router.push("/musteri");
    }, 2000);
  } catch (error) {
    // Backend'den bir hata geldiyse (Süresi geçmiş, kullanılmış vb.) ekrana yazdır
    if (error.response && error.response.data) {
      statusMessage.value = `❌ ${error.response.data.hata}`;
    } else {
      statusMessage.value = "❌ Sunucuya ulaşılamıyor.";
    }
    statusType.value = "error";

    // Hata mesajını 3 saniye sonra ekrandan sil ki tekrar okutmayı deneyebilsin
    setTimeout(() => {
      statusMessage.value = "";
    }, 3000);
  }
};

// Kamera izinleri gibi hataları yakalama
const onError = (error) => {
  if (error.name === "NotAllowedError") {
    statusMessage.value =
      "❌ Tarayıcıdan kamera kullanımına izin vermeniz gerekiyor.";
  } else if (error.name === "NotFoundError") {
    statusMessage.value = "❌ Cihazda bir kamera bulunamadı.";
  } else {
    statusMessage.value = `❌ Kamera açılamadı: ${error.message}`;
  }
  statusType.value = "error";
};

const goBack = () => {
  router.push("/musteri");
};
</script>

<style scoped>
.scanner-container {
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

.camera-box {
  width: 100%;
  height: 300px;
  background: #000;
  border-radius: 12px;
  overflow: hidden;
  margin-bottom: 20px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
}

.status-message {
  padding: 15px;
  border-radius: 8px;
  margin-bottom: 20px;
  font-weight: bold;
}
.status-message.loading {
  background: #f39c12;
  color: white;
}
.status-message.success {
  background: #27ae60;
  color: white;
}
.status-message.error {
  background: #c0392b;
  color: white;
}

.btn-cancel {
  width: 100%;
  padding: 16px;
  background: #95a5a6;
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.2s ease;
}
.btn-cancel:hover {
  background: #7f8c8d;
}
</style>
