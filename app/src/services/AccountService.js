import Account from '@/models/Account';


class AccountService {
    // FIELDS
    #dbUrl;
    #auth;


    // CONSTRUCTOR
    constructor(url, port, user, password) {
        this.dbUrl = `${url}:${port}/ecolibtube`;
        this.auth = {
            username: user,
            password: password
        };
    }


    // PRIVATE METHODS
    #buildHeaders() {
        const headers = {
            'Content-Type': 'application/json',
            Accept: 'application/json',
        };

        if (this.auth?.username && this.auth?.password) {
            const credentials = btoa(`${this.auth.username}:${this.auth.password}`);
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
    async getById(id) {
        const encodedId = encodeURIComponent(id);
        
        fetch(`${this.dbUrl}/${encodedId}`, {
            method: 'GET',
            headers: this.#buildHeaders()

        }).then(response => {
            if (response.status === 404) {
                return null;
            }

            if (!response.ok) {
                throw new Error(`CouchDB error : (${response.status}), to get account : ${id}`);
            }

            return Account.fromCouchDB(response.json());
        });
    }


    /**
     * Get an existing account by pseudo
     * 
     * @param {string} pseudo
     * 
     * @returns {Promise<Account|null>} null if no account associated with given pseudo
     */
    async getByCreator(pseudo) {
        fetch(`${this.dbUrl}/_find`, {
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

            return response.json().then(data => {
                if (!data.docs || data.docs.length === 0) {
                    return null;
                }

                return Account.fromCouchDB(data.docs[0]);
            });
        });
    }


    /**
     * get all existing accounts
     * 
     * @returns {Promise<Account[]>}
     */
    async getAll() {
        const params = new URLSearchParams({
            include_docs: 'true',
            startkey: JSON.stringify('account:'),
            endkey: JSON.stringify('account:\ufff0'),
        });

        fetch(`${this.dbUrl}/_all_docs?${params}`, {
            method: 'GET',
            headers: this.#buildHeaders()

        }).then(response => {
            if (!response.ok) {
                throw new Error(`CouchDB error : (${response.status}), to get all accounts`);
            }

            return response.json().then(data => {
                data.rows
                  .filter(row => row.doc && row.doc.type === 'account')
                  .map(row => Account.fromCouchDB(row.doc));
            });
        });
    }


    /**
     * Create or Update an account
     * 
     * @param {Account} account
     * 
     * @returns {Promise<Account>} - the account instance updated (with correct rev)
     */
    async save(account) {
        if (!(account instanceof Account)) {
            throw new Error('The parameter must be an instance of Account model');
        }

        const encodedId = encodeURIComponent(account.id);

        fetch(`${this.dbUrl}/${encodedId}`, {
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
    async delete(account) {
        if (!(account instanceof Account) || !account.rev) {
            throw new Error('An Account model instance with a valid _rev is required.');
        }

        const encodedId = encodeURIComponent(account.id);

        fetch(`${this.dbUrl}/${encodedId}?rev=${encodeURIComponent(account.rev)}`, {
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
    import.meta.env.DB_URL,
    import.meta.env.DB_PORT,
    import.meta.env.DB_USERNAME,
    import.meta.env.DB_USER_PASSWORD
);
