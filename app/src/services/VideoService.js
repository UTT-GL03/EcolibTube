import Video from '@/models/Video';


class VideoService {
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
     * Get existing video by id
     * 
     * @param {string} id - example: "video:ec420c4a-..."
     * 
     * @returns {Promise<Video|null>} null if no video associated with given id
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
                throw new Error(`CouchDB error : (${response.status}), to get video : ${id}`);
            }

            return response.json();
        }).then(data => {
            if (!data) return null;
            return Video.fromCouchDB(data);
        });
    }


    /**
     * Get all existing videos created by a specific account
     * 
     * @param {string} creatorId - example: "account:6b725afc-..."
     * 
     * @returns {Promise<Video[]>}
     */
    getByCreator(creatorId) {
        return fetch(`${this.#dbUrl}/_find`, {
            method: 'POST',
            headers: this.#buildHeaders(),
            body: JSON.stringify({
                selector: {
                    type: 'video',
                    creator: creatorId.trim()
                }
            })

        }).then(response => {
            if (!response.ok) {
                throw new Error(`CouchDB error : (${response.status}), to get videos for creator : ${creatorId}`);
            }

            return response.json();

        }).then(data => {
            return data.docs.map(doc => Video.fromCouchDB(doc));
        });
    }


    /**
     * Get all existing videos
     * 
     * @returns {Promise<Video[]>}
     */
    getAll() {
        return fetch(`${this.#dbUrl}/_find`, {
            method: 'POST',
            headers: this.#buildHeaders(),
            body: JSON.stringify({
                selector: { type: { "$eq": "video" } }
            })

        }).then(response => {
            if (!response.ok) {
                throw new Error(`CouchDB error : (${response.status}), to get all videos`);
            }

            return response.json();
        }).then(data => {
            return data.docs.map(doc => Video.fromCouchDB(doc));
        });
    }


    /**
     * Get all existing videos with pagination design pattern
     * 
     * @param {string} bookmark - the token to identify which current page we are
     * @param {number} limit - the number of elements per page
     * 
     * @returns {Promise<{bookmark: string, videos: Video[]}>}
     */
    getAllPagination(bookmark = "", limit = 10) {
        return fetch(`${this.#dbUrl}/_find`, {
            method: 'POST',
            headers: this.#buildHeaders(),
            body: JSON.stringify({
                selector: { type: { "$eq": "video" } },
                bookmark: bookmark,
                limit: limit
            })

        }).then(response => {
            if (!response.ok) {
                throw new Error(`CouchDB error : (${response.status}), to get paginated videos`);
            }
            return response.json();

        }).then(data => {
            return {
                bookmark: data.bookmark,
                videos: data.docs.map(doc => Video.fromCouchDB(doc))
            };
        });
    }


    /**
     * Create or Update a video
     * 
     * @param {Video} video
     * 
     * @returns {Promise<Video>} - the video instance updated (with correct rev)
     */
    save(video) {
        if (!(video instanceof Video)) {
            throw new Error('The parameter must be an instance of Video model');
        }

        const encodedId = encodeURIComponent(video.id);

        // PUT est la méthode standard CouchDB pour créer/mettre à jour avec un _id connu
        return fetch(`${this.#dbUrl}/${encodedId}`, {
            method: 'PUT',
            headers: this.#buildHeaders(),
            body: JSON.stringify(video.toJSON())

        }).then(response => response.json().then(result => {
            if (!response.ok || !result.ok) {
                throw new Error(`CouchDB error : ${result.reason}`);
            }

            // Update (_rev) couchDB attribute to the instance
            video.rev = result.rev;
            return video;
        }));
    }


    /**
     * Delete an existing video in the database
     * 
     * @param {Video} video
     * 
     * @returns {Promise<boolean>}
     */
    delete(video) {
        if (!(video instanceof Video) || !video.rev) {
            throw new Error('A Video model instance with a valid _rev is required.');
        }

        const encodedId = encodeURIComponent(video.id);

        return fetch(`${this.#dbUrl}/${encodedId}?rev=${encodeURIComponent(video.rev)}`, {
            method: 'DELETE',
            headers: this.#buildHeaders()

        }).then(response => {
            if (!response.ok) {
                throw new Error(`CouchDB error to delete video : (${response.status})`);
            }

            return true;
        });
    }
}


// Export default instance
export const videoService = new VideoService(
    import.meta.env.VITE_DB_URL,
    import.meta.env.VITE_DB_PORT,
    import.meta.env.VITE_DB_USER,
    import.meta.env.VITE_DB_PASSWORD,
);
