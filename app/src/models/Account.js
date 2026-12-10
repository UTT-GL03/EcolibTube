export default class Account {
    // FIELDS
    #id;
    #rev;
    #type;
    #pseudo;
    #registerDate;


    // CONSTRUCTOR
    constructor({ _id, _rev, pseudo, register_date } = {}) {
        this.#id = _id || `account:${crypto.randomUUID()}`;
        this.#rev = _rev || undefined;
        this.#type = 'account';

        this.pseudo = pseudo;
        this.#registerDate = register_date || new Date().toISOString();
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

    get pseudo() {
        return this.#pseudo;
    }

    get registerDate() {
        return this.#registerDate;
    }


    // SETTERS
    set pseudo(value) {
        if (!value || typeof value !== 'string' || value.trim().length < 3) {
            throw new Error('The account pseudonyme must have at least 4 characters.');
        }

        this.#pseudo = value.trim();
    }

    set rev(newRev) {
        if (typeof newRev !== 'string' || !newRev.includes('-')) {
            throw new Error('Invalid CouchDB rev format.');
        }

        this.#rev = newRev;
    }


    // PUBLIC METHODS
    toJSON() {
        const doc = {
            _id: this.#id,
            type: this.#type,
            pseudo: this.#pseudo,
            register_date: this.#registerDate,
        };

        if (this.#rev) {
            doc._rev = this.#rev;
        }

        return doc;
    }


    // STATIC METHODS
    static fromCouchDB(couchDoc) {
        if (!couchDoc || couchDoc.type !== 'account') {
            throw new Error('Invalid document matches with Account model.');
        }

        return new Account(couchDoc);
    }
}
