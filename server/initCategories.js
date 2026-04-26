const { sequelize } = require('./config/db');
const Category = require('./models/t_category');

const initCategories = async () => {
  try {
    // 检查是否已有分类数据
    const existingCategories = await Category.count();
    if (existingCategories > 0) {
      console.log('分类数据已存在，跳过初始化');
      return;
    }

    // 默认分类数据
    const defaultCategories = [
      {
        category_name: '人寿保险',
        description: '终身保障，传承财富',
        icon: 'User',
        color: '#409EFF',
        sort_order: 1,
        status: 1
      },
      {
        category_name: '健康保险',
        description: '重疾医疗双重保障',
        icon: 'FirstAidKit',
        color: '#67C23A',
        sort_order: 2,
        status: 1
      },
      {
        category_name: '意外保险',
        description: '意外伤害全面覆盖',
        icon: 'Coin',
        color: '#E6A23C',
        sort_order: 3,
        status: 1
      },
      {
        category_name: '财产保险',
        description: '保障财产安全',
        icon: 'OfficeBuilding',
        color: '#F56C6C',
        sort_order: 4,
        status: 1
      }
    ];

    // 批量创建分类
    await Category.bulkCreate(defaultCategories);
    console.log('分类数据初始化成功');
  } catch (error) {
    console.error('分类数据初始化失败:', error);
  } finally {
    // 关闭数据库连接
    await sequelize.close();
  }
};

// 执行初始化
initCategories();