import Comment from '@/models/Comment';


class CommentService {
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
     * Get existing comment by id
     * 
     * @param {string} id - example: "comment:7e58df30-..."
     * 
     * @returns {Promise<Comment|null>} null if no comment associated with given id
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
                throw new Error(`CouchDB error : (${response.status}), to get comment : ${id}`);
            }

            return response.json();
        }).then(data => {
            if (!data) return null;
            return Comment.fromCouchDB(data);
        });
    }


    /**
     * Get all existing comments for a specific video
     * 
     * @param {Video|string} videoId
     * 
     * @returns {Promise<Comment[]>}
     */
    getAll(videoId) {
        return fetch(`${this.#dbUrl}/_find`, {
            method: 'POST',
            headers: this.#buildHeaders(),
            body: JSON.stringify({
                selector: {
                    type: { "$eq": "comment" },
                    video: { "$eq": videoId }
                }
            })

        }).then(response => {
            if (!response.ok) {
                throw new Error(`CouchDB error : (${response.status}), to get all comments for video : ${videoId}`);
            }

            return response.json();
        }).then(data => {
            return data.docs.map(doc => Comment.fromCouchDB(doc));
        });
    }


    /**
     * Get all existing comments for a specific video with pagination
     * 
     * @param {Video|string} video - Video model instance or video ID
     * @param {string} bookmark - the token to identify which current page we are
     * @param {number} limit - the number of elements per page
     * 
     * @returns {Promise<{bookmark: string, comments: Comment[]}>}
     */
    getAllPagination(videoId, bookmark = "", limit = 10) {
        return fetch(`${this.#dbUrl}/_find`, {
            method: 'POST',
            headers: this.#buildHeaders(),
            body: JSON.stringify({
                selector: {
                    type: { "$eq": "comment" },
                    video: { "$eq": videoId },
                    parent: { "$eq": null}
                },
                bookmark: bookmark,
                limit: limit
            })

        }).then(response => {
            if (!response.ok) {
                throw new Error(`CouchDB error : (${response.status}), to get paginated comments for video : ${videoId}`);
            }
            return response.json();

        }).then(data => {
            return {
                bookmark: data.bookmark,
                comments: data.docs.map(doc => Comment.fromCouchDB(doc))
            };
        });
    }


    /**
     * Get all replies for a specific parent comment
     * 
     * @param {Comment|string} parentId - Comment instance or comment ID
     * 
     * @returns {Promise<Comment[]>}
     */
    getReplies(parentId) {
        return fetch(`${this.#dbUrl}/_find`, {
            method: 'POST',
            headers: this.#buildHeaders(),
            body: JSON.stringify({
                selector: {
                    type: { "$eq": "comment" },
                    parent: { "$eq": parentId }
                }
            })

        }).then(response => {
            if (!response.ok) {
                throw new Error(`CouchDB error : (${response.status}), to get replies for comment : ${parentId}`);
            }
            return response.json();

        }).then(data => {
            return data.docs.map(doc => Comment.fromCouchDB(doc));
        });
    }


    /**
     * Create or Update a comment
     * 
     * @param {Comment} comment
     * 
     * @returns {Promise<Comment>} - the comment instance updated (with correct rev)
     */
    save(comment) {
        if (!(comment instanceof Comment)) {
            throw new Error('The parameter must be an instance of Comment model');
        }

        const encodedId = encodeURIComponent(comment.id);

        return fetch(`${this.#dbUrl}/${encodedId}`, {
            method: 'PUT',
            headers: this.#buildHeaders(),
            body: JSON.stringify(comment.toJSON())

        }).then(response => response.json().then(result => {
            if (!response.ok || !result.ok) {
                throw new Error(`CouchDB error : ${result.reason}`);
            }

            comment.rev = result.rev;
            return comment;
        }));
    }


    /**
     * Delete an existing comment in the database
     * 
     * @param {Comment} comment
     * 
     * @returns {Promise<boolean>}
     */
    delete(comment) {
        if (!(comment instanceof Comment) || !comment.rev) {
            throw new Error('A Comment model instance with a valid _rev is required.');
        }

        const encodedId = encodeURIComponent(comment.id);

        return fetch(`${this.#dbUrl}/${encodedId}?rev=${encodeURIComponent(comment.rev)}`, {
            method: 'DELETE',
            headers: this.#buildHeaders()

        }).then(response => {
            if (!response.ok) {
                throw new Error(`CouchDB error to delete comment : (${response.status})`);
            }

            return true;
        });
    }
}


// Export default instance
export const commentService = new CommentService(
    import.meta.env.VITE_DB_URL,
    import.meta.env.VITE_DB_PORT,
    import.meta.env.VITE_DB_USER,
    import.meta.env.VITE_DB_PASSWORD,
);
