import { memo, useEffect, useState } from 'react';
import styles from './CommentCard.module.css';

import { getRandomCreatorPP } from '@/services/mediaService';
import { accountService } from '@/services';


function CommentCard({comment}) {
    // FIELDS
    const [creator, setCreator] = useState({});


    // HOOKS
    useEffect(() => {
        accountService.getById(comment.creator).then(creatorFetched => setCreator(creatorFetched));
    }, []);

    // RENDER
    if (comment.content.length <= 560) {
        return <li className={styles.cardContainer}>
            <figure className={styles.creatorInfoContainer}>
                <img className={styles.creatorPP} src={getRandomCreatorPP()} alt="creator of this comment photo profil"/>
                <figcaption className={styles.creatorName}>{creator.pseudo}</figcaption>
            </figure>

            <p className={styles.commentText}>{comment.content}</p>
        </li>
    }

    return <details className={styles.cardContainer}>
        <summary className={styles.summaryContainer}>
            <img className={styles.creatorPP} src={getRandomCreatorPP()} alt="creator of this comment photo profil"/>
            <span className={styles.creatorName}>{creator.pseudo}</span>

            <p className={styles.commentTextSummary}>{comment.content.slice(0, 560)} ...</p>
        </summary>

        <p className={styles.commentText}>{comment.content}</p>
    </details>
}


export default memo(CommentCard);
