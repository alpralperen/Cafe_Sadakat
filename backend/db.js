const { Pool } = require('pg');
require('dotenv').config();

// .env dosyasındaki bilgileri kullanarak veritabanı bağlantı havuzu oluşturuyoruz
const pool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_DATABASE
});

// Bağlantıyı test edelim (Terminalde hata olup olmadığını görmek için)
pool.connect()
    .then(() => console.log('PostgreSQL Veritabanına başarıyla bağlanıldı.'))
    .catch(err => console.error('Veritabanı bağlantı hatası:', err.message));

module.exports = pool;