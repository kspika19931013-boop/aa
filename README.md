# 収支ノート

毎月の収入と、項目ごとの支出を記録するiPhone向けWebアプリ（PWA）。
データは端末のブラウザ内（localStorage）だけに保存され、外部には送信されません。

- 使い方: HTTPSで公開したページをSafariで開き、共有 →「ホーム画面に追加」。以後はオフラインでも動きます。
- 手元で確認: `python3 -m http.server` を実行して http://localhost:8000 を開く。
