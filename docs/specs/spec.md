FILE: spec.md

```markdown
# 仕様書

## 1. 项目概述
本仕様書は、VNEXTがJ PREP様のCRM×AIプラットフォームを構築するための詳細設計を定義します。退塾予兆検知、NBA提案、RAGナレッジ基盤を提供し、Full CRM×AI（Option C）405万円を推奨します。Outcome Packageの追加により、成果伴走体制を強化します。

## 2. 功能需求
### 2.1 ユーザー管理
- ユーザー一覧取得
- ユーザー登録

### 2.2 生徒管理
- 生徒一覧取得
- 生徒登録

### 2.3 コース管理
- コース一覧取得
- コース登録

### 2.4 受講管理
- 受講一覧取得
- 受講登録

### 2.5 退塾予兆検知
- 生徒の退塾予兆を検知し、早期対応を支援

### 2.6 NBA提案
- 生徒の学習状況に基づくNBA（Next Best Action）提案

### 2.7 RAGナレッジ基盤
- ナレッジベースの構築と利用

## 3. 非功能需求
### 3.1 性能需求
- API最小化
- 不要な再レンダリング禁止
- lazy loading使用

### 3.2 安全性
- JWT認証
- パスワードハッシュ化（bcrypt）
- CORS設定
- XSS / CSRF対策

### 3.3 可用性
- 約1〜2ヶ月で投資回収が見込まれる

### 3.4 灵活性
- 未来の拡張性を考慮

## 4. 架构设计
### 4.1 架构概述
- FE / BE完全分離（APIベース）
- RESTful API設計
- レイヤー構造必須

### 4.2 前端
- React + Vite + TypeScript + Tailwind + Toast(react-hot-toast)
- pages / components / hooks / services / types / schemas
- Router必須（React Router）

### 4.3 后端
- APIRouter構成
- Service層分離
- Repositoryパターン
- PydanticでDTO管理
- 非同期（async/await）必須

### 4.4 数据库
- ORM: SQLAlchemy
- Migration: Alembic
- Index
- Unique制約
- 外部キー制約

### 4.5 责务分隔
- APIエラーはUIに表示

### 4.6 模块设计
- 各模块职责明确，易于维护

### 4.7 将来扩展设计
- 模块化设计，便于未来功能扩展

### 4.8 AI/LLM设计
- RAG（Retrieval-Augmented Generation）ナレッジ基盤の構築
- AI Agentの適応性

## 5. API规格
### 5.1 API概述
- RESTful API設計
- APIRouter構成

### 5.2 API端点
- `/users`
  - GET: ユーザー一覧取得
  - POST: ユーザー登録
- `/students`
  - GET: 生徒一覧取得
  - POST: 生徒登録
- `/courses`
  - GET: コース一覧取得
  - POST: コース登録
- `/enrollments`
  - GET: 受講一覧取得
  - POST: 受講登録

## 6. 数据库规格
### 6.1 数据库概述
- ORM: SQLAlchemy
- Migration: Alembic

### 6.2 表设计
- `users`
  - `id` (Primary Key)
  - `username`
  - `password_hash`
- `students`
  - `id` (Primary Key)
  - `user_id` (Foreign Key)
  - `name`
  - `grade`
- `courses`
  - `id` (Primary Key)
  - `name`
  - `description`
- `enrollments`
  - `id` (Primary Key)
  - `student_id` (Foreign Key)
  - `course_id` (Foreign Key)
  - `enrollment_date`

## 7. 状态管理
- 使用React Context APIやRedux Toolkitなど

## 8. 安全性
- JWT認証
- パスワードハッシュ化（bcrypt）
- CORS設定
- XSS / CSRF対策

## 9. AI/LLM设计
- RAG（Retrieval-Augmented Generation）ナレッジ基盤の構築
- AI Agentの適応性
- 隐藏需求的提取
- AI Agent的性能优化

## 10. DevOps
- CI/CD pipeline的构建
- Docker容器化
- 代码版本管理（Git）

## 11. 目录结构
- app/
  - fe/
    - src/
    - public/
    - tests/
    - Dockerfile
    - .env.example
    - vite.config.ts
    - tsconfig.json
    - postcss.config.js
    - tailwind.config.js
    - package.json
  - be/
    - api/
    - services/
    - repositories/
    - tests/
    - Dockerfile
    - .env.example
    - requirements.txt
  - db/
    - migrations/
    - models/
    - seeds/
  - tests/
    - e2e/
    - integration/
    - load/
  - docker-compose.yml
  - README.md

## 12. 代码规则
- 文件名小写，单词间用下划线分隔
- 文件夹结构如下：
  - `src/`
    - `api/`
    - `components/`
    - `hooks/`
    - `pages/`
    - `services/`
    - `types/`
    - `schemas/`
- 使用Prettier统一代码格式
- 使用ESLint检查代码质量
- 注释用于解释代码复杂性
- 单体测试和端到端测试实现
- 使用Git进行版本管理
- 提交信息简明扼要

## 13. 测试策略
- 单体测试和端到端测试实现
- 测试代码放在`__tests__`文件夹内
- CI/CD管道自动执行测试

## 14. 风险
- 数据隐私和安全风险
- 技术选型风险
- 项目延期风险

## 15. 未来扩展
- 未来功能扩展的考虑
- 系统升级和维护计划
```
```