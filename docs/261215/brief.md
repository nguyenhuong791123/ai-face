<!-- materials:8069fc90eb8fd5bf -->
## 顧客名
- 株式会社 J Institute（J PREP）

## プロジェクト名
- J PREP CRM × AI Platform

## システム名
- J PREP CRM × AI Platform（将来的にはCRM × CTI × AI統合 Customer Management Platform）

## 背景・課題
- 3ブランド（Sunnyside／Kids・A+／J PREP）・複数校舎にまたがる顧客情報が分断
- 電話・LINE・Web・アプリのチャネル間で対応履歴が共有されず二重対応が発生
- 生徒単位管理のため兄弟通学など世帯全体の把握が困難
- 退塾予兆の見落とし・属人化による情報消失リスク

## 目的・期待効果
- 世帯（Household）を軸に幼児〜中高生まで16年間の顧客ライフサイクルを一元管理
- 体験→入塾成約率向上（69%→75%）
- 退塾率25%低減
- 年間売上+3,700万円を目標

## 利用者・ロール
- 校舎スタッフ・講師（数百名規模、ID追加課金なし・無制限）
- 校舎管理者（校舎長・受付：自校舎データのみアクセス可）
- 経営層（全校舎KPI・ダッシュボード閲覧）
- 保護者（LINE連携経由で予約・連絡）

## 主要機能
- **Household 360**：世帯・保護者・生徒・案件・コンタクトを1画面集約（Customer 360 View）
- **カンバン式パイプライン管理**：New Lead→Contacted→Trial Booked→Enrolled
- **体験・入塾手続管理**：予約・評価・自動オンボーディング
- **体験後自動フォローワークフロー**：Day0/2/5でタスク自動発行・LINE配信
- **出席・振替管理**：欠席回数・有効期限トラッキング・保護者リマインド
- **保護者面談ワークフロー**：年2回・記録のカルテ集約
- **退塾予兆検知（Churn Prediction）**：LightGBM二値分類＋SHAP根拠をLLMで日本語解説
- **次善アクション提案（NBA）**：提案カード表示・ワンクリックでタスク化
- **RAGナレッジ検索**：規約・FAQ文書からのリアルタイム回答候補サジェスト
- **経営ダッシュボード**：KPIリアルタイム可視化・校舎間ベンチマーク
- **未対応アラート**：24時間未接触で赤ハイライト・退塾危険アラート通知
- **失注理由アンケート**：構造化データ化

## 画面
- Customer 360 View（左：世帯情報、中央：Timelineコミュニケーション、右：タスク・アラート）
- カンバン式リード管理画面
- 体験・入塾手続管理画面
- 経営ダッシュボード（左：世帯・案件サマリー／中央：KPIトレンド／右：アラート＆タスク）
- Churn予測スコア画面（MANAGER以上のみ閲覧可）
- NBA提案カード画面

## データ・外部連携
- **データモデル**：Household / Parent / Student / Deal / Contact / Trial / Assessment / Enrollment / Score
- **LINE公式アカウント連携**：チャット履歴・体験予約・前日リマインド・欠席連絡・CRM統合
- **Webフォーム連携**：問合せ自動Lead登録・重複チェック・校舎アサイン・タスク自動作成
- **CTI連携**：疎結合API（将来対応）
- **LLM**：GPT-4o／Qwen 2.5等をLLM Gatewayで自動配分・フェイルオーバー
- **DB**：PostgreSQL pgvector（HNSWインデックス）＋BM25全文検索＋Rerankモデル
- **監査証跡**：PII閲覧・解除履歴5年間保管・改ざん不可

## 非機能要件
- PII送信前マスキング（正規表現でプレースホルダ化）
- ZDR契約（OpenAI/Anthropic）・データはAWS環境内保管
- TLS 1.3通信暗号化・AWS KMS（CMK）でRDB暗号化
- RBAC：校舎長・受付は自校舎生徒のみアクセス可
- 監査ログ5年保管・改ざん不可
- RAG Gate基準：正解文書適合率≧95%・ハルシネーション率≦5%
- 名寄せ・重複統合精度：100%
- Churn予測AUC：≧0.80
- ID追加課金なし・100%ソースコード譲渡・ベンダーロックインなし

## 技術・インフラ
- **バックエンド**：NestJS
- **フロントエンド**：React / TypeScript
- **AI**：LightGBM（Churn予測）・pgvector RAG基盤・LLM Gateway
- **テスト**：Playwright E2Eテスト自動化
- **インフラ**：AWS環境
- **開発アプローチ**：Approach 1（VNEXTパッケージ活用、最短2〜3ヶ月）またはApproach 2（完全新規自作開発）

## スケジュール・体制
- **開発期間**：3ヶ月・工数9人月
- **体制**：日本側（PM・SA・UI/UXデザイナー）＋ベトナム側（Fullstack・AIエンジニア・QA）オフショア
- **進行管理**：日次同期（JST 11:00）・週次デモ（金曜16:00）
- **Phase 1（Month 1）**：要件確定・データモデル設計
- **Phase 2（Month 2）**：パイプライン実装・Churn Prediction基盤
- **Phase 3（Month 3）**：RAG・NBA・UAT・本番稼働
- **将来拡張**：Phase 2（AI自動化）→Phase 3（Voice AI）
- **開発費**：405万円（税抜）・Option A 約160万円／Option B 約290万円
- **月額運用コスト**：約20〜30万円/月
- **投資回収期間**：約1〜2ヶ月（試算）
- **次ステップ**：Discovery Workshop（無償）→As-Is/To-Beギャップ分析→Month 1より開発着手

## 制約・前提
- KPIはDiscovery Workshop実施後に正式確定
- PoCなしで要件確定後すぐ本開発着手
- J PREP側準備物：校舎別Excel・生徒カルテの匿名化サンプル・規約・料金表PDF・関係者インタビュー
- CTI × AI連携は別提案（将来拡張）
- Churn予測スコアはMANAGER以上のロールのみ閲覧可

## 不明点
- 各校舎数・ブランド別の具体的な生徒数・スタッフ数
- 既存システムの詳細（現在利用中のツール・DB構成）
- Option A／Option B の具体的な機能スコープの差分詳細
- Approach 1（VNEXTパッケージ）と Approach 2（新規構築）の最終選択方針
- 保護者向けLINE以外のアクセス手段の有無
- Discovery Workshop の実施予定日
