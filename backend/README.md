Travel Map FastAPI Backend (MySQL)

Setup

1) Create virtual environment (optional)
Windows PowerShell:
```bash
python -m venv .venv
.venv\\Scripts\\Activate.ps1
```

2) Install dependencies
```bash
pip install -r requirements.txt
```

3) MySQL設定
- MySQLサーバーが起動していることを確認
- データベース `travel_map` を作成:
```sql
CREATE DATABASE travel_map CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
- 環境変数を設定（PowerShell）:
```powershell
$env:DB_HOST="localhost"
$env:DB_PORT="3306"
$env:DB_NAME="travel_map"
$env:DB_USER="root"
$env:DB_PASSWORD="your_password_here"
```

または、.envファイルを作成:
```bash
# env_example.txtを.envにコピーして、実際の値を設定
cp env_example.txt .env
# .envファイルを編集して実際のMySQL接続情報を設定
```

4) Run server
```bash
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Endpoints
- GET /health - サーバーの健全性チェック
- GET /locations - 保存された場所の一覧を取得
- POST /locations - 新しい場所を追加
- DELETE /locations/{id} - 指定された場所を削除

CORS is enabled for Vite dev server (http://localhost:5173).

Database Schema
- locations テーブル:
  - id: UUID (主キー)
  - name: 場所名
  - latitude: 緯度
  - longitude: 経度
  - date: 訪問日
  - description: 説明
  - photo: 写真URL（オプション）
  - created_at: 作成日時
