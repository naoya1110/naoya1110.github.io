# CLAUDE.md

GitHub Pages の個人サイト（https://naoya1110.github.io/）。持ち主は香川高専の教員。プロフィールと CV に加え、授業や実験で使う小さな Web ツールを置いている。

## 構成と公開
- 素の HTML / CSS / JavaScript だけで作っている。ビルド、パッケージ管理、テストはない。
- `main` に push すると、そのまま GitHub Pages で公開される（反映まで1〜2分）。
- 新しいページを作ったら、`index.html` の Projects にリンクを追加する。

## 主なファイル
| ファイル | 内容 |
|---|---|
| `index.html` | トップページ（プロフィール写真、Projects のリンク、CV へのリンク） |
| `cv.html` | 英語の経歴 |
| `robocon_timer.html` | ロボコン用タイマー。CSS と JS も含めた1ファイル構成 |
| `geolocation.html` + `geolocation.js` | GPS 位置の表示と、ログの CSV ダウンロード |
| `webcam.html` + `webcam.js` | カメラ映像をラベル付きの JPEG で保存する（機械学習のデータ集め用） |
| `chatbot/index.html` | ChatUX を使ったエコーボット |
| `draw.html` + `draw.js` | AnyChart (acgraph) で座標を描画する。ライブラリを読み込んでおらず、今は動かない |
| `style.css` | 古いページ用の共通スタイル（`line-height: 0.5` など癖がある） |
| `realtime_clock.js` | `#realtime` に現在時刻を表示する |
| `sample.html` / `test.py` | 練習用。`test.py` は画像を縮小するスクリプト |
| `WORKLOG.md` | 作業ログ |

## 作業のルール
- **push**：コミットと push は、ユーザーに頼まれたときだけ行う。push してよいか、毎回確認する。
- **画面の文字**：英語で書く。コードのコメントは日本語でよい。
- **新しいツールのデザイン**：`robocon_timer.html` と `geolocation.html` に合わせる。黒基調で、色は CSS 変数（`--bg`、`--fg`、`--accent` など）で決める。スマートフォンでも見やすくし、外部ライブラリは使わない。`style.css` は使わない。
- **キャッシュ対策**：外部の JS ファイルを変えたら、読み込む側の `?v=` の番号を上げる（例：`geolocation.js?v=2`）。上げないと、ブラウザが古いスクリプトを使い続けることがある。
- **設定の保存**：設定やログは `localStorage` に保存し、再読み込みしても消えないようにしている。
- **作業ログ**：作業したら `WORKLOG.md` に日付ごとに追記する。

## 動作確認
- 手元に Node.js がない。Python はある。
- ブラウザでの確認は、ユーザーに頼む。`index.html` などを直接開けば確認できる。
- 位置情報とカメラは HTTPS でないと動かない。確認は、公開した GitHub Pages で行う。

## 既知の問題
- `draw.html` は acgraph を読み込んでいない。
- `cv.html` は存在しない `test.js` を読み込んでいる。
- `udonya_coords.json` は JSON として読めず、どこからも使われていない。
- `chatbot/新しいテキスト ドキュメント.txt` は空のファイル。
