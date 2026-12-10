export default class Video {
    // FIELDS
    #id;
    #rev;
    #type;
    #creator;
    #title;
    #description;
    #issued;
    #views;


    // CONSTRUCTOR
    constructor({ _id, _rev, creator, title, description, issued, views } = {}) {
        this.#id = _id || `video:${crypto.randomUUID()}`;
        this.#rev = _rev || undefined;
        this.#type = 'video';

        this.creator = creator;
        this.title = title;
        this.description = description;
        this.#issued = issued || new Date().toISOString();
        this.views = views ?? 0;
    }


    // GETTERS
    get id() {
        return this.#id;
    }

    get rev() {
        return this.#rev;
    }

    get type() {
        return this.#type;
    }

    get creator() {
        return this.#creator;
    }

    get title() {
        return this.#title;
    }

    get description() {
        return this.#description;
    }

    get issued() {
        return this.#issued;
    }

    get views() {
        return this.#views;
    }


    // SETTERS
    set rev(newRev) {
        if (typeof newRev !== 'string' || !newRev.includes('-')) {
            throw new Error('Invalid CouchDB rev format.');
        }

        this.#rev = newRev;
    }

    set creator(value) {
        if (!value || typeof value !== 'string' || !value.startsWith('account:')) {
            throw new Error('Invalid creator ID format (expected "account:<uuid>").');
        }

        this.#creator = value.trim();
    }

    set title(value) {
        if (!value || typeof value !== 'string' || value.trim().length < 3) {
            throw new Error('The video title must have at least 3 characters.');
        }

        this.#title = value.trim();
    }

    set description(value) {
        if (value === undefined || value === null) {
            this.#description = '';
            return;
        }

        if (typeof value !== 'string') {
            throw new Error('The video description must be a string.');
        }

        this.#description = value.trim();
    }

    set views(value) {
        if (typeof value !== 'number' || value < 0 || !Number.isInteger(value)) {
            throw new Error('Views count must be a positive integer.');
        }

        this.#views = value;
    }


    // PUBLIC METHODS
    incrementViews() {
        this.#views += 1;
    }

    toJSON() {
        const doc = {
            _id: this.#id,
            type: this.#type,
            creator: this.#creator,
            title: this.#title,
            description: this.#description,
            issued: this.#issued,
            views: this.#views,
        };

        if (this.#rev) {
            doc._rev = this.#rev;
        }

        return doc;
    }


    // STATIC METHODS
    static fromCouchDB(couchDoc) {
        if (!couchDoc || couchDoc.type !== 'video') {
            throw new Error('Invalid document matches with Video model.');
        }

        return new Video(couchDoc);
    }
}
