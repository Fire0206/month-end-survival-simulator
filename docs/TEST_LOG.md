# 测试清单

## 后端 API 测试
- [ ] `POST /api/seed-demo` - 加载示例数据
- [ ] `GET /api/transactions?month=YYYY-MM` - 按月查询流水
- [ ] `POST /api/transactions` - 新增各类型流水
- [ ] `PUT /api/transactions/:id` - 编辑流水
- [ ] `DELETE /api/transactions/:id` - 删除流水
- [ ] `GET /api/categories` - 获取类别列表
- [ ] `POST /api/categories` - 新增自定义类别
- [ ] `DELETE /api/categories/:id` - 删除自定义类别（默认不可删）
- [ ] `GET /api/budget?month=YYYY-MM` - 获取预算
- [ ] `POST /api/budget` - 保存预算
- [ ] `GET /api/fixed-expenses` - 获取固定费用
- [ ] `POST /api/fixed-expenses` - 新增固定费用
- [ ] `DELETE /api/fixed-expenses/:id` - 删除固定费用
- [ ] `GET /api/dashboard` - 仪表盘指标
- [ ] `GET /api/alerts` - 风险提醒
- [ ] `GET /api/monthly-summary` - 月度统计
- [ ] `GET /api/emergency-fund` - 应急池余额

## 前端功能测试
- [ ] 首页仪表盘 8 指标显示正确
- [ ] 风险等级颜色正确（安全/预警/危险）
- [ ] 健康分 SVG 渲染正确
- [ ] 收支记录 CRUD 完整
- [ ] 月份筛选生效
- [ ] 表单校验（金额、日期、类别）
- [ ] 预算保存与加载
- [ ] 固定费用 CRUD
- [ ] 类别管理（新增/删除）
- [ ] 5 张图表渲染
- [ ] 风险提醒列表
- [ ] 结余转存功能
- [ ] 加载示例数据功能
- [ ] 空状态展示

## 边界情况
- [ ] 无数据时各页面的空状态
- [ ] 预算为 0 时计算不会除以零
- [ ] 月初（无历史支出）时日均计算
- [ ] 跨月份数据隔离
- [ ] 应急池余额不为负数
