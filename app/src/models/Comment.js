export default class Comment {
    // FIELDS
    #id;
    #rev;
    #type;
    #video;
    #creator;
    #issued;
    #content;
    #parent;


    // CONSTRUCTOR
    constructor({ _id, _rev, video, creator, issued, content, parent } = {}) {
        this.#id = _id || `comment:${crypto.randomUUID()}`;
        this.#rev = _rev || undefined;
        this.#type = 'comment';

        // Passe par les setters pour appliquer les validations dès la création
        this.video = video;
        this.creator = creator;
        this.#issued = issued || new Date().toISOString();
        this.content = content;
        this.parent = parent ?? null;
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

    get video() {
        return this.#video;
    }

    get creator() {
        return this.#creator;
    }

    get issued() {
        return this.#issued;
    }

    get content() {
        return this.#content;
    }

    get parent() {
        return this.#parent;
    }


    // SETTERS
    set rev(newRev) {
        if (typeof newRev !== 'string' || !newRev.includes('-')) {
            throw new Error('Invalid CouchDB rev format.');
        }

        this.#rev = newRev;
    }

    set video(value) {
        if (!value || typeof value !== 'string' || !value.startsWith('video:')) {
            throw new Error('Invalid video ID format (expected "video:<uuid>").');
        }

        this.#video = value.trim();
    }

    set creator(value) {
        if (!value || typeof value !== 'string' || !value.startsWith('account:')) {
            throw new Error('Invalid creator ID format (expected "account:<uuid>").');
        }

        this.#creator = value.trim();
    }

    set content(value) {
        if (!value || typeof value !== 'string' || value.trim().length === 0) {
            throw new Error('The comment content cannot be empty.');
        }

        this.#content = value.trim();
    }

    set parent(value) {
        if (value === null || value === undefined || value === '') {
            this.#parent = null;
            return;
        }

        if (typeof value !== 'string' || !value.startsWith('comment:')) {
            throw new Error('Invalid parent comment ID format (expected "comment:<uuid>" or null).');
        }

        this.#parent = value.trim();
    }


    // PUBLIC METHODS
    isReply() {
        return this.#parent !== null;
    }

    toJSON() {
        const doc = {
            _id: this.#id,
            type: this.#type,
            video: this.#video,
            creator: this.#creator,
            issued: this.#issued,
            content: this.#content,
            parent: this.#parent,
        };

        if (this.#rev) {
            doc._rev = this.#rev;
        }

        return doc;
    }


    // STATIC METHODS
    static fromCouchDB(couchDoc) {
        if (!couchDoc || couchDoc.type !== 'comment') {
            throw new Error('Invalid document matches with Comment model.');
        }

        return new Comment(couchDoc);
    }
}
