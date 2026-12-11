const renderCache = count => {
    const exportButton = document.querySelector('.export-btn');
    exportButton.style.display = 'inline';
    exportButton.onclick = async e => {
        const type = 'application/json';
        const text = JSON.stringify(await storage.get());
        const blob = new Blob([text], {'type': type});
        const a = document.createElement('a');
        a.download = `${ARTICLE_ID}_comments.json`;
        a.href = window.URL.createObjectURL(blob);
        a.click();
        a.remove();
    };
    document.querySelector('.cache-count').innerText = count;
}

const loadCache = async () => {
    const cache = await storage.get();
    if (!cache) {
        return;
    }

    searcher.update(cache);
    renderCache(cache.length);
};

const render4 = () => {
    const header = document.querySelector('#snavi, #header');  // snavi: desktop, #header: mobile
    const html = `
    <section class="search-comment-section">
        <h2>コメント検索</h2>
        <button class="fetch-comments-btn">コメント取得</button>

        <div class="fetch-comments-stats">
            <p>取得済みコメント数: <span class="fetched-comment-count">0</span></p>
            <div>
                <span class="fetch-comment-message"></span>
                <progress class="fetch-comment-progress" min=0 max=100 value=0></progress>
                <span class="fetch-comment-percentage">0</span>%
            </div>
        </div>
        <div>
            <p>キャッシュ: <span class="cache-count">0</span>件<a class="export-btn"><u>Export</u></a></p>
        </div>

        <div>
            <input class="search-input" placeholder="検索ワード">
            <button class="search-button">検索</button>
        </div>

        <div>
            <div>結果:<span class="result-count">0</span>件</div>
            <div class="paginator"></div>
            <div class="comments-container"></div>
            <div class="paginator"></div>
        </div>
    </section>
    `;
    header.insertAdjacentHTML('afterend', html);

    const button1 = document.querySelector('.fetch-comments-btn');
    button1.onclick = e => {
        fetchComments();
    };
    const button2 = document.querySelector('.search-button');
    button2.onclick = e => {
        const word = document.querySelector('.search-input').value;
        const parents = searcher.search(word);
        renderer.update(parents);
    };

    event1 = e => {
        if (e.key === 'Enter') {
            document.querySelector('.search-button').click();
        }
        return false;
    };
    document.querySelector('.search-input').addEventListener('keydown', event1);
}

fetchComments = async () => {
    document.querySelector('.fetch-comments-stats').style.display = 'block';
    const countEl = document.querySelector('.fetched-comment-count');
    const progressMsgEl = document.querySelector('.fetch-comment-message');
    const progressEl = document.querySelector('.fetch-comment-progress');
    const percentageEl = document.querySelector('.fetch-comment-percentage');

    const progressCallback = (total, n, count) => {
        const percentage = Math.floor(n / total * 100);
        progressEl.value = percentage;
        percentageEl.innerText = percentage;
        countEl.innerText = count;
    };
    const commentsFetcher = new CommentFetcher();
    await commentsFetcher.initialize(progressCallback);
    progressMsgEl.innerText = 'コメント取得中...';
    await commentsFetcher.fetchAllComments();
    progressMsgEl.innerText = '返信取得中...';
    await commentsFetcher.fetchAllReplies();
    progressMsgEl.innerText = '取得完了';

    const comments = commentsFetcher.comments;
    searcher.update(comments);
    await storage.add(comments);
    renderCache(comments.length);
};

window.addEventListener('DOMContentLoaded', e => {
    initializeArticleId();
    render4();
    loadCache();
});
