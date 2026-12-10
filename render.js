class CommentRenderer {
    constructor() {
        this.comments = [];
        this.cur = 0;
        this.cnt = 0;
        this.max = 10;
        // show 3 pages prev and next
        this.paginatorDelta = 2;
    }

    addComment = (parent, comment) => {
        const commentElem = document.createElement('div');
        commentElem.classList.add('comment');
        const nameElem = document.createElement('div');
        nameElem.classList.add('name')
        const textElem = document.createElement('p');
        const voteElem = document.createElement('div');
        voteElem.classList.add('vote');

        nameElem.innerText = comment.n;
        textElem.innerText = comment.t;

        // votes
        const evElem = document.createElement('span');
        evElem.innerText = comment.ev;
        evElem.classList.add('ev');
        const ivElem = document.createElement('span');
        ivElem.innerText = comment.iv;
        ivElem.classList.add('iv');
        const nvElem = document.createElement('span');
        nvElem.innerText = comment.nv;
        nvElem.classList.add('nv');
        voteElem.append(evElem, ivElem, nvElem);

        commentElem.append(nameElem, textElem, voteElem);

        if (comment.r) {
            const replyButton = document.createElement('button');
            replyButton.innerText = `返信 ${comment.r}件`;
            replyButton.onclick = this.toggleReplies(comment.id);
            commentElem.append(replyButton);
        }

        parent.append(commentElem);
    };

    // returns callback to show and hide replies
    toggleReplies = parentId => e => {
        const target = e.target;
        const clicked = target.classList.contains('clicked');
        target.classList.toggle('clicked');
        if (clicked) {
            target.parentElement.querySelector('.reply-container').remove();
            return;
        };
        const container = document.createElement('div');
        container.classList.add('reply-container');
        const replyComments = searcher.getReplies(parentId);

        replyComments.map(c => this.addComment(container, c));
        target.parentElement.append(container);
    };

    update = comments => {
        this.comments = comments;
        this.cnt = Math.ceil(comments.length / this.max);
        this.cur = 0;
        document.querySelector('.result-count').innerText = comments.length;
        this.renderPage();
    };

    renderPaginator = () => {
        const min = 0;
        const max = this.cnt - 1;

        const prevFromRaw = this.cur - this.paginatorDelta;
        const prevFrom = Math.max(
            prevFromRaw,
            min
        );
        const nextToRaw =  this.cur + this.paginatorDelta;
        const nextTo = Math.min(
            nextToRaw,
            max
        );

        document.querySelectorAll('.paginator').forEach(e => {
            e.innerHTML = '';
            for (let i = prevFromRaw; i <= nextToRaw; i++) {
                const button = document.createElement('button');
                button.innerText = i + 1;
                if (i == this.cur || i < prevFrom || nextTo < i) {
                    button.disabled = true;
                }
                if (i < prevFrom || nextTo < i) {
                    button.classList.add('empty-button');
                }
                button.onclick = e => {
                    this.cur = i;
                    this.renderPage();
                };
                e.append(button);
            }
        });
    };

    renderPage = () => {
        const container = document.querySelector('.comments-container');
        container.innerHTML = '';
        if (this.comments.length == 0) {
            document.querySelectorAll('.paginator').forEach(e => e.innerHTML = '');
            return;
        }
        this.renderPaginator();
        const commentsSlice = this.comments.slice(
            this.cur*this.max,
            this.cur*this.max + this.max
        )

        commentsSlice.forEach(c => {
            this.addComment(container, c);
        });
    };
}