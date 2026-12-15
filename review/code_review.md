# コードレビュー結果

- 日時: 2026-12-15 13:28
- ブランチ: feature/spec-a64b254a (比較元: origin/develop)
- 対象ファイル: 51

### 総評

本デモアプリは、フロントエンド（React + Vite）とバックエンドの基本的な構成は確認できるものの、指定技術スタックである Python（FastAPI）に対して NestJS（TypeScript）のコードが大量に混在しており、要件との乖離が根本的な問題となっている。バックエンドは FastAPI と NestJS のどちらが実際に動作しているか不明確な状態であり、`router.py` にも実行時に TypeError が発生する致命的なバグが存在するため、現時点ではバックエンド機能はデモとして正常に動作しない。認証・認可の仕組みもほぼ未実装であり、全エンドポイントが認証なしで公開されている状態はセキュリティ上の重大なリスクである。シークレット情報のハードコードや環境変数の不整合といった運用上の問題も複数あり、デモとして安定稼働させるには優先度の高い修正を集中的に対応する必要がある。

### 優先して対応すべき点

- **バックエンドを FastAPI に統一する**：`be/src/`配下の NestJS コード（`app.module.ts`、`main.ts`など）および `nest-cli.json`・`tsconfig.json` を削除し、`be/`ディレクトリを Python のみの構成に整理する。Dockerfile も `FROM python:3.12-slim` ベースに切り替える。
- **`router.py` の実行時 TypeError を修正する**：`user_service` の各関数は `db: AsyncSession` を必須引数とするにもかかわらず呼び出し側で渡していないため、`Depends(get_db)` で DB セッションを注入し `await user_service.get_all_users(db)` のように修正する。
- **全エンドポイントに認証チェックを追加する**：Google Auth トークンを検証する `get_current_user` 依存関係を実装し、`router.py` の各エンドポイントに `Depends(get_current_user)` を付与して未認証アクセスを遮断する。
- **シークレット情報をコードから排除する**：`docker-compose.yml` の `JWT_SECRET` や `POSTGRES_PASSWORD`、`app.module.ts` のDB接続文字列を削除し、すべて `.env` ファイル経由で管理する。`.env` は `.gitignore` に追加し、`.env.example` のみをコミットする。
- **CORS 設定と環境変数のポート番号を統一する**：`main.py` の `allow_origins=["*"]` と `allow_credentials=True` の組み合わせを修正し、許可オリジンを環境変数から明示的に指定する。あわせて `VITE_API_URL`・`docker-compose.yml`・Dockerfile のポート番号を 8000 に統一する。

## 指摘一覧

### (1/10) docker-compose.yml, be/.env.example, be/Dockerfile, be/package.json, fe/.env.example, fe/Dockerfile, fe/package.json

| 重要度 | ファイル | 指摘 | 修正案 |
|---|---|---|---|
| High | `be/package.json` / `be/Dockerfile` | バックエンドは NestJS (Node.js) で実装されており、指定技術スタック「Python (FastAPI)」と完全に不一致。起動はするが要件違反であり、以降のコードもすべて Python で書き直す必要がある。 | Python + FastAPI で実装し直す。Dockerfile も `FROM python:3.12-slim` ベースに変更し、`pip install -r requirements.txt` → `uvicorn` 起動に切り替える。 |
| High | `docker-compose.yml` | `JWT_SECRET: super_secret_jwt_key_change_in_production` および `POSTGRES_PASSWORD: jprep_secret` が平文でリポジトリに直書きされており、秘密情報が漏洩する。 | `.env` ファイルに移し `env_file:` で読み込む。`.env` は `.gitignore` に追加し、`.env.example` のみをコミットする。 |
| High | `fe/.env.example` / `docker-compose.yml` | フロントエンドの `VITE_API_URL` が `.env.example` では `http://localhost:8000`、`docker-compose.yml` では `http://localhost:3001` と食い違っており、どちらかの環境でAPIに接続できない。 | バックエンドのポートを一つに統一し（FastAPI 標準の 8000 を推奨）、`docker-compose.yml`・`be/Dockerfile`・`EXPOSE`・`fe/.env.example` のすべてを同じ値に揃える。 |
| High | `be/Dockerfile` | `CMD ["npm", "run", "start:dev"]` はホットリロード用の開発コマンドをコンテナ本番起動に使用している。また `npm run build` でコンパイルした後に `node_modules` を含む開発依存もそのまま残るため、イメージサイズが肥大化する。 | 開発環境は `start:dev`、本番は `node dist/main` を使うよう `docker-compose.yml` の `command:` で上書きするか、マルチステージビルドにする。Python 移行後は `uvicorn app.main:app --host 0.0.0.0 --port 8000` を CMD に指定する。 |
| Medium | `docker-compose.yml` | `backend` サービスの `NODE_ENV: development` が残っており、Python/FastAPI に移行した際は不要な環境変数になる。また `be/.env.example` の `DATABASE_URL` のホストが `db` だが `docker-compose.yml` のサービス名は `postgres` で不一致。 | `NODE_ENV` は削除し、`DATABASE_URL` のホスト部分を `postgres`（サービス名）に統一する。`be/.env.example` も `postgresql://user:password@postgres:5432/jprep_crm` に修正する。 |

### (2/10) be/init.sql, be/main.py, be/nest-cli.json, be/tsconfig.json, fe/index.html, fe/postcss.config.js, fe/tailwind.config.js

| 重要度 | ファイル | 指摘 | 修正案 |
|---|---|---|---|
| High | be/nest-cli.json | バックエンドは Python (FastAPI) 指定なのに NestJS (Node.js) の設定ファイルが存在する。技術スタックの不整合であり、混在すると CI/CD や依存管理が壊れる | このファイルを削除する。バックエンドは Python/FastAPI に統一する |
| High | be/tsconfig.json | 同上。TypeScript コンパイラ設定が be/ ディレクトリに存在しており、Python プロジェクトには不要。誤って NestJS コードが混入している可能性がある | ファイルを削除し、be/ ディレクトリを Python のみの構成に整理する |
| High | be/main.py | CORS の `allow_origins=["*"]` と `allow_credentials=True` の組み合わせはブラウザの仕様上エラーになる（credentialsを使う場合ワイルドカード不可）。さらにオンプレ本番環境でワイルドカードはセキュリティリスク | `allow_origins` に許可するオリジン（例: `["http://localhost:5173", "https://your-domain.com"]`）を明示し、環境変数から読み込む |
| High | be/init.sql | `users.password_hash` カラムが存在するが、認証は Google Auth 指定のため、パスワードハッシュ管理は本来不要。Google Auth と独自パスワード認証が混在すると認証フローが不明確になり脆弱性につながる | Google Auth のみで認証するなら `password_hash` カラムを削除し、代わりに `google_sub VARCHAR(255) UNIQUE` などを持つ設計に変更する |
| Medium | be/init.sql | 外部キー（例: `household_id`, `student_id` 等）に `ON DELETE` 句がなく、親レコード削除時の子レコードの扱いが未定義。意図しないデータ残存や参照整合性エラーが発生しうる | 要件に応じて `ON DELETE CASCADE` または `ON DELETE SET NULL` を各外部キーに明示する |
| Medium | be/main.py | 認証ミドルウェア・依存関係が一切設定されていない。全エンドポイントが認証なしで公開される状態になっている可能性がある | `api_router` に Google Auth トークン検証の依存関係（`Depends(verify_token)` 等）を適用し、未認証アクセスを拒否する |

### (3/10) fe/tsconfig.json, fe/vite.config.ts, be/api/router.py, be/services/user_service.py, be/src/app.module.ts, be/src/main.ts

| 重要度 | ファイル | 指摘 | 修正案 |
|---|---|---|---|
| High | be/src/app.module.ts | 技術スタック違反: バックエンドは Python (FastAPI) 指定なのに NestJS (TypeScript) のファイルが存在する。FastAPI と NestJS が混在しており、どちらが実際に動作するサーバーか不明確 | `be/src/` 配下の NestJS コードを削除し、バックエンドを FastAPI に統一する |
| High | be/src/app.module.ts | DB 接続文字列にユーザー名・パスワード (`jprep:jprep_secret`) がハードコードされており、リポジトリに秘密情報が漏洩する | ハードコードを削除し、`process.env.DATABASE_URL` のみを使用。`.env` ファイルと `.gitignore` で管理する |
| High | be/api/router.py | 全エンドポイントに認証チェックがない。Google Auth 要件にもかかわらず、誰でも `/users`, `/students` 等にアクセス・作成できる | FastAPI の `Depends` と OAuth2/JWT ミドルウェアを追加し、各エンドポイントに `current_user: User = Depends(get_current_user)` を付与する |
| High | be/api/router.py | `router.py` のエンドポイントは `db` セッションを引数として受け取らず、`user_service.get_all_users()` 等を引数なしで呼んでいるが、`user_service.py` の関数シグネチャは `db: AsyncSession` を必須引数として要求しており、実行時に TypeError が発生する | `Depends(get_db)` で DB セッションを注入し、`await user_service.get_all_users(db)` のように渡す |
| High | be/api/router.py | POST エンドポイントの受け取り型が `dict` のため、入力バリデーションが一切行われない。不正なデータがそのまま DB に渡されるリスクがある | Pydantic モデル (`BaseModel` のサブクラス) を定義してリクエストボディの型として使用する |
| Medium | be/src/main.ts | NestJS サーバーが存在すること自体が技術スタック違反だが、仮に残す場合、CORS の `origin` に `http://localhost:5173` (Vite デフォルト) が含まれているが、`vite.config.ts` ではポート `3000` を明示指定しており、片方が不要または設定が将来ずれるリスクがある | Vite のポートを環境変数で管理し、CORS の許可オリジンも環境変数から読み込む形に統一する |
| Medium | fe/vite.config.ts | プロキシのターゲットが `http://localhost:3001` にハードコードされており、環境によって変更できない。本番・ステージング環境への切り替えが困難 | `VITE_API_BASE_URL` 等の環境変数を利用し、`target: process.env.VITE_API_BASE_URL \|\| 'http://localhost:3001'` とする |
| Low | fe/tsconfig.json | `"strict": false` になっており、TypeScript の型安全性が大幅に低下している。null チェック漏れ等のバグが検出されない | `"strict": true` に変更し、発生した型エラーを個別に修正する |

### (4/10) fe/src/App.tsx, fe/src/index.css, fe/src/main.tsx

| 重要度 | ファイル | 指摘 | 修正案 |
|---|---|---|---|
| Medium | fe/src/App.tsx | `PrivateRoute` はトークンの存在のみで認証を判定しており、トークンの有効期限切れや改ざんをクライアント側で検証していない。期限切れトークンでも保護ルートにアクセス可能になる | `useAuthStore` にトークン検証ロジック（有効期限チェック等）を追加するか、初回マウント時にバックエンドへトークン検証リクエストを送り、失敗時はストアをクリアして `/login` へリダイレクトする |
| Medium | fe/src/App.tsx | ログイン済みユーザーが `/login` にアクセスしても `/dashboard` へリダイレクトされない。二重ログインや意図しない再認証フローが発生しうる | `LoginPage` 側あるいは `/login` ルート定義で `token` が存在する場合は `<Navigate to="/dashboard" replace />` を返すガードを追加する |
| Medium | fe/src/index.css | `modal-overlay` の `inset` プロパティが途中で切れており（`inset` の値が未記載）、モーダル表示が正しく機能しない可能性がある | 省略部分を含む完全な CSS を確認し、`inset: 0;` など正しい値を明示する |
| Low | fe/src/main.tsx | `document.getElementById('root')!` の非 null アサーション (`!`) により、`root` 要素が存在しない場合にランタイムエラーが握りつぶされる | `const root = document.getElementById('root'); if (!root) throw new Error('Root element not found'); ReactDOM.createRoot(root).render(...)` と明示的なエラーハンドリングに変更する |
| Low | fe/src/App.tsx | `PrivateRoute` がトークン未保持時に即 `<Navigate>` するため、ページリロード時に非同期でストアが復元される実装の場合、一瞬ログイン画面へ飛ばされるフラッシュが発生しうる | ストアに `isInitialized` フラグを設け、初期化完了前はローディングスピナーを表示し、完了後に認証チェックを行うよう修正する |

### (5/10) be/src/auth/auth.controller.ts, be/src/auth/auth.module.ts, be/src/auth/auth.service.ts, be/src/auth/jwt-auth.guard.ts, be/src/auth/jwt.strategy.ts, be/src/auth/user.entity.ts, be/src/churn/churn.controller.ts, be/src/churn/churn.module.ts

| 重要度 | ファイル | 指摘 | 修正案 |
|---|---|---|---|
| High | be/src/auth/auth.module.ts | `JWT_SECRET` 未設定時のフォールバック `'super_secret_jwt_key'` がハードコードされており、本番環境で秘密鍵が漏洩するリスクがある。jwt.strategy.ts も同様 | フォールバックを削除し、`process.env.JWT_SECRET` が未設定の場合は起動時に例外をスロー (`if (!process.env.JWT_SECRET) throw new Error(...)`) するよう変更する |
| High | be/src/auth/auth.controller.ts | 技術スタックは **Google Auth** が指定されているが、実装はメールアドレス＋パスワードの独自認証になっており、要件と不一致 | Google OAuth2 フローを実装し、`@nestjs/passport` の `passport-google-oauth20` ストラテジーに置き換える |
| High | be/src/auth/auth.module.ts / auth.controller.ts | バックエンドのフレームワークが **NestJS (TypeScript)** で実装されているが、指定された技術スタックは **FastAPI (Python)** であり、要件と完全に不一致 | 指定スタックに従い FastAPI で再実装する。もしくは NestJS 採用が確定であればスタック定義を修正する |
| Medium | be/src/churn/churn.controller.ts | `GET /churn/predict/:studentId` エンドポイントで `studentId` をパスパラメータとして受け取り predict を実行しているが、副作用のある処理に GET を使用しており HTTP セマンティクス違反。また同一処理が POST と重複している | GET エンドポイントを削除し、POST `/churn/predict` に統一する。または副作用がないなら `GET /churn/students/:studentId/prediction` のように命名を整理する |
| Medium | be/src/auth/auth.service.ts / jwt.strategy.ts | JWT ペイロードに `role`・`school`・`name` を含めているが、トークン発行後にユーザー情報が変更されても反映されず、権限昇格・降格が即時に効かない | 認証後のリクエストごとに `findById` でユーザーを取得して最新の `role` を参照するか、トークンの有効期限を短くしてリフレッシュトークンを導入する |

### (6/10) be/src/churn/churn.service.ts, be/src/dashboard/dashboard.controller.ts, be/src/dashboard/dashboard.module.ts

| 重要度 | ファイル | 指摘 | 修正案 |
|---|---|---|---|
| High | be/src/churn/churn.service.ts | `predict()` で `Math.random()` を使ったモックスコアを本番コードに混入しており、`churn_score` が NULL の生徒に対して毎回異なる値を返す。意思決定の根拠となるスコアが非決定的になるため重大な品質問題。 | NULL の場合は `null` または固定のデフォルト値を返すか、スコア未計算を示すフラグを返す。モックロジックはテストコードに分離する。 |
| High | be/src/churn/churn.service.ts | `userRole === 'branch_manager'` 以外のロール（admin, executive）の場合、`WHERE` 句がなく全校舎の生徒データが無条件に返される。個人情報（保護者氏名・電話番号）の過剰取得・漏洩リスクがある。 | executive にも閲覧可能校舎の制限が要件上不要か確認し、必要であればロールごとのフィルタ条件を明示的に定義する。最低限、意図的な全件取得である旨をコメントで明記し、レビューを経て承認する。 |
| High | be/src/churn/churn.service.ts | `predict()` の `studentId` は文字列のまま `$1` プレースホルダに渡しているが、呼び出し元（コントローラ）が確認できず、型検証が不明。また `getChurnList()` の動的 `query +=` で `userRole`・`userSchool` を条件分岐しているが、`userSchool` が空文字のとき `params.push('')` され意図しない空文字一致が起きる。 | `userSchool` が空文字・undefined の場合は `branch_manager` でもフィルタを適用しないか、ガード節でエラーを返す。コントローラ側で `ParseUUIDPipe` 等により `studentId` の型・形式を強制する。 |
| Medium | be/src/churn/churn.service.ts | ファイル拡張子が `.ts`（NestJS / TypeScript）なのに、技術スタックは **Python (FastAPI)** と指定されている。フレームワーク・言語がスタック要件と完全に不一致。 | バックエンドを FastAPI (Python) に統一する。もし NestJS を採用するならスタック定義を更新し、チームで合意する。 |
| Medium | be/src/dashboard/dashboard.controller.ts | `getBenchmark()` エンドポイントにロールガードが一切なく、JWTさえ有れば誰でも競合他社比較等のベンチマーク情報を取得できる。 | `DashboardService.getBenchmark()` が返すデータの機密レベルを確認し、必要に応じて `canViewChurn()` と同様のロールチェックをサービス層またはカスタムデコレータで追加する。 |

### (7/10) be/src/dashboard/dashboard.service.ts, be/src/deals/deal.entity.ts, be/src/deals/deals.controller.ts, be/src/deals/deals.module.ts

| 重要度 | ファイル | 指摘 | 修正案 |
|---|---|---|---|
| High | be/src/dashboard/dashboard.service.ts | `userSchool` を文字列連結で SQL に直接埋め込んでおり、SQL インジェクションが可能。例: `userSchool = "' OR '1'='1"` で全件取得される | `dataSource.query('SELECT COUNT(*) FROM deals d WHERE d.assigned_school = $1', [userSchool])` のようにプレースホルダを使用する |
| High | be/src/dashboard/dashboard.service.ts | `highChurn` クエリにはスクール絞り込みが一切適用されておらず、一般ユーザーや校舎スタッフが他校舎のデータを参照できる | `retentions` テーブルに `assigned_school` 相当の列があれば同様の `$1` フィルタを追加する。なければテーブル設計を見直す |
| High | be/src/deals/deals.controller.ts | `create` / `update` / `updateStatus` エンドポイントで `@Body()` の型が `any` のため入力バリデーションが皆無。不正なデータが直接 DB に渡る | `class-validator` と `class-transformer` を用いた DTO クラス（`CreateDealDto`, `UpdateDealDto`）を定義し `ValidationPipe` を適用する |
| High | be/src/deals/deals.controller.ts | `updateStatus` で受け取った `status` 文字列を検証せずそのまま渡している。任意の文字列を status に設定できる | DTO に `@IsIn(['lead','trial','enrollment','lost'])` などのデコレータを付けて許可値のみ受け入れる |
| Medium | be/src/dashboard/dashboard.service.ts | `ltv: 1850000` / `revenueImpact: 37000000` がハードコードされており、実データと乖離する。デモ用途でも誤解を招く | DB や設定ファイルから動的に算出するか、少なくともコメントで「仮値」と明記し定数として外部化する |
| Medium | be/src/dashboard/dashboard.service.ts | 技術スタックは Python (FastAPI) 指定だが、このファイルは NestJS (TypeScript) で実装されている | スタック指定に合わせて FastAPI で実装し直すか、スタック定義を正式に変更して統一する |
| Medium | be/src/deals/deal.entity.ts | `status` / `channel` / `assignedSchool` が `string` 型で定義されており、DB レベルで値の制約がない | TypeORM の `@Column({ type: 'enum', enum: DealStatus })` を使用するか、CHECK 制約をマイグレーションで追加する |
| Low | be/src/deals/deals.controller.ts | `Put` と `Patch` が混在しているが `update` は部分更新的に使われる可能性が高く、HTTP セマンティクスと実装が一致しない恐れがある | 全フィールド置換なら `PUT`、部分更新なら `PATCH` に統一し、それぞれ対応する DTO を分けて定義する |

### (8/10) be/src/deals/deals.service.ts, be/src/households/household.entity.ts, be/src/households/households.controller.ts, be/src/households/households.module.ts

| 重要度 | ファイル | 指摘 | 修正案 |
|---|---|---|---|
| High | be/src/deals/deals.service.ts | `findAll` でローカル変数 `userRole` と `userSchool` を直接文字列比較でアクセス制御しているが、フィルタリングを外した場合（admin/executive）に全件データが返る。**呼び出し元の Controller が存在しないためロールの検証がどこで行われているか不明**。Controller 側でも Guard を必ず掛け、Service には信頼済みのロールオブジェクトのみを渡す設計にすること。 | Controller に `@UseGuards(JwtAuthGuard)` と `@Roles()` デコレータを付け、Guard でロールを検証してから Service を呼び出す。Service はロールに応じたフィルタ適用のみを担う。 |
| High | be/src/deals/deals.service.ts | `updateStatus(id, status)` で `status` の値を一切バリデーションせずそのまま DB へ書き込んでいる。不正な値（例: SQLインジェクション的な文字列、任意の文字列）が入る恐れがある。 | 許可ステータスの定数配列 `ALLOWED_STATUSES = ['lead','trial','enrollment','lost']` を定義し、含まれない値は `BadRequestException` をスローする。TypeORM の `update` を使っているため直接のSQLインジェクションリスクは低いが、データ整合性のためバリデーションは必須。 |
| High | be/src/deals/deals.service.ts | `create(data: any)` および `update(id, data: any)` で入力を一切バリデーションせず `dealRepo.create/update` に `...data` でそのまま展開している。任意のカラム（例: `id`, `createdAt` 等）を上書きされる「Mass Assignment」脆弱性がある。 | DTOクラス（`CreateDealDto`, `UpdateDealDto`）を定義し `class-validator` でバリデーション。Controller で `@Body() body: CreateDealDto` とし、`ValidationPipe` を適用する。 |
| High | be/src/households/households.controller.ts | `findOne`, `create`, `update` エンドポイントにロールベースのアクセス制御が存在しない。`findAll` は `req.user.role/school` でフィルタしているが、`findOne(:id)` は任意の household ID を指定すれば誰でも取得できる。 | `findOne` / `update` にも `req.user` を渡し、Service 内でリソースのオーナー確認またはロールチェックを行う。admin/executive 以外は自校の household のみ参照・更新可能とする。 |
| Medium | be/src/deals/deals.service.ts | `findAll` 内のクエリが生 SQL (`dataSource.query`) で記述されており、将来的なカラム追加時にメンテナンスコストが高い。また技術スタックは Python (FastAPI) + PostgreSQL 指定だが、このファイルは NestJS (TypeScript) で実装されており **技術スタックと不一致**。 | 技術スタックの整合性を確認し、BE を FastAPI に統一するか、NestJS 採用を明示的に合意する。クエリは TypeORM の QueryBuilder に移行して型安全性・保守性を向上させる。 |

### (9/10) be/src/households/households.service.ts, be/src/leads/leads.controller.ts, be/src/leads/leads.module.ts, be/src/leads/leads.service.ts

| 重要度 | ファイル | 指摘 | 修正案 |
|---|---|---|---|
| High | be/src/leads/leads.controller.ts | Webフォームからの問い合わせエンドポイントに `JwtAuthGuard` が掛かっており、未認証の外部フォームからPOSTできない。外部公開用エンドポイントに認証ガードを付けるのは設計ミス | 外部Webフォーム用なら `@UseGuards` を外してレート制限・reCAPTCHA等で保護する。内部用であれば仕様を明確化し、コントローラを分ける |
| High | be/src/leads/leads.service.ts | `data` が `any` 型で入力値のバリデーションが一切ない。`data.email`・`data.phone` が null/undefined のまま重複チェックSQLに渡るとクエリが誤動作し、意図しない重複判定が起きる | `class-validator` + `class-transformer` でDTOを定義し、`@IsEmail()`・`@IsNotEmpty()` 等でバリデーションする。`email`・`phone` は必須チェックを入れる |
| High | be/src/households/households.service.ts | 技術スタックは **Python (FastAPI)** 指定だが、このファイルは **NestJS (TypeScript)** で実装されており、スタック不一致 | バックエンドをPython (FastAPI) に統一する。もし変更が承認済みであればプロジェクト概要・READMEを更新する |
| High | be/src/leads/leads.service.ts | `createFromWebForm` 内で複数のINSERT（household→parent→student→deal→task）をトランザクションなしで実行している。途中でエラーが発生すると中途半端なデータが残る | `dataSource.transaction(async manager => { ... })` でまとめてラップし、失敗時にロールバックされるようにする |
| Medium | be/src/leads/leads.module.ts | `TypeOrmModule.forFeature([])` にエンティティが登録されていない。`LeadsService` は `DataSource` を直接使うため現状は動くが、将来エンティティを追加した際に登録漏れが起きやすい | 使用するエンティティ（例: `Lead`）があれば `forFeature([Lead])` に追加する。エンティティが不要なら `TypeOrmModule.forFeature([])` ごと削除してモジュールをクリーンにする |
| Medium | be/src/households/households.service.ts | `findOne` でSQLを3本連続で発行しているが、いずれもトランザクションなしの個別クエリのため、並行更新時にデータ整合性が崩れる可能性がある | `dataSource.transaction` 内で実行するか、`Promise.all` で並列化しつつ参照専用であることをコメントで明示する |
| Medium | be/src/households/households.service.ts | `update(id, data)` の `data` が `any` 型で、任意のカラムを上書きできてしまう（例: `role`・`school` 等の権限に関わるフィールド） | 更新可能なフィールドを明示したDTOを定義し、`PickType` や `PartialType` で受け付けるフィールドを制限する |

### (10/10) be/src/rag/rag.controller.ts, be/src/rag/rag.module.ts, be/src/rag/rag.service.ts, be/src/students/students.controller.ts, be/src/students/students.module.ts

| 重要度 | ファイル | 指摘 | 修正案 |
|---|---|---|---|
| High | be/src/students/students.controller.ts | `POST /students/trials` が `@UseGuards(JwtAuthGuard)` の対象外になっていない点は問題ないが、`createTrial` は認証済みユーザーであっても **ロール検証なしに誰でも体験生データを作成・変更できる**。権限チェックが完全に欠如している。 | ロールガード（例: `@Roles('admin')` + `RolesGuard`）を `createTrial` に付与し、管理者のみ実行可能にする。 |
| High | be/src/students/students.controller.ts | `createTrial(@Body() body: any)` で入力値に型・バリデーションが一切ない。不正なデータがそのまま `StudentsService` に渡され、DBへの不正挿入やサービスクラッシュの原因になる。 | DTO クラス（例: `CreateTrialDto`）を作成し `class-validator` デコレータでバリデーションを実装。`ValidationPipe` をグローバルまたはエンドポイントに適用する。 |
| High | be/src/students/students.controller.ts | `GET /students/trials` は `@UseGuards(JwtAuthGuard)` はあるが **ロール制御がなく、任意の認証済みユーザーが全体験生一覧を取得できる**。個人情報の漏洩リスクがある。 | `findAll` と同様に `req.user.role` および `req.user.school` でフィルタリングするか、管理者専用ロールガードを追加する。 |
| High | be/src/rag/rag.service.ts | `this.dataSource.query('SELECT ... FROM knowledge_docs ORDER BY created_at ASC')` で **全件取得後にアプリ側でフィルタ・スコアリング**している。データ件数が増えるとメモリ枯渇・タイムアウトの危険があり、本番運用には耐えられない。 | LIMIT を付けたページングクエリ、またはDB側全文検索（PostgreSQL の `tsvector` / `pg_vector`）をクエリ内で行い、アプリへ返すデータ量を絞る。 |
| Medium | be/src/rag/rag.service.ts | 技術スタックは **Python (FastAPI)** が指定されているにもかかわらず、RAG サービスが NestJS (TypeScript) で実装されている。スタック不整合であり、レビュー・デプロイ手順が混乱する。 | RAG ロジックを Python/FastAPI で実装し直すか、プロジェクト設計上 NestJS を採用する理由を明確にしてスタック定義を更新する。 |

## レビュー対象外 (量の上限を超えたファイル)

- be/src/students/students.service.ts
- be/src/tasks/tasks.controller.ts
- be/src/tasks/tasks.module.ts
- be/src/tasks/tasks.service.ts
- fe/src/api/churn.ts
- fe/src/api/client.ts
- fe/src/api/dashboard.ts
- fe/src/api/households.ts
- fe/src/api/leads.ts
- fe/src/api/pipeline.ts
- fe/src/api/rag.ts
- fe/src/api/students.ts
- fe/src/api/tasks.ts
- fe/src/components/Layout.tsx
- fe/src/pages/ChurnPage.tsx
- fe/src/pages/DashboardPage.tsx
- fe/src/pages/HouseholdDetailPage.tsx
- fe/src/pages/HouseholdPage.tsx
- fe/src/pages/LoginPage.tsx
- fe/src/pages/PipelinePage.tsx
- fe/src/pages/RagPage.tsx
- fe/src/pages/TrialPage.tsx
- fe/src/store/authStore.ts
