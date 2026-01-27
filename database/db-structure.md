# 数据库表结构设计

## 1. 用户表 (`users`)

| 字段名 | 数据类型 | 约束 | 描述 | 示例 |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INT` | `PRIMARY KEY AUTO_INCREMENT` | 用户ID | `1` |
| `username` | `VARCHAR(50)` | `UNIQUE NOT NULL` | 用户名（学号或自动生成） | `"20210001"` 或 `"user_13800138000"` |
| `password` | `VARCHAR(255)` | `NOT NULL` | 密码（加密存储） | `"$2a$10$..."` |
| `phone` | `VARCHAR(20)` | `UNIQUE` | 手机号 | `"13800138000"` |
| `name` | `VARCHAR(50)` | `NOT NULL` | 姓名 | `"张三"` |
| `phone_bound` | `BOOLEAN` | `DEFAULT FALSE` | 手机号是否绑定 | `TRUE` |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | 创建时间 | `"2024-01-01 00:00:00"` |
| `updated_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | 更新时间 | `"2024-01-01 00:00:00"` |

## 2. 角色表 (`roles`)

| 字段名 | 数据类型 | 约束 | 描述 | 示例 |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INT` | `PRIMARY KEY AUTO_INCREMENT` | 角色ID | `1` |
| `name` | `VARCHAR(20)` | `UNIQUE NOT NULL` | 角色名称 | `"student"` |
| `display_name` | `VARCHAR(50)` | `NOT NULL` | 角色显示名称 | `"学生"` |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | 创建时间 | `"2024-01-01 00:00:00"` |
| `updated_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP` | 更新时间 | `"2024-01-01 00:00:00"` |

## 3. 用户角色关联表 (`user_roles`)

| 字段名 | 数据类型 | 约束 | 描述 | 示例 |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INT` | `PRIMARY KEY AUTO_INCREMENT` | 关联ID | `1` |
| `user_id` | `INT` | `NOT NULL REFERENCES users(id)` | 用户ID | `1` |
| `role_id` | `INT` | `NOT NULL REFERENCES roles(id)` | 角色ID | `1` |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | 创建时间 | `"2024-01-01 00:00:00"` |

## 4. 手机号验证表 (`phone_verification`)

| 字段名 | 数据类型 | 约束 | 描述 | 示例 |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `INT` | `PRIMARY KEY AUTO_INCREMENT` | 验证ID | `1` |
| `phone` | `VARCHAR(20)` | `NOT NULL` | 手机号 | `"13800138000"` |
| `code` | `VARCHAR(10)` | `NOT NULL` | 验证码 | `"123456"` |
| `expired_at` | `TIMESTAMP` | `NOT NULL` | 过期时间 | `"2024-01-01 00:10:00"` |
| `status` | `VARCHAR(20)` | `DEFAULT "pending"` | 状态（pending, used, expired） | `"pending"` |
| `created_at` | `TIMESTAMP` | `DEFAULT CURRENT_TIMESTAMP` | 创建时间 | `"2024-01-01 00:00:00"` |

## 5. 索引设计

### 5.1 用户表索引

- `username` 字段：唯一索引，加速登录查询
- `phone` 字段：唯一索引，加速手机号登录和验证

### 5.2 角色表索引

- `name` 字段：唯一索引，加速角色查询

### 5.3 用户角色关联表索引

- `user_id` 字段：普通索引，加速用户角色查询
- `role_id` 字段：普通索引，加速角色用户查询

### 5.4 手机号验证表索引

- `phone` 字段：普通索引，加速验证码查询
- `code` 字段：普通索引，加速验证码验证
