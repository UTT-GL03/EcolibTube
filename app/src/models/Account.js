export default class Account {
    // FIELDS
    #id;
    #rev;
    #type;
    #pseudo;
    #registerDate;
    #followedCreators;
    static GLOBAL_ACCOUNT_ID = "account:2714ca46-b347-44ff-9719-a0b13efa7368";


    // CONSTRUCTOR
    constructor({ _id, _rev, pseudo, register_date, followed_creators } = {}) {
        this.#id = _id || `account:${crypto.randomUUID()}`;
        this.#rev = _rev || undefined;
        this.#type = 'account';

        this.pseudo = pseudo;
        this.#registerDate = register_date || new Date().toISOString();
        this.#followedCreators = followed_creators;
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

    get followedCreators() {
        return [...this.#followedCreators]; 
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
    subscribeNewCreator(newCreator) {
        return this.#followedCreators.push(newCreator);
    }

    toJSON() {
        const doc = {
            _id: this.#id,
            type: this.#type,
            pseudo: this.#pseudo,
            register_date: this.#registerDate,
            followed_creators: this.#followedCreators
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
