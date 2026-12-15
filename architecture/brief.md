<!-- materials:8069fc90eb8fd5bf -->
## 顧客名
- 株式会社 J Institute（J PREP）

## プロジェクト名
- J PREP CRM × AI Platform

## システム名
- J PREP CRM × AI Platform（将来的にCRM × CTI × AI統合のCustomer Management Platformへ発展予定）

## 背景・課題
- 3ブランド（Sunnyside／Kids・A+／J PREP）・複数校舎でデータが分断
- 電話・LINE・Webフォームなどチャネル間で情報が連携されず二重対応が発生
- 属人的なカルテ管理により退職・異動時に顧客関係情報がリセットされる
- 退塾予兆の見落とし、名寄せ不全、ブランド移行期の早期離脱が課題

## 目的・期待効果
- 世帯（Household）を軸に16年間の顧客ライフサイクルを一元管理
- 入塾成約率向上（69%→75%目標）
- 退塾率25%低減・LTV最大化
- 年間増収ポテンシャル約3,700万円（入塾率向上+1,500万円・退塾防止+2,200万円）
- SaaSライセンスコスト回避・ベンダーロックイン防止
- 想定投資回収期間：約1〜2ヶ月（試算）

## 利用者・ロール
- 校舎スタッフ（講師・受付・校舎長など、ID無制限）
- 経営層（ダッシュボード閲覧）
- 保護者（主保護者／副保護者、LINE連携）
- 生徒

## 主要機能
- **Household 360画面**：世帯・保護者・案件・コンタクトを1画面集約（左：世帯情報、中央：タイムライン、右：タスク／アラート）
- **パイプライン管理**：Lead→Trial→Enrollmentのカンバン方式ステータス管理
- **Follow-up Workflow**：体験後自動フォロータスク発行（Day0/2/5）、LINEお礼配信・リマインド自動配信
- **Churn Prediction**：LightGBM二値分類によるHIGH/MED/LOWスコア、SHAP根拠の日本語解説（校舎長以上のみ閲覧）
- **Next Best Action（NBA）**：提案カード表示、ワンクリックでタスク化
- **RAGナレッジ検索**：規約・FAQ文書からリアルタイム回答候補サジェスト（2秒以内）
- **経営ダッシュボード**：KPI一元監視・校舎間ベンチマーク・ファネル可視化
- 出席・振替管理、定期面談ワークフロー（年2回）
- Web問い合わせ→Lead自動登録・重複チェック・校舎自動アサイン
- 未対応アラート（24時間未接触で赤ハイライト）

## 画面
- Household 360画面
- Lead管理カンバン画面
- 体験管理・入塾管理画面
- 経営ダッシュボード画面
- Churn Prediction・NBA画面
- RAGナレッジ検索画面

## データ・外部連携
- **データモデル**：Household → Parent（1:N）→ Deal／Contact（N:N）→ Student → Trial → Assessment → Enrollment → Retention
- **LINE公式連携**：チャット履歴・予約・自動配信
- **Webフォーム連携**：問い合わせ→Lead自動登録
- **CTI連携**：将来的対応・疎結合API設計前提（別提案書）
- **監査証跡**：PII閲覧履歴・5年間保管（改ざん不可）

## 非機能要件
- TLS 1.3通信暗号化、AWS KMS（CMK）によるRDB暗号化
- RBAC：校舎長・受付は自校舎データのみアクセス
- LLM送信前PIIマスキング、ZDR契約適用
- 名寄せ・重複統合精度：100%
- Follow-upタスク自動発行率：100%
- Churn予測AUC：≧0.80
- RAG検索適合率：≧95%、ハルシネーション率：≦5%
- RTO/RPO目標値：顧客方針に合わせて調整

## 技術・インフラ
- **バックエンド**：NestJS
- **フロントエンド**：React／TypeScript
- **AI**：LightGBM、pgvector（HNSWインデックス）、LLM Gateway（GPT-4o／Qwen 2.5等、自動フェイルオーバー）、BM25＋Rerank
- **インフラ**：AWS（顧客専用環境）
- 100%ソースコード譲渡

## スケジュール・体制
- **開発費**：405万円（税抜）／月額運用コスト：約20〜30万円/月
- **開発期間**：3ヶ月、工数：9人月
- **体制**：日本側PM・SA・UXデザイナー ＋ ベトナム拠点Fullstack／AI／QAエンジニア
- **同期**：日次JST 11:00・週次デモ金曜16:00
- Month 1：要件確定・データモデル設計（Gate-1）
- Month 2：パイプライン・Churn基盤実装（Gate-2）
- Month 3：RAG・NBA・UAT・本番稼働（Gate-3）
- **フェーズ構成**：Phase 1（CRM）→ Phase 2（AI自動化）→ Phase 3（Voice AI）

## 制約・前提
- PoCなしで要件確定後すぐ本開発着手
- Discovery Workshop（無償）にて実データ確認後、正式提案・見積り確定
- Approach A（VNEXTパッケージ活用）：最短2〜3ヶ月で本番稼働
- LINE・Web Omnichannel連携はOption B以上で提供
- 開発元：VNEXT JAPAN 株式会社

## 不明点
- 校舎数・生徒数・保護者数などの具体的なシステム規模（同時接続数等）
- 各ブランドの既存システム・移行データの詳細
- RTO／RPO具体目標値
- Phase 2・Phase 3の詳細スコープおよびスケジュール
- Option A・Bの具体的な機能範囲の詳細
