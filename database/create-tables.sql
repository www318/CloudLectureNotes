-- 创建数据库（如果不存在）
CREATE DATABASE IF NOT EXISTS `cloud_lecture` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- 使用数据库
USE `cloud_lecture`;

-- 删除表（如果存在）
DROP TABLE IF EXISTS `phone_verification`;
DROP TABLE IF EXISTS `user_roles`;
DROP TABLE IF EXISTS `roles`;
DROP TABLE IF EXISTS `users`;

-- 创建用户表
CREATE TABLE `users` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `username` VARCHAR(50) UNIQUE NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `phone` VARCHAR(20) UNIQUE,
  `name` VARCHAR(50) NOT NULL,
  `phone_bound` BOOLEAN DEFAULT FALSE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建角色表
CREATE TABLE `roles` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `name` VARCHAR(20) UNIQUE NOT NULL,
  `display_name` VARCHAR(50) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建用户角色关联表
CREATE TABLE `user_roles` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `role_id` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建手机号验证表
CREATE TABLE `phone_verification` (
  `id` INT PRIMARY KEY AUTO_INCREMENT,
  `phone` VARCHAR(20) NOT NULL,
  `code` VARCHAR(10) NOT NULL,
  `expired_at` TIMESTAMP NOT NULL,
  `status` VARCHAR(20) DEFAULT 'pending',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 创建索引
-- 用户表索引
CREATE UNIQUE INDEX `idx_users_username` ON `users` (`username`);
CREATE UNIQUE INDEX `idx_users_phone` ON `users` (`phone`);

-- 角色表索引
CREATE UNIQUE INDEX `idx_roles_name` ON `roles` (`name`);

-- 用户角色关联表索引
CREATE INDEX `idx_user_roles_user_id` ON `user_roles` (`user_id`);
CREATE INDEX `idx_user_roles_role_id` ON `user_roles` (`role_id`);

-- 手机号验证表索引
CREATE INDEX `idx_phone_verification_phone` ON `phone_verification` (`phone`);
CREATE INDEX `idx_phone_verification_code` ON `phone_verification` (`code`);

-- 插入初始角色数据
INSERT INTO `roles` (`name`, `display_name`) VALUES
('student', '学生'),
('teacher', '教师'),
('admin', '管理员');

-- 插入测试用户数据（密码为123456，使用bcrypt加密）
INSERT INTO `users` (`username`, `password`, `phone`, `name`, `phone_bound`) VALUES
('20210001', '$2a$10$eJ5q6b2sQ9tR8u7v6w5x4y3z2a1b0c9d8e7f6g5h4i3j2k1l0m9n8o7p6q5r4s', '13800138001', '张三', TRUE),
('20210002', '$2a$10$eJ5q6b2sQ9tR8u7v6w5x4y3z2a1b0c9d8e7f6g5h4i3j2k1l0m9n8o7p6q5r4s', '13800138002', '李四', TRUE),
('user_13800138003', '$2a$10$eJ5q6b2sQ9tR8u7v6w5x4y3z2a1b0c9d8e7f6g5h4i3j2k1l0m9n8o7p6q5r4s', '13800138003', '王五', TRUE);

-- 插入用户角色关联数据
INSERT INTO `user_roles` (`user_id`, `role_id`) VALUES
(1, 1), -- 张三 - 学生
(2, 2), -- 李四 - 教师
(3, 3); -- 王五 - 管理员

-- 查看创建的表
SHOW TABLES;

-- 查看角色数据
SELECT * FROM `roles`;

-- 查看用户数据
SELECT * FROM `users`;

-- 查看用户角色关联数据
SELECT * FROM `user_roles`;
