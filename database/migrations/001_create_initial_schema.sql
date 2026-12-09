-- =====================================================
-- Migration: 001_create_initial_schema
-- Project: Pengaduan Fasilitas Fakultas
-- Description: Initial database schema
-- Engine: InnoDB
-- Charset: utf8mb4
-- =====================================================

CREATE TABLE `users` (
    `id_user` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `nama` VARCHAR(100) COLLATE utf8mb4_unicode_ci NOT NULL,
    `email` VARCHAR(150) COLLATE utf8mb4_unicode_ci NOT NULL,
    `password` VARCHAR(255) COLLATE utf8mb4_unicode_ci NOT NULL,
    `foto` VARCHAR(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
    `role` ENUM('user','admin') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'user',
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id_user`),
    UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `fasilitas` (
    `id_fasilitas` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `nama_fasilitas` VARCHAR(150) COLLATE utf8mb4_unicode_ci NOT NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id_fasilitas`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `pengaduan` (
    `id_pengaduan` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `id_user` INT UNSIGNED NOT NULL,
    `id_fasilitas` INT UNSIGNED NOT NULL,
    `judul` VARCHAR(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
    `lokasi` VARCHAR(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
    `deskripsi` TEXT COLLATE utf8mb4_unicode_ci NOT NULL,
    `foto` VARCHAR(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
    `status` ENUM('diajukan','dalam perbaikan','selesai','ditolak') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'diajukan',
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id_pengaduan`),
    KEY `fk_pengaduan_user` (`id_user`),
    KEY `fk_pengaduan_fasilitas` (`id_fasilitas`),
    CONSTRAINT `fk_pengaduan_fasilitas`
        FOREIGN KEY (`id_fasilitas`) REFERENCES `fasilitas` (`id_fasilitas`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `fk_pengaduan_user`
        FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `komentar` (
    `id_komentar` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `id_pengaduan` INT UNSIGNED NOT NULL,
    `id_user` INT UNSIGNED NOT NULL,
    `isi_komentar` TEXT COLLATE utf8mb4_unicode_ci NOT NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id_komentar`),
    KEY `fk_komentar_pengaduan` (`id_pengaduan`),
    KEY `fk_komentar_user` (`id_user`),
    CONSTRAINT `fk_komentar_pengaduan`
        FOREIGN KEY (`id_pengaduan`) REFERENCES `pengaduan` (`id_pengaduan`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_komentar_user`
        FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `penanganan` (
    `id_penanganan` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `id_pengaduan` INT UNSIGNED NOT NULL,
    `id_admin` INT UNSIGNED DEFAULT NULL,
    `status` ENUM('dalam perbaikan','selesai','ditolak') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
    `foto` VARCHAR(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
    `keterangan` TEXT COLLATE utf8mb4_unicode_ci,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (`id_penanganan`),
    KEY `fk_penanganan_pengaduan` (`id_pengaduan`),
    KEY `idx_penanganan_id_admin` (`id_admin`),

    CONSTRAINT `fk_penanganan_admin`
        FOREIGN KEY (`id_admin`)
        REFERENCES `users` (`id_user`)
        ON DELETE SET NULL
        ON UPDATE CASCADE,

    CONSTRAINT `fk_penanganan_pengaduan`
        FOREIGN KEY (`id_pengaduan`)
        REFERENCES `pengaduan` (`id_pengaduan`)
        ON DELETE CASCADE
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `vote` (
    `id_vote` INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `id_pengaduan` INT UNSIGNED NOT NULL,
    `id_user` INT UNSIGNED NOT NULL,
    `tipe_vote` ENUM('upvote','downvote') COLLATE utf8mb4_unicode_ci NOT NULL,
    `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id_vote`),
    UNIQUE KEY `uq_vote_user_pengaduan` (`id_pengaduan`,`id_user`),
    KEY `fk_vote_user` (`id_user`),
    CONSTRAINT `fk_vote_pengaduan`
        FOREIGN KEY (`id_pengaduan`) REFERENCES `pengaduan` (`id_pengaduan`)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `fk_vote_user`
        FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- End of migration
-- =====================================================
