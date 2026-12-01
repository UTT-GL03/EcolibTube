export default class Account {
    // FIELDS
    #id;
    #rev;
    #type;
    #pseudo;
    #registerDate;


    // CONSTRUCTOR
    constructor({ _id, _rev, pseudo, register_date } = {}) {
    this.#id = _id || `account:${Account.generateGuid()}`;
    this.#rev = _rev || undefined;
    this.#type = 'account';

    // Passe par le setter pour appliquer la validation dès la création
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
    static generateGuid() {
        if (typeof crypto !== 'undefined' && crypto.randomUUID) {
            return crypto.randomUUID();
        }

        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
            const r = (Math.random() * 16) | 0;
            const v = c === 'x' ? r : (r & 0x3) | 0x8;
            return v.toString(16);
        });
    }

    static fromCouchDB(couchDoc) {
        if (!couchDoc || couchDoc.type !== 'account') {
            throw new Error('Invalid document matches with Account model.');
        }

        return new Account(couchDoc);
    }
}
