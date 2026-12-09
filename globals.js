const PRELOADED_STATE_PATTERN = /__PRELOADED_STATE__ = (\{.+\})/;
const ARTICLE_ID_PATTERN = /https:\/\/news.yahoo.co.jp\/articles\/([a-z0-9]{40})\/?.*/;
const ARTICLE_ID = ARTICLE_ID_PATTERN.exec(location.href)[1];
const REPLY_COUNT_PER_REQUEST = 100;
const COMMENT_COUNT_PER_PAGE = 10;
const storage = new CommentsStorage(3);  // max storaged size = 3
const searcher = new CommentSearcher();
const renderer = new CommentRenderer();
