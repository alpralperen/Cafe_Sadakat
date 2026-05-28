const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');
require('dotenv').config();

// ---------------------------------------------------
// 1. KASİYER KAYIT (Bunu sadece yöneticiler kullanır)
// ---------------------------------------------------
router.post('/register', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Şifreyi güvenlik için tuzlayıp (salt) hashliyoruz
        const salt = await bcrypt.genSalt(10);
        const bcryptPassword = await bcrypt.hash(password, salt);

        const yeniAdmin = await pool.query(
            "INSERT INTO admins (username, password_hash) VALUES ($1, $2) RETURNING id, username",
            [username, bcryptPassword]
        );

        res.status(201).json({ mesaj: "Kasiyer başarıyla eklendi.", admin: yeniAdmin.rows[0] });
    } catch (err) {
        if (err.code === '23505') return res.status(400).json({ hata: "Bu kullanıcı adı zaten var." });
        res.status(500).json({ hata: "Sunucu hatası" });
    }
});

// ---------------------------------------------------
// 2. KASİYER GİRİŞ (Login)
// ---------------------------------------------------
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        // Kullanıcı var mı kontrol et
        const admin = await pool.query("SELECT * FROM admins WHERE username = $1", [username]);
        if (admin.rows.length === 0) return res.status(401).json({ hata: "Kullanıcı bulunamadı." });

        // Şifre doğru mu kontrol et
        const gecerliSifre = await bcrypt.compare(password, admin.rows[0].password_hash);
        if (!gecerliSifre) return res.status(401).json({ hata: "Hatalı şifre girdiniz." });

        // Giriş başarılı, Token (Yaka Kartı) üret
        const token = jwt.sign({ admin_id: admin.rows[0].id }, process.env.JWT_SECRET, { expiresIn: "8h" });
        
        res.json({ token: token, mesaj: "Giriş başarılı!" });
    } catch (err) {
        res.status(500).json({ hata: "Sunucu hatası" });
    }
});

// ---------------------------------------------------
// 3. QR KOD ÜRETME MOTORU
// ---------------------------------------------------
router.post('/generate-qr', async (req, res) => {
    try {
        const { coffee_amount } = req.body;

        if (!coffee_amount || coffee_amount <= 0) {
            return res.status(400).json({ hata: "Geçerli bir kahve miktarı girin." });
        }

        // Veritabanına QR verisini işle ve UUID (Token) oluştur
        const yeniQr = await pool.query(
            "INSERT INTO dynamic_qrs (coffee_amount) VALUES ($1) RETURNING *",
            [coffee_amount]
        );

        res.status(201).json({
            mesaj: "QR Kod verisi başarıyla oluşturuldu.",
            qr_bilgisi: yeniQr.rows[0]
        });
    } catch (err) {
        res.status(500).json({ hata: "QR kod oluşturulamadı." });
    }
});

module.exports = router;