const { sequelize, testConnection } = require('./config/db');
const User = require('./models/t_user');

(async () => {
  try {
    await testConnection();
    console.log('Connection has been established successfully.');
    
    const users = await User.findAll();
    console.log('Users:', users.map(u => u.toJSON()));
    
    // 检查是否存在admin用户，如果不存在则创建
    const adminUser = await User.findOne({ where: { user_name: 'admin' } });
    if (!adminUser) {
      console.log('Creating admin user...');
      await User.create({
        user_name: 'admin',
        password: '123456',
        user_type: 2
      });
      console.log('Admin user created successfully.');
    }
    
    await sequelize.close();
  } catch (error) {
    console.error('Unable to connect to the database:', error);
    await sequelize.close();
  }
})();