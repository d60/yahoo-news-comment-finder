class CommentsStorage {
    constructor (max) {
        this.max = max;
    }

    getKeys = async () => {
        const data = await chrome.storage.local.get('keys');
        return data.keys || [];
    };

    get = async () => {
        return (
            await chrome.storage.local.get(ARTICLE_ID)
        )[ARTICLE_ID];
    };

    del = async (id) => {
        console.log("DELE", id);
        await chrome.storage.local.remove([`${id}`]);
    };

    add = async (data) => {
        const keys = await this.getKeys();
        if (keys.includes(ARTICLE_ID)) {
            keys.push(keys.splice(keys.indexOf(ARTICLE_ID), 1)[0]);  // move id to the last
        } else {
            keys.push(ARTICLE_ID)
        }

        if (keys.length > this.max) {
            const exceeded = keys.length - this.max;
            for (let i = 0; i < exceeded; i++) {
                const deleteId = keys.shift();  // delete last used item
                await this.del(deleteId);
            }
        }
        console.log(keys);

        await chrome.storage.local.set({
            keys: keys,
            [ARTICLE_ID]: data
        });
    };
}
