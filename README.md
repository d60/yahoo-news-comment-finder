<img width=180 src="https://raw.githubusercontent.com/d60/yahoo-news-comment-finder/refs/heads/main/icons/icon128.png">

# yahoo-news-comment-finder

## About
Yahoo News Comment Finder (YNCF)はヤフーニュースのコメントをワード検索するためのChromium向け拡張機能です。Storeに公開していないため、GitHubから[ダウンロード](https://github.com/d60/yahoo-news-comment-finder/archive/refs/tags/0.3.zip)・CloneしてLoad Unpackedからロードしてください。デスクトップとモバイルでの動作を確認しています。

## Usage
任意のニュース記事を開き、コメント取得ボタンを押すとコメントの取得が開始されます。取得後に検索したいワードを検索窓に入力して検索ボタンを押すと、検索結果が表示されます。取得したコメントはブラウザのLocalStorageにキャッシュされます。キャッシュは3件まで保持され、古いものから削除されます。最新のコメントを取得する場合は再度コメント取得ボタンを押してください。また、Exportボタンを押すと収集したコメントをJSON形式で出力することができます。

## Permissions
この拡張機能は取得したコメントをキャッシュするため、`storage`, `unlimitedStorage`の権限が必要です。