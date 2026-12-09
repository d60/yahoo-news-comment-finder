class CommentSearcher {
    constructor () {
        this.mapping = new Map();
    }

    update = comments => {
        this.mapping = new Map(
            comments.map(item => [item.id, item])
        );
    };

    search = word => {
        const miniSearch = new MiniSearch({
            fields: ['t'],
            storeFields: ['t', 'n', 'id', 'p', 'ev', 'iv', 'nv', 'd', 'icon', 'r', 'rt'],
            searchOptions: { prefix: true, combineWith: 'AND' }
        });

        const uniqueItems = [...this.mapping.values()];
        miniSearch.addAll(uniqueItems);
        const results = miniSearch.search(word);
        const uniqueParents = new Map();

        results.forEach(element => {
            if (element.rt) {
                // add its parent if the comment is a reply
                element = this.mapping.get(element.rt);
            }
            uniqueParents.set(element.id, element);
        });

        return [...uniqueParents.values()];
    };

    getReplies = parentId => {
        // get replies for specific parent
        const uniqueItems = [...this.mapping.values()];
        return uniqueItems.filter(c => {
            return c.rt && c.rt == parentId;
        });
    };
}
