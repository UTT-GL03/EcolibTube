import Account from '@/models/Account';


class AccountService {
    // FIELDS
    #dbUrl;
    #auth;


    // CONSTRUCTOR
    constructor(url, port, user, password) {
        this.#dbUrl = `${url}:${port}/ecolibtube`;
        this.#auth = {
            username: user,
            password: password
        };
    }


    // PRIVATE METHODS
    #buildHeaders() {
        const headers = {
            'Content-Type': 'application/json',
            Accept: 'application/json'
        };

        if (this.#auth?.username && this.#auth?.password) {
            const credentials = btoa(`${this.#auth.username}:${this.#auth.password}`);
            headers.Authorization = `Basic ${credentials}`;
        }

        return headers;
    }


    // SERVICE METHODS
    /**
     * Get existing account by id
     * 
     * @param {string} id - example: "account:550e8400-..."
     * 
     * @returns {Promise<Account|null>} null if no account associated with given id
     */
    getById(id) {
        const encodedId = encodeURIComponent(id);
        
        return fetch(`${this.#dbUrl}/${encodedId}`, {
            method: 'GET',
            headers: this.#buildHeaders()

        }).then(response => {
            if (response.status === 404) {
                return null;
            }

            if (!response.ok) {
                throw new Error(`CouchDB error : (${response.status}), to get account : ${id}`);
            }

            return response.json();
        }).then(data => {
            if (!data) return null;
            return Account.fromCouchDB(data);
        });
    }


    /**
     * Get an existing account by pseudo
     * 
     * @param {string} pseudo
     * 
     * @returns {Promise<Account|null>} null if no account associated with given pseudo
     */
    getByCreator(pseudo) {
        return fetch(`${this.#dbUrl}/_find`, {
            method: 'POST',
            headers: this.#buildHeaders(),
            body: JSON.stringify({
                selector: {
                    type: 'account',
                    pseudo: pseudo.trim()
                },
                limit: 1
            })

        }).then(response => {
            if (!response.ok) {
                throw new Error(`CouchDB error : (${response.status}), to get account : ${pseudo}`);
            }

            return response.json();

        }).then(data => {
            if (!data.docs || data.docs.length === 0) {
                return null;
            }

            return Account.fromCouchDB(data.docs[0]);
        });
    }


    /**
     * get all existing accounts
     * 
     * @returns {Promise<Account[]>}
     */
    getAll() {
         return fetch(`${this.#dbUrl}/_find`, {
            method: 'POST',
            headers: this.#buildHeaders(),
            body: JSON.stringify({selector: { type: { "$eq": "account" } }})

        }).then(response => {
            if (!response.ok) {
                throw new Error(`CouchDB error : (${response.status}), to get all accounts`);
            }

            return response.json();
        }).then(data => data.docs.map(row => Account.fromCouchDB(row.doc)));
    }


    /**
     * get all existing accounts with pagination design pattern
     * 
     * @param {string} bookmark - the token to identify which current page we are
     * @param {int} limit - the number of elements per page
     * 
     * @returns {Promise<Account[]>}
     */
    getAllPagination(bookmark = "", limit = 10) {
        return fetch(`${this.#dbUrl}/_find`, {
            method: 'POST',
            headers: this.#buildHeaders(),
            body: JSON.stringify({
                selector: { type: { "$eq": "account" } },
                bookmark: bookmark,
                limit: limit
            })

        }).then(response => {
            if (!response.ok) {
                throw new Error(`CouchDB error : (${response.status}), to get all accounts`);
            }
            return response.json();

        }).then(data => {
            return {
                bookmark: data.bookmark,
                accounts: data.docs.map(row => Account.fromCouchDB(row))
            };
        });
    }


    /**
     * Create or Update an account
     * 
     * @param {Account} account
     * 
     * @returns {Promise<Account>} - the account instance updated (with correct rev)
     */
    save(account) {
        if (!(account instanceof Account)) {
            throw new Error('The parameter must be an instance of Account model');
        }

        const encodedId = encodeURIComponent(account.id);

        return fetch(`${this.#dbUrl}/${encodedId}`, {
            method: 'PUT',
            headers: this.#buildHeaders(),
            body: JSON.stringify(account.toJSON())

        }).then(response => response.json().then(result => {
            if (!response.ok || !result.ok) {
                throw new Error(`CouchDB error : ${result.reason}`);
            }

            // Update (_rev) couchDB attribute to the instance
            account.rev = result.rev;
            return account;
        }));
    }

    /**
     * Delete an existing account in the database
     * 
     * @param {Account} account
     * 
     * @returns {Promise<boolean>}
     */
    delete(account) {
        if (!(account instanceof Account) || !account.rev) {
            throw new Error('An Account model instance with a valid _rev is required.');
        }

        const encodedId = encodeURIComponent(account.id);

        return fetch(`${this.#dbUrl}/${encodedId}?rev=${encodeURIComponent(account.rev)}`, {
            method: 'DELETE',
            headers: this.#buildHeaders()

        }).then(response => {
            if (!response.ok) {
                throw new Error(`CouchDB error to delete account : (${response.status})`);
            }

            return true;
        });
    }
}


// Export default instance
export const accountService = new AccountService(
    import.meta.env.VITE_DB_URL,
    import.meta.env.VITE_DB_PORT,
    import.meta.env.VITE_DB_USER,
    import.meta.env.VITE_DB_PASSWORD,
);
