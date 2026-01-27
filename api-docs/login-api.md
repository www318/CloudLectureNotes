# 登录接口文档

## 1. 登录流程

1. 用户输入学号/手机号和密码，选择角色
2. 前端验证输入格式是否正确
3. 前端发送登录请求到后端
4. 后端验证用户凭证，生成 token
5. 后端返回 token 和用户信息
6. 前端保存 token 到 localStorage 和 Pinia 状态管理
7. 前端跳转到仪表盘或首页

## 2. 登录接口

### 2.1 请求信息

- **URL**: `/api/auth/login`
- **方法**: `POST`
- **Content-Type**: `application/json`

### 2.2 请求参数

| 参数名 | 类型 | 必填 | 描述 | 示例 |
| :--- | :--- | :--- | :--- | :--- |
| `username` | `string` | 是 | 学号或手机号 | `"13800138000"` 或 `"20210001"` |
| `password` | `string` | 是 | 密码 | `"123456"` |
| `role` | `string` | 是 | 角色类型 | `"student"`、`"teacher"`、`"admin"` |

### 2.3 响应信息

#### 2.3.1 成功响应

- **状态码**: `200 OK`
- **响应体**:

```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "token": "mock-token-123456",
    "userInfo": {
      "id": 1,
      "username": "user_13800138000",
      "phone": "13800138000",
      "role": "student",
      "name": "学生 - 13800138000",
      "phoneBound": true
    }
  }
}
```

#### 2.3.2 失败响应

- **状态码**: `401 Unauthorized`
- **响应体**:

```json
{
  "code": 401,
  "message": "用户名或密码错误",
  "data": null
}
```

## 3. 退出登录接口

### 3.1 请求信息

- **URL**: `/api/auth/logout`
- **方法**: `POST`
- **Headers**:
  - `Authorization`: `Bearer <token>`

### 3.2 响应信息

#### 3.2.1 成功响应

- **状态码**: `200 OK`
- **响应体**:

```json
{
  "code": 200,
  "message": "退出登录成功",
  "data": null
}
```

## 4. 获取用户信息接口

### 4.1 请求信息

- **URL**: `/api/auth/userinfo`
- **方法**: `GET`
- **Headers**:
  - `Authorization`: `Bearer <token>`

### 4.2 响应信息

#### 4.2.1 成功响应

- **状态码**: `200 OK`
- **响应体**:

```json
{
  "code": 200,
  "message": "获取用户信息成功",
  "data": {
    "id": 1,
    "username": "user_13800138000",
    "phone": "13800138000",
    "role": "student",
    "name": "学生 - 13800138000",
    "phoneBound": true
  }
}
```

## 5. 绑定手机号接口

### 5.1 请求信息

- **URL**: `/api/auth/bind-phone`
- **方法**: `POST`
- **Headers**:
  - `Authorization`: `Bearer <token>`
- **Content-Type**: `application/json`

### 5.2 请求参数

| 参数名 | 类型 | 必填 | 描述 | 示例 |
| :--- | :--- | :--- | :--- | :--- |
| `phone` | `string` | 是 | 手机号 | `"13800138000"` |
| `code` | `string` | 是 | 验证码 | `"123456"` |

### 5.3 响应信息

#### 5.3.1 成功响应

- **状态码**: `200 OK`
- **响应体**:

```json
{
  "code": 200,
  "message": "绑定手机号成功",
  "data": {
    "phone": "13800138000",
    "phoneBound": true
  }
}
```

## 6. 错误码说明

| 错误码 | 描述 |
| :--- | :--- |
| 200 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未授权，用户名或密码错误 |
| 403 | 禁止访问，权限不足 |
| 500 | 服务器内部错误 |
