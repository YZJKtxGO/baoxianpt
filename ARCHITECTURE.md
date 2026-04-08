# 互联网保险平台架构设计

## 系统模块

### 1. 用户管理模块
- 登录注册：支持手机号、微信、支付宝等多种注册登录方式
- 个人信息：管理用户基本信息、实名认证状态、订单列表、理赔记录等
- 用户权限管理：普通用户、管理员、核保员、理赔员

### 2. 保险商品管理模块
- 分类保险商品：按险种、保障期限、适用人群等多维度分类
- 查看保险详情：展示产品条款、保障范围、免责说明、费率表等

### 3. 订单管理模块
- 投保下单：保费试算、智能核保、支付订单
- 订单详情：展示订单基本信息、投保人信息、保障计划等
- 申请退保：客户自助发起退保申请
- 退保审核：后台核保员审核退保申请

### 4. 理赔管理模块
- 申请理赔：客户在线填写出险信息，上传理赔材料
- 理赔审核：基于理赔规则与材料核验，实现理赔案件自动审核或转人工复核

### 5. 风控管理模块
- 三方数据导入：导入第三方数据（司法/医疗等）
- 核保风控：确定投保规则与黑名单
- 理赔风控：确定理赔规则与黑名单
- 可视化分析：基于历史数据生成风险热力图、客户风险评分等

## 数据库设计

### 用户表（users）
| 字段名 | 类型 | 描述 |
| --- | --- | --- |
| id | ObjectId | 用户ID |
| username | String | 用户名 |
| password | String | 密码（加密） |
| phone | String | 手机号 |
| email | String | 邮箱 |
| role | String | 角色（普通用户、管理员、核保员、理赔员） |
| real_name | String | 真实姓名 |
| id_card | String | 身份证号 |
| status | String | 状态（正常、禁用） |
| created_at | Date | 创建时间 |
| updated_at | Date | 更新时间 |

### 保险商品表（insurance_products）
| 字段名 | 类型 | 描述 |
| --- | --- | --- |
| id | ObjectId | 商品ID |
| name | String | 商品名称 |
| category | String | 分类 |
| price | Number | 价格 |
| period | String | 保障期限 |
| people | String | 适用人群 |
| description | String | 商品描述 |
| terms | String | 产品条款 |
| coverage | String | 保障范围 |
| exclusions | String | 免责说明 |
| rate_table | String | 费率表 |
| status | String | 状态（上架、下架） |
| created_at | Date | 创建时间 |
| updated_at | Date | 更新时间 |

### 订单表（orders）
| 字段名 | 类型 | 描述 |
| --- | --- | --- |
| id | ObjectId | 订单ID |
| user_id | ObjectId | 用户ID |
| product_id | ObjectId | 商品ID |
| order_no | String | 订单号 |
| premium | Number | 保费 |
| status | String | 状态（待支付、已支付、已生效、已退保、已理赔） |
| insured_info | Object | 投保人信息 |
| payment_method | String | 支付方式 |
| payment_time | Date | 支付时间 |
| effective_date | Date | 生效日期 |
| created_at | Date | 创建时间 |
| updated_at | Date | 更新时间 |

### 理赔表（claims）
| 字段名 | 类型 | 描述 |
| --- | --- | --- |
| id | ObjectId | 理赔ID |
| user_id | ObjectId | 用户ID |
| order_id | ObjectId | 订单ID |
| claim_no | String | 理赔单号 |
| claim_amount | Number | 理赔金额 |
| status | String | 状态（待审核、审核中、已通过、已拒绝） |
| accident_info | Object | 出险信息 |
| materials | Array | 理赔材料 |
| created_at | Date | 创建时间 |
| updated_at | Date | 更新时间 |

### 风控规则表（risk_rules）
| 字段名 | 类型 | 描述 |
| --- | --- | --- |
| id | ObjectId | 规则ID |
| type | String | 规则类型（核保、理赔） |
| name | String | 规则名称 |
| description | String | 规则描述 |
| condition | Object | 规则条件 |
| action | String | 执行动作 |
| created_at | Date | 创建时间 |
| updated_at | Date | 更新时间 |

## API接口设计

### 用户管理接口
- POST /api/auth/register - 用户注册
- POST /api/auth/login - 用户登录
- GET /api/users/profile - 获取个人信息
- PUT /api/users/profile - 更新个人信息
- GET /api/users - 获取用户列表（管理员）
- PUT /api/users/status - 更新用户状态（管理员）

### 保险商品接口
- GET /api/products - 获取商品列表
- GET /api/products/:id - 获取商品详情
- POST /api/products - 创建商品（管理员）
- PUT /api/products/:id - 更新商品（管理员）
- DELETE /api/products/:id - 删除商品（管理员）

### 订单管理接口
- GET /api/orders - 获取订单列表
- GET /api/orders/:id - 获取订单详情
- POST /api/orders - 创建订单
- PUT /api/orders/:id/pay - 支付订单
- POST /api/orders/:id/refund - 申请退保
- PUT /api/orders/:id/refund - 审核退保（核保员）

### 理赔管理接口
- GET /api/claims - 获取理赔列表
- GET /api/claims/:id - 获取理赔详情
- POST /api/claims - 创建理赔申请
- PUT /api/claims/:id - 审核理赔（理赔员）

### 风控管理接口
- GET /api/risk/rules - 获取风控规则
- POST /api/risk/rules - 创建风控规则（管理员）
- PUT /api/risk/rules/:id - 更新风控规则（管理员）
- POST /api/risk/import - 导入第三方数据（管理员）
- GET /api/risk/analysis - 获取风险分析报告（管理员）

## 前端页面设计

### 普通用户页面
- 首页：保险商品展示
- 商品详情页：保险产品详细信息
- 个人中心：个人信息、订单列表、理赔记录
- 投保流程页：保费试算、智能核保、支付
- 理赔申请页：填写出险信息、上传材料

### 管理员页面
- 仪表盘：系统概览
- 用户管理：用户列表、审核注册
- 商品管理：商品列表、上下架
- 订单管理：订单列表、状态管理
- 理赔管理：理赔列表、审核
- 风控管理：规则管理、数据导入、风险分析

### 核保员页面
- 订单审核：待核保订单、退保审核
- 风控规则：查看核保规则

### 理赔员页面
- 理赔审核：待审核理赔、已处理理赔
- 风控规则：查看理赔规则

## 技术栈

### 后端
- Node.js + Express
- MongoDB + Mongoose
- JWT 认证
- CORS 跨域

### 前端
- Vue 3 + Vite
- Element Plus
- Vue Router
- Axios

## 部署方案

### 开发环境
- 前端：npm run dev
- 后端：npm run dev

### 生产环境
- 前端：npm run build 后部署到静态文件服务器
- 后端：部署到 Node.js 服务器
- 数据库：MySQL 数据库服务
