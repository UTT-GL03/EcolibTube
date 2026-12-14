import styles from './VideoView.module.css';

import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

import { accountService, commentService, videoService } from '@/services';
import { getRandomVideoURL } from '@/services/mediaService';
import VideoDescritpion from '@/components/VideoDescription';
import CommentCard from '@/components/CommentCard';


function VideoView() {
    // FIELDS
    const { id } = useParams();
    const [video, setVideo] = useState({});
    const [videoCreator, setVideoCreator] = useState({});

    const COMMENTS_LOADED_PER_PAGE = 4;
    const [comments, setComments] = useState([]);
    const [commentBookmark, setCommentBookmark] = useState("");


    // FUNCTIONS
    function addCommentPage() {
        if (commentBookmark === "END") return;

        commentService.getAllPagination(id, commentBookmark, COMMENTS_LOADED_PER_PAGE).then(page => {
            setComments(prev => [...prev, ...page.comments]);

            if (page.comments.length < COMMENTS_LOADED_PER_PAGE || commentBookmark === page.bookmark) {
                setCommentBookmark("END");
            } else {
                setCommentBookmark(page.bookmark);
            }
        });
    }


    // HOOKS
    useEffect(() => {
        videoService.getById(id).then(videoFetched => {
            setVideo(videoFetched);

            accountService.getById(videoFetched.creator).then(account => setVideoCreator(account));

            commentService.getAllPagination(id, commentBookmark, COMMENTS_LOADED_PER_PAGE).then(page => {
                if (page.comments.length < COMMENTS_LOADED_PER_PAGE) {
                    setCommentBookmark("END");
                } else {
                    setComments(page.comments);
                    setCommentBookmark(page.bookmark);
                }
            });
        });
    }, []);


    // RENDER
    return <main className={styles.viewContainer}>
        <video className={styles.videoPlayer} controls><source src={getRandomVideoURL()} type='video/mp4'></source></video>

        <VideoDescritpion video={video} creator={videoCreator} />

        <h2 className={styles.commentsTitle}>
            {comments.length > 0 ? ("Video Comments") : ("No comment posted on this video")}
        </h2>

        <ul className={styles.commentsList}>
            {comments.map(comment => (
                <CommentCard key={comment.id} comment={comment}/>
            ))}

            {commentBookmark !== "END" && (
                <button className={styles.loadMoreBtn} onClick={addCommentPage}>Load More Comments</button>
            )}
        </ul>
    </main>
}

export default VideoView
