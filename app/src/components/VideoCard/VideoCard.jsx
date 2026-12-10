import styles from './VideoCard.module.css';

import { memo, useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";

import { accountService } from '@/services';
import { getRandomVideoScreenshot, getRandomCreatorPP } from '@/services/mediaService';


/**
 * Component to create a Video card, composed by a video screenshot and some data like title, create, views
 * 
 * @param {string} idVideo The identifier of the video in the database 
 * 
 * @returns {JSX.Element}
 */
function VideoCard({video}) {
    // FIELDS
    const navigate = useNavigate();
    const [videoCreatorPseudo, setVideoCreatorPseudo] = useState();


    // FUNCTIONS
    function formatViews(views) {
        if (views >= 1000000) {
            return (views / 1000000).toFixed(2) + 'M';
        } else if (views >= 1000) {
            return (views / 1000).toFixed(2) + 'K';
        }

        return views;
    }

    function goToVideo() {
        navigate(`/video/${video.id}`);
    }


    // HOOKS
    useEffect(() => {
        accountService.getById(video.creator).then(account => setVideoCreatorPseudo(account.pseudo));
    }, []);


    // RENDER
    return <figure className={styles.videoCard} onClick={goToVideo}>
        <img className={styles.videoScreenshot} src={getRandomVideoScreenshot()} alt="Video thumbnail"/>

        <figcaption className={styles.videoCaption}>
            <img className={styles.creatorPhotoProfil} src={getRandomCreatorPP()} alt="Profile picture of the video creator"/>

            <div className={styles.videoInfoDesc}>
                <h4 className={styles.videoTitle}>{video.title}</h4>
                <span className={styles.creatorName}>{videoCreatorPseudo}</span>
                <span className={styles.videoViews}>&#x1F441; {formatViews(video.views)}</span>
            </div>
        </figcaption>
    </figure>
}

export default memo(VideoCard);
