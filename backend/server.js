const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./db'); // YENİ: Veritabanı bağlantımızı projeye dahil ettik
const userRotasi = require('./routes/users');
const adminRotasi = require('./routes/admins');
const qrRotasi = require('./routes/qrs');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use('/api/users', userRotasi);
app.use('/api/admins', adminRotasi);
app.use('/api/qrs', qrRotasi);

// Mevcut Test Rotası
app.get('/', (req, res) => {
    res.send('Kahve Sadakat Sistemi Backend Motoru Çalışıyor!');
});

// YENİ: Veritabanı Bağlantı Testi Rotası
app.get('/api/db-test', async (req, res) => {
    try {
        // Veritabanından anlık saati çeken basit bir SQL sorgusu
        const result = await pool.query('SELECT NOW()'); 
        res.json({ 
            mesaj: "Veritabanı bağlantısı harika çalışıyor!", 
            sunucu_saati: result.rows[0].now 
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ hata: "Veritabanına ulaşılamadı." });
    }
});

/*

app.listen(PORT, () => {
    console.log(`Sunucu ${PORT} portunda başarıyla başlatıldı.`);
});

*/

module.exports = app;x
