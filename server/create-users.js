const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');

async function createTestUsers() {
  const connection = await mysql.createConnection({
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: '828924yzjYZJ',
    database: 'insurance'
  });

  try {
    // 加密密码
    const hashedPassword = await bcrypt.hash('123456', 10);

    // 插入管理员用户
    await connection.execute(
      `INSERT INTO t_user (user_phone, user_name, user_password, user_type, real_name_auth_status, id_card, address, email, register_time, update_time)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      ['13800138000', '管理员', hashedPassword, 2, 1, '110101199001011234', '北京市朝阳区', 'admin@example.com']
    );

    console.log('管理员用户创建成功');

    // 插入普通用户
    await connection.execute(
      `INSERT INTO t_user (user_phone, user_name, user_password, user_type, real_name_auth_status, id_card, address, email, register_time, update_time)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      ['13900139000', '测试用户', hashedPassword, 1, 1, '110101199001015678', '上海市浦东新区', 'user@example.com']
    );

    console.log('普通用户创建成功');

    // 插入核保员
    await connection.execute(
      `INSERT INTO t_user (user_phone, user_name, user_password, user_type, real_name_auth_status, id_card, address, email, register_time, update_time)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      ['13700137000', '核保员', hashedPassword, 3, 1, '110101199001016789', '广州市天河区', 'underwriter@example.com']
    );

    console.log('核保员用户创建成功');

    // 插入理赔员
    await connection.execute(
      `INSERT INTO t_user (user_phone, user_name, user_password, user_type, real_name_auth_status, id_card, address, email, register_time, update_time)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      ['13600136000', '理赔员', hashedPassword, 4, 1, '110101199001017890', '深圳市南山区', 'claims@example.com']
    );

    console.log('理赔员用户创建成功');

  } catch (error) {
    console.error('创建用户失败:', error.message);
  } finally {
    await connection.end();
  }
}

createTestUsers();