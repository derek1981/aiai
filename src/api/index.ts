/**
 * API 统一导出
 * 所有API接口的统一入口
 */

// 导出类型定义
export * from './types';

// 导出客户端工具
export { apiClient, mockDelay, createSuccessResponse, createErrorResponse, paginate } from './client';

// 导出路径管理API
export * from './pathway';

// 导出患者管理API
export * from './patient';

// 导出HIV管理API
export * from './hiv';

// 导出研究管理API
export * from './study';

// 导出问卷管理API
export * from './questionnaire';

// 导出知识库管理API
export * from './knowledge';

// 导出指标管理API
export * from './indicator';

// 导出任务类型管理API
export * from './task-type';

// 导出医生移动端API
export * from './doctor';