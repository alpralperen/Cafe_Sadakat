const express = require('express');
const router = express.Router();
const pool = require('../db'); // Bir üst klasördeki db.js bağlantısını çekiyoruz

// @route   POST /api/users/register
// @desc    Yeni bir müşteri kaydeder
router.post('/register', async (req, res) => {
    try {
        const { first_name, last_name, phone_number, email } = req.body;

        // Basit bir veri kontrolü yapalım
        if (!first_name || !last_name || !phone_number) {
            return res.status(400).json({ hata: "İsim, soyisim ve telefon numarası zorunludur." });
        }

        // Veritabanına ekleme sorgusu (SQL Injection önlemek için $1, $2... kullanıyoruz)
        const queryText = `
            INSERT INTO users (first_name, last_name, phone_number, email) 
            VALUES ($1, $2, $3, $4) 
            RETURNING *;
        `;
        const values = [first_name, last_name, phone_number, email || null];

        const yeniKullanici = await pool.query(queryText, values);

        // Başarılı yanıtı ve oluşturulan kullanıcıyı geri dönüyoruz
        res.status(201).json({
            mesaj: "Müşteri başarıyla kaydedildi.",
            kullanici: yeniKullanici.rows[0]
        });

    } catch (err) {
        console.error(err.message);
        
        // Eğer telefon numarası veya e-posta zaten varsa PostgreSQL benzersizlik hatası (23505) fırlatır
        if (err.code === '23505') {
            return res.status(400).json({ hata: "Bu telefon numarası veya e-posta adresi zaten sisteme kayıtlı." });
        }

        res.status(500).json({ hata: "Sunucu hatası, kayıt yapılamadı." });
    }
});
// ---------------------------------------------------
// 2. MÜŞTERİ PROFİLİ GETİRME (Kalan Çekirdek ve Haklar)
// ---------------------------------------------------
router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        // Sadece müşteriye gösterilecek gerekli verileri çekiyoruz (Şifre vs. olmadığı için güvenli)
        const user = await pool.query(
            'SELECT first_name, last_name, kernel_count, free_coffee_count FROM users WHERE id = $1', 
            [id]
        );

        if (user.rows.length === 0) {
            return res.status(404).json({ hata: "Kullanıcı bulunamadı." });
        }

        res.json(user.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ hata: "Sunucu hatası." });
    }
});

// ---------------------------------------------------
// 3. BEDAVA KAHVE KULLANMA (Hediye Hakkını Harcama)
// ---------------------------------------------------
router.post('/consume-coffee', async (req, res) => {
    try {
        const { user_id } = req.body;

        if (!user_id) {
            return res.status(400).json({ hata: "Kullanıcı ID gereklidir." });
        }

        // Kullanıcının güncel hediye kahve sayısını kontrol et
        const userResult = await pool.query('SELECT free_coffee_count FROM users WHERE id = $1', [user_id]);

        if (userResult.rows.length === 0) {
            return res.status(404).json({ hata: "Kullanıcı bulunamadı." });
        }

        let currentFreeCoffees = userResult.rows[0].free_coffee_count;

        // Hakkı var mı?
        if (currentFreeCoffees < 1) {
            return res.status(400).json({ hata: "Maalesef bedava kahve hakkınız bulunmamaktadır." });
        }

        // 1 hakkı düş ve veritabanını güncelle
        currentFreeCoffees -= 1;

        await pool.query(
            'UPDATE users SET free_coffee_count = $1 WHERE id = $2',
            [currentFreeCoffees, user_id]
        );

        res.json({ 
            mesaj: "Bedava kahve başarıyla alındı! Afiyet olsun.", 
            kalan_bedava_kahve: currentFreeCoffees 
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ hata: "Sunucu hatası." });
    }
});

module.exports = router;