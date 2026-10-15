# アーキテクチャ設計

## 1. 概要
- FE / BE 完全分離（APIベース）
- RESTful API設計
- レイヤー構造必須

## 2. フロントエンド
- React + Vite + TypeScript + Tailwind + Toast(react-hot-toast)
- pages / components / hooks / services / types / schemas
- Router必須（React Router）

## 3. バックエンド
- APIRouter構成
- Service層分離
- Repositoryパターン
- PydanticでDTO管理
- 非同期（async/await）必須

## 4. データベース
- ORM: SQLAlchemy
- Migration: Alembic
- Index
- Unique制約
- 外部キー制約

## 5. 認証 / セキュリティ
- JWT認証
- パスワードハッシュ化（bcrypt）
- CORS設定
- XSS / CSRF対策

## 6. エラーハンドリング
- FE/BE両方で検証
- フィールド単位でエラー管理
- APIエラーはUIに表示

## 7. パフォーマンス
- 不要な再レンダリング禁止
- API最小化
- lazy loading使用
``