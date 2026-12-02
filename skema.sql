
CREATE DATABASE IF NOT EXISTS asesmen_siswa;
USE asesmen_siswa;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('siswa', 'petugas') NOT NULL,
    kelas VARCHAR(20)
);
CREATE TABLE pengajuan (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNIQUE NOT NULL,
    alamat VARCHAR(255) NOT NULL,
    status_tinggal ENUM('bersama_orang_tua','wali_keluarga','kos','lainnya','tidak_ingin_menjawab') NOT NULL,
    kondisi_hunian ENUM('layak','cukup','perlu_perbaikan','tidak_ingin_menjawab') NOT NULL,
    kondisi_keluarga ENUM('tinggal_dengan_orang_tua','salah_satu_orang_tua','wali_keluarga','lainnya','tidak_ingin_menjawab') NOT NULL,
    kendala TEXT,
    foto VARCHAR(255),

    status ENUM('belum_ditinjau','perlu_komunikasi','dirujuk_bk','dalam_pendampingan','selesai') DEFAULT 'belum_ditinjau',
    pesan_siswa TEXT,
    catatan_internal TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE audit_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    aksi ENUM(
        'login',
        'lihat',
        'ubah',
        'ekspor'
    ) NOT NULL,
    pengajuan_id INT NULL,
    waktu TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (pengajuan_id) REFERENCES pengajuan(id)
);
