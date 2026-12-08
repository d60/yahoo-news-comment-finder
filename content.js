const extractPreloadedState = html => {
    if (!html) {
        html = document.body.outerHTML;
    }
    const match = PRELOADED_STATE_PATTERN.exec(html);
    if (!match) {
        throw new Error('__PRELOADED_STATE__ not found');
    }
    return JSON.parse(match[1]);
};

const optimizeCommentData = rawData => {
    const data = {
        t: rawData.text,
        n: rawData.name,
        id: rawData.commentId,
        p: rawData.ppid,
        ev: rawData.empathyCount,
        iv: rawData.insightCount,
        nv: rawData.negativeCount,
        d: rawData.postDate
    }

    if (!rawData.profileImage.isDefault) {
        data.icon = rawData.profileImage;
    }
    if (rawData.reply.totalResults > 0) {
        data.r = rawData.reply.totalResults;
    }
    return data;
};

const optimizeReplydata = rawData => {
    const data = {
        t: rawData.text,
        n: rawData.name,
        id: rawData.commentId,
        p: rawData.ppid,
        ev: rawData.empathyCount,
        iv: rawData.insightCount,
        nv: rawData.negativeCount,
        d: rawData.postDate,
        rt: rawData.replyTo
    }
    if (!rawData.profile.image.isDefault) {
        data.icon = rawData.profile.image.url;
    }
    return data;
};

const fetchInitialPage = async () => {
    const url = `https://news.yahoo.co.jp/articles/${ARTICLE_ID}/comments`;
    const response = await fetch(url);
    const html = await response.text();
    return html;
}


class CommentFetcher {
    initialize = async progressCallback => {
        const initialPage = await fetchInitialPage();
        const metadata = extractPreloadedState(initialPage);
        this.title = metadata.pageData.pageParam.title;
        this.atcId = metadata.pageData.pageParam.shcid;
        this.pageCount = Math.ceil(
            metadata.commentFull.parentOnlyCommentTotalCount / COMMENT_COUNT_PER_PAGE
        );
        this.comments = [];
        this.replyData = [];

        this.progress = {
            fetchedCommentPagesCount: 0,
            replyFetchedCommentCount: 0,
            commentTotal: this.pageCount,
            replyTotal: undefined,
            callback: progressCallback,
            commentCount: 0
        };
    };

    fetchPage = async pageNum => {
        const url = `https://news.yahoo.co.jp/articles/${this.atcId}/comments`;
        const params = {
            page: pageNum,
            order: 'recommended'
        };
        const queryParams = new URLSearchParams(params);
        const response = await fetch(
            `${url}?${queryParams}`,
        );
        const html = await response.text();
        return html;
    };

    fetchPageComments = async pageNum => {
        const html = await this.fetchPage(pageNum);
        const data = extractPreloadedState(html);
        const userToken = data.userToken;
        const comments = data.commentFull.userCommentList;
        const optimizedComments = comments.map(optimizeCommentData);
        optimizedComments.forEach(e => {
            if (e.r) {
                this.replyData.push([e.id, userToken, e.r]);
            }
        });
        //// progress ////
        this.progress.fetchedCommentPagesCount++;
        this.progress.commentCount += optimizedComments.length;
        this.progress.callback(
            this.progress.commentTotal,
            this.progress.fetchedCommentPagesCount,
            this.progress.commentCount
        );

        return optimizedComments;
    };

    fetchAllComments = async () => {
        const tasks = [];
        for (let i = 1; i <= this.pageCount; i++) {
            tasks.push(
                this.fetchPageComments(i)
            );
        }
        const results = await Promise.all(tasks);
        // used for progress
        this.progress.replyTotal = this.replyData.length;
        results.map(r => this.comments.push(...r));
    };

    fetchReplies = async (commentId, userToken, start) => {
        const url = `https://news.yahoo.co.jp/api/comment/properties/news_user/articles/${this.atcId}/comments/${commentId}/reply`;
        const params = {
            start: start,
            results: REPLY_COUNT_PER_REQUEST,
            sort: 'recommended'
        };
        const headers = {UserToken: userToken};
        const queryParams = new URLSearchParams(params);
        const response = await fetch(
            `${url}?${queryParams}`,
            {headers: headers}
        );
        const json = await response.json();
        const comments = json.comments;
        return comments.map(optimizeReplydata);
    };

    fetchAllRepliesForComment = async (commentId, userToken, replyCount) => {
        const replyPageCount = Math.ceil(replyCount / REPLY_COUNT_PER_REQUEST);
        const tasks = [];
        for (let i = 1; i <= replyPageCount; i++) {
            const start = REPLY_COUNT_PER_REQUEST*(i-1) + 1
            tasks.push(
                this.fetchReplies(commentId, userToken, start)
            );
        }
        const results = await Promise.all(tasks);
        //// progress ////
        this.progress.replyFetchedCommentCount++;
        this.progress.commentCount += results.reduce((a, b) => a + b.length, 0);
        this.progress.callback(
            this.progress.replyTotal,
            this.progress.replyFetchedCommentCount,
            this.progress.commentCount
        );

        results.map(r => this.comments.push(...r));
    };

    fetchAllReplies = async () => {
        const tasks = [];
        this.replyData.forEach(e => {
            tasks.push(this.fetchAllRepliesForComment(...e));
        });
        await Promise.all(tasks);
    };
}


class CommentSearcher {
    constructor (comments) {
        this.comments = comments;
    }
}