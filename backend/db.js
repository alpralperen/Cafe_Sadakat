const { Pool } = require('pg');
require('dotenv').config();

// .env dosyasındaki bilgileri kullanarak veritabanı bağlantı havuzu oluşturuyoruz
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  ssl: {
    rejectUnauthorized: false
  }
});

// Bağlantıyı test edelim (Terminalde hata olup olmadığını görmek için)
pool.connect()
    .then(() => console.log('PostgreSQL Veritabanına başarıyla bağlanıldı.'))
    .catch(err => console.error('Veritabanı bağlantı hatası:', err.message));

module.exports = pool;