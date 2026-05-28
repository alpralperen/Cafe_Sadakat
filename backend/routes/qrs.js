const express = require('express');
const router = express.Router();
const pool = require('../db');

// @route   POST /api/qrs/scan
// @desc    Müşteri QR kodu taradığında çekirdekleri hesabına ekler
router.post('/scan', async (req, res) => {
    const { token, user_id } = req.body;

    if (!token || !user_id) {
        return res.status(400).json({ hata: "QR Token ve Kullanıcı ID gereklidir." });
    }

    // İşlem (Transaction) başlatıyoruz. Bir hata olursa her şey geri alınacak (Rollback).
    const client = await pool.connect();

    try {
        await client.query('BEGIN'); // Transaction Başlangıcı

        // 1. QR Kodu bul ve güvenlik kontrollerini yap
        const qrResult = await client.query('SELECT * FROM dynamic_qrs WHERE token = $1', [token]);
        
        if (qrResult.rows.length === 0) throw new Error("Geçersiz veya bulunamayan QR Kod.");
        
        const qrData = qrResult.rows[0];
        
        if (qrData.is_used) throw new Error("Bu QR kod daha önce kullanılmış.");
        if (new Date(qrData.expires_at) < new Date()) throw new Error("Bu QR kodun süresi dolmuş (10 dakikayı geçmiş).");

        // 2. QR kodu "Kullanıldı" olarak işaretle (Böylece kimse tekrar taratamaz)
        await client.query('UPDATE dynamic_qrs SET is_used = TRUE WHERE id = $1', [qrData.id]);

        // 3. Kullanıcıyı bul ve mevcut puanlarını al
        const userResult = await client.query('SELECT * FROM users WHERE id = $1', [user_id]);
        if (userResult.rows.length === 0) throw new Error("Kullanıcı sistemde bulunamadı.");

        let currentKernels = userResult.rows[0].kernel_count + qrData.coffee_amount;
        let currentFreeCoffees = userResult.rows[0].free_coffee_count;

        // 4. Matematiksel Mantık: 9 ve üzeri çekirdek varsa bedava kahveye dönüştür
        if (currentKernels >= 9) {
            const earnedCoffees = Math.floor(currentKernels / 9); // Kaç tane bedava kahve hak etti?
            currentFreeCoffees += earnedCoffees;
            currentKernels = currentKernels % 9; // Kalan çekirdekleri (mod 9) cepte tut
        }

        // 5. Yeni hesaplanan değerleri kullanıcının hesabına yaz
        await client.query(
            'UPDATE users SET kernel_count = $1, free_coffee_count = $2 WHERE id = $3',
            [currentKernels, currentFreeCoffees, user_id]
        );

        await client.query('COMMIT'); // Transaction Başarılı! Tüm değişiklikleri veritabanına kalıcı olarak kaydet.

        res.json({ 
            mesaj: "Afiyet olsun! Çekirdekler başarıyla eklendi.", 
            eklenen_cekirdek: qrData.coffee_amount, 
            guncel_cekirdek: currentKernels, 
            bedava_kahve_hakki: currentFreeCoffees 
        });

    } catch (err) {
        await client.query('ROLLBACK'); // Hata oldu! Hiçbir veriyi değiştirme, işlemi iptal et.
        res.status(400).json({ hata: err.message });
    } finally {
        client.release(); // Bağlantıyı havuza geri bırak (Sistemin yorulmaması için kritik)
    }
});

module.exports = router;