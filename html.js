const loadCache = async () => {
    const cache = await storage.get();
    if (!cache) {
        return;
    }

    comments = cache;
    document.querySelector('.cache-count').innerText = cache.length;
};

const render4 = () => {
    const header = document.querySelector('#comment-main>header, #snavi');
    console.log(header);
    const html = `
    <section class="search-comment-section">
        <h2>コメント検索</h2>
        <button class="fetch-comments-btn">コメント取得</button>

        <div class="fetch-comments-stats">
            <p>取得済みコメント数: <span class="fetched-comment-count">0</span></p>
            <div>
                <span class="fetch-comment-message"></span>...
                <progress class="fetch-comment-progress" min=0 max=100 value=0></progress>
                <span class="fetch-comment-percentage">0</span>%
            </div>
        </div>
        <div>
            <p>(キャッシュ: <span class="cache-count">0</span>件)</p>
        </div>

        <div>
            <input class="search-input" placeholder="検索ワード">
            <button class="search-button">検索</button>
        </div>

        <div>
            <div>結果:<span class="result-count">0</span>件</div>
            <div class="comments-container"></div>
        </div>
    </section>
    `
    header.insertAdjacentHTML('afterend', html);

    const button1 = document.querySelector('.fetch-comments-btn');
    button1.onclick = e => {
        fetchComments();
    };
    const button2 = document.querySelector('.search-button');
    button2.onclick = e => {
        const word = document.querySelector('.search-input').value;
        const parents = searchComments(word);
        const container = document.querySelector('.comments-container');
        container.innerHTML = '';

        parents.forEach(c => {
            addComment(container, c);
        });
    };

    event1 = e => {
        if (e.key === 'Enter') {
            document.querySelector('.search-button').click();
        }
        return false;
    };
    document.querySelector('.search-input').addEventListener('keydown', event1);
}

const toggleReplies = parentId => e => {
    const target = e.target;
    const clicked = target.classList.contains('clicked');
    target.classList.toggle('clicked');
    if (clicked) {
        target.parentElement.querySelector('.reply-container').remove();
        return;
    };
    const container = document.createElement('div');
    container.classList.add('reply-container');
    const replyComments = comments.filter(c => {
        return c.rt && c.rt == parentId;
    });

    replyComments.map(c => addComment(container, c));
    target.parentElement.append(container);
};

const addComment = (parent, comment) => {
    const commentElem = document.createElement('div');
    commentElem.classList.add('comment');
    const nameElem = document.createElement('div');
    const textElem = document.createElement('p');
    const voteElem = document.createElement('div');

    nameElem.innerText = comment.n;
    textElem.innerText = comment.t;
    voteElem.innerText = `🙂 ${comment.ev} 😮 ${comment.iv} 🤔 ${comment.nv}`;
    commentElem.append(nameElem, textElem, voteElem);

    if (comment.r) {
        const replyButton = document.createElement('button');
        replyButton.innerText = `返信 ${comment.r}件`;
        replyButton.onclick = toggleReplies(comment.id);
        commentElem.append(replyButton);
    }

    parent.append(commentElem);
};

const searchComments = (word) => {
    const miniSearch = new MiniSearch({
        fields: ['t'],
        storeFields: ['t', 'n', 'id', 'p', 'ev', 'iv', 'nv', 'd', 'icon', 'r', 'rt'],
        searchOptions: { prefix: true, combineWith: 'AND' }
    });

    const mapping = new Map(comments.map(item => [item.id, item]));
    const uniqueItems = [...mapping.values()];
    miniSearch.addAll(uniqueItems);
    const results = miniSearch.search(word);
    document.querySelector('.result-count').innerText = results.length;

    const uniqueParents = new Map();

    results.forEach(element => {
        if (element.rt) {
            element = mapping.get(element.rt);
        }
        uniqueParents.set(element.id, element);
    });

    return [...uniqueParents.values()];
};

fetchComments = async () => {
    document.querySelector('.fetch-comments-stats').style.display = 'block';
    const countEl = document.querySelector('.fetched-comment-count');
    const progressMsgEl = document.querySelector('.fetch-comment-message');
    const progressEl = document.querySelector('.fetch-comment-progress');
    const percentageEl = document.querySelector('.fetch-comment-percentage');

    const callback = (total, n, count) => {
        const percentage = Math.floor(n / total * 100);
        progressEl.value = percentage;
        percentageEl.innerText = percentage;
        countEl.innerText = count;
    };
    const commentsFetcher = new CommentFetcher();
    await commentsFetcher.initialize(callback);
    progressMsgEl.innerText = 'コメント取得中';
    await commentsFetcher.fetchAllComments();
    progressMsgEl.innerText = '返信取得中';
    await commentsFetcher.fetchAllReplies();
    progressMsgEl.innerText = '取得完了';

    comments = commentsFetcher.comments;
    await storage.add(comments);
    document.querySelector('.cache-count').innerText = comments.length;
};

window.addEventListener('DOMContentLoaded', async e => {
    render4();
    loadCache();
});
