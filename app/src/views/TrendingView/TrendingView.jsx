import styles from './TrendingView.module.css';

import { useEffect, useState } from 'react';

import { accountService, videoService } from '@/services';
import VideoCard from '@/components/VideoCard';
import { Account } from '@/models';


function TrendingView() {
    // FIELDS
    const VIDEOS_LOADED_PER_PAGE = 8;
    const [videos, setVideos] = useState([]);
    const [videoBookmark, setVideoBookmark] = useState("");


    // FUNCTIONS
    function addVideoPage() {
        if (videoBookmark === "END") return;

        videoService.getAllPagination(videoBookmark, VIDEOS_LOADED_PER_PAGE).then(page => {
            setVideos(prev => [...prev, ...page.videos]);

            if (page.videos.length < VIDEOS_LOADED_PER_PAGE || videoBookmark === page.bookmark) {
                setVideoBookmark("END");
            } else {
                setVideoBookmark(page.bookmark);
            }
        });
    }


    // HOOKS
    useEffect(() => {
        accountService.getById(Account.GLOBAL_ACCOUNT_ID).then(account => {
            console.log(account.followedCreators);
        });

        videoService.getAllPagination(videoBookmark, VIDEOS_LOADED_PER_PAGE).then(page => {
            setVideoBookmark(page.bookmark);
            setVideos(page.videos);
        });
    }, []);


    // RENDER
    return <main className={styles.viewContainer}>
        {videos.map(video => (
            <VideoCard key={video.id} video={video}/>
        ))}

        {videoBookmark !== "END" && (
            <button className={styles.loadMoreBtn} onClick={addVideoPage}>Load More Videos</button>
        )}
    </main>
}

export default TrendingView
