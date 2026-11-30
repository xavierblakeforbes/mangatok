
import { useState,useEffect } from "react";
import { Manga } from "../types/Manga";
import { Review } from "../../shared-types/Review";
import { User } from "firebase/auth";
import { addReview,deleteReview,getReviews,updateReview } from "../api/ReviewAPI";
import "../pages/Search.css";
import { fetchUserProfile, updateProfileFavorites, updateProfileTopManga,deleteFromFavorites,removeProfileTopManga } from "../../server/firebaseUtils";

type MangaDetailsProps = {
    manga: Manga;
    user: User | null | undefined;
    onClose: () => void;
};

const MangaDetails = ({ manga, user, onClose }: MangaDetailsProps) => {
    
    const[reviews,updateReviews] = useState<Review[] | null>(null)
    const[reviewTitle,updateReviewTitle] = useState("")
    const[reviewContent,updateReviewContent] = useState("")
    const[stars,updateStars] = useState<1 | 2 | 3| 4| 5 | null>(null)
    const[showReviewForm,updateShowReviewForm] = useState(false)
    const[reviewUpdate,updateReviewUpdate] = useState(false)
    const[editingReview,updateEditingReview] = useState<Review | null>(null)
    const [reviewUsernames, setReviewUsernames] = useState<Record<string, string>>({});
    const [isFavorite, setIsFavorite] = useState(false);
    const [isTop,setisTop] = useState(false)

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!user || stars === null || !reviewTitle.trim() || !reviewContent.trim()) {
            return;
        }

        const now = new Date();

        const review: Review = {
            userId: user.uid,
            id: "pending",
            username: user.displayName ?? "Anonymous",
            mangaId: manga.mal_id,
            title: reviewTitle,
            content: reviewContent,
            stars: stars,
            datePosted: now.toLocaleDateString("en-CA")
        };

        try {
            await addReview(review);

            const updatedReviews = await getReviews(manga.mal_id);
            updateReviews(updatedReviews);

            updateReviewTitle("");
            updateReviewContent("");
            updateStars(null);
            updateShowReviewForm(false);
        } catch (error) {
            console.error("Failed to submit review:", error);
        }
    }

    useEffect(() => { 
        async function review() {
            updateReviews(await getReviews(manga.mal_id))
        }
        review()
    }, [manga])

    async function handleDelete(review: Review) {
        try {
            if(review.userId === user?.uid) {
                await deleteReview(review.id)
                const updatedReviews = await getReviews(manga.mal_id);
                updateReviews(updatedReviews);
            }
        } catch (error) {
            console.error("Failed to delete review", error)
        } 
    }

    function startUpdate(review: Review) {
        updateEditingReview(review);
        updateReviewTitle(review.title);
        updateReviewContent(review.content);
        updateStars(review.stars);
        updateReviewUpdate(true);
        updateShowReviewForm(true);
    }

    async function handleUpdate(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!editingReview || editingReview.userId !== user?.uid ||
            stars === null || !reviewContent.trim()) {
            return;
        }

        try {
            await updateReview(editingReview.id, reviewContent, stars);

            const updatedReviews = await getReviews(manga.mal_id);
            updateReviews(updatedReviews);

            updateReviewUpdate(false);
            updateEditingReview(null);
            updateReviewTitle("");
            updateReviewContent("");
            updateStars(null);
            updateShowReviewForm(false);
        } catch (error) {
            console.error("Failed to update review", error);
        }
    }

    useEffect(() => {
    const loadUsernames = async () => {
        if (!reviews) return;
        const userIds = [...new Set(reviews.map((review) => review.userId))];

        const usernames = await Promise.all(
            userIds.map(async (id) => {
                const profile = await fetchUserProfile(id);
                return [id, profile?.username ?? "Anonymous"] as const;
            })
        );

        setReviewUsernames(Object.fromEntries(usernames));
    };

    loadUsernames();
}, [reviews]);

    useEffect(() => {
    async function inFavorites() {
        setIsFavorite(false);

        if (!user) return;

        const profile = await fetchUserProfile(user.uid);

        if (!profile) return;

        setIsFavorite(profile.favorites.includes(String(manga.mal_id)));
    }

    inFavorites();
}, [manga, user]);

    useEffect(() => {
    async function checkTopManga() {
        setisTop(false);

        if (!user) return;

        const profile = await fetchUserProfile(user.uid);

        if (!profile) return;

        setisTop(profile.topManga === String(manga.mal_id));
    }

    checkTopManga();
}, [manga.mal_id, user]);


    return (
        
        <div className="manga-details-overlay">
            <div className="manga-details">
                <button
                    className="close-manga-details"
                    type="button"
                    onClick={onClose}
                >
                    X
                </button>

                <h2>{manga.title}</h2>

                <img
                    src={manga.images.webp.image_url ?? "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Iconoir_remove-media-image.svg/960px-Iconoir_remove-media-image.svg.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"}
                    alt={manga.title}
                />
                <button className="Favorites" type="button" onClick={async () => {
    if (!user) return;

    const success = isFavorite
        ? await deleteFromFavorites(manga.mal_id, user.uid)
        : await updateProfileFavorites(manga.mal_id, user.uid);

    if (success) {
        setIsFavorite(!isFavorite);
    }
}}> {isFavorite ? "♥" : "♡"} </button>
                <button className="Top" type="button" onClick={async () => {
    if (!user) return;

    const success = isTop
        ? await removeProfileTopManga(user.uid)
        : await updateProfileTopManga(manga.mal_id, user.uid);

    if (success) {
        setisTop(!isTop);
    }
}}> {isTop ? "Remove from Top" : "Make Top Manga"} </button>

                <h2>Reviews</h2>

                {reviews?.map((review) => (
                    <div key={review.id} className="review-card">
                        <h3>{review.title}</h3>
                        <p>By: {reviewUsernames[review.userId] ?? review.username}</p>
                        <p>{review.content}</p>
                        <p>Rating: {review.stars}/5</p>

                        {user?.uid === review.userId && (
                            <>
                                <button type="button" onClick={() => handleDelete(review)}>
                                    Delete
                                </button>

                                <button type="button" onClick={() => startUpdate(review)}>
                                    Update
                                </button>
                            </>
                        )}
                    </div>
                ))}

                <button
                    type="button"
                    onClick={() => {
                        updateReviewUpdate(false);
                        updateEditingReview(null);
                        updateReviewTitle("");
                        updateReviewContent("");
                        updateStars(null);
                        updateShowReviewForm(true);
                    }}
                >
                    Write a Review
                </button>

                {showReviewForm && (
                    <div
                        className="review-overlay"
                        onClick={() => {
                            updateShowReviewForm(false);
                            updateReviewUpdate(false);
                            updateEditingReview(null);
                        }}
                    >
                        <div
                            className="review-modal"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                className="close-modal"
                                type="button"
                                onClick={() => {
                                    updateShowReviewForm(false);
                                    updateReviewUpdate(false);
                                    updateEditingReview(null);
                                }}
                            >
                                ×
                            </button>

                            <form onSubmit={reviewUpdate ? handleUpdate : handleSubmit}>
                                <h3>{reviewUpdate ? "Update Review" : "New Review"}</h3>

                                <input
                                    id="title"
                                    type="text"
                                    name="title"
                                    placeholder="Review title"
                                    value={reviewTitle}
                                    onChange={(e) => updateReviewTitle(e.target.value)}
                                />

                                <textarea
                                    id="content"
                                    placeholder="Type your review here..."
                                    minLength={4}
                                    maxLength={200}
                                    value={reviewContent}
                                    onChange={(e) => updateReviewContent(e.target.value)}
                                />

                                <div className="star-rating">
                                    {[1, 2, 3, 4, 5].map((rating) => (
                                        <button
                                            key={rating}
                                            type="button"
                                            onClick={() => updateStars(rating as 1 | 2 | 3 | 4 | 5)}
                                            style={{
                                                color:
                                                    stars !== null && rating <= stars
                                                        ? "gold"
                                                        : "gray"
                                            }}
                                        >
                                            ★
                                        </button>
                                    ))}
                                </div>

                                <button type="submit">
                                    {reviewUpdate ? "Save Changes" : "Submit Review"}
                                </button>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default MangaDetails;
