import { Manga } from "../types/Manga";
import { useState } from "react";
import { searchManga } from "../api/MangaAPI";
import "./Search.css"
import { addReview, getReviews } from "../api/ReviewAPI";
import { useEffect } from "react";
import { Review } from "../../shared-types/Review";
import { User } from "firebase/auth";

type SearchProps = {
    user: User | null | undefined
}
const Search = ({ user }: SearchProps) => {

    type errors = string | null
    const start: errors = null
    const mangas: Manga[] = []
    const[search,updateSearch] = useState("")
    const[results,updateResults] = useState(mangas)
    const[loading,updateLoading] = useState(false)
    const[error,updateError] =  useState<errors>(start)
    const[manga,updateManga] = useState<Manga | null>(null)
    const[reviews,updateReviews] = useState<Review[] | null>(null)
    const[reviewTitle,updateReviewTitle] = useState("")
    const[reviewContent,updateReviewContent] = useState("")
    const[stars,updateStars] = useState<1 | 2 | 3| 4| 5 | null>(null)
    const[showReviewForm,updateShowReviewForm] = useState(false)



    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    
    console.log({
    user,
    manga,
    stars,
    reviewTitle,
    reviewContent
});

    if (!user || !manga || stars === null || !reviewTitle.trim() || !reviewContent.trim()) {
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
    } catch (error) {
        console.error("Failed to submit review:", error);
    }
}


    //Display new manga everytime a manga is clicked
    useEffect( () => { 
        async function review() {
            if(manga == null){updateReviews(null)}
            else(updateReviews(await getReviews(manga.mal_id)))
        } review()
    }  , [manga])

    //Search feature
    async function handleSearch () {
        updateError(null)
        if(search.trim() == ""){return}
        updateLoading(true)
        updateResults([])
        try {
            const list = await searchManga(search)
            updateResults(list)
        }
        catch (error) {
            if (error instanceof Error) {
                updateError(error.message)

              }

            else 
            {
            updateError(String(error))

            }
        }
        finally {
        updateLoading(false)
            }
    }


return (
    <div className="search-page">

        <h1 className="search-title">Find a Manga!</h1>

        <input
            className="search-input"
            type="text"
            id="query"
            placeholder="Search for Manga"
            value={search}
            onChange={(s) => updateSearch(s.target.value)}
        />

        <button
            className="search-button"
            type="button"
            onClick={() => handleSearch()}
        >
            Search
        </button>

        <p className="search-status">
            {loading ? "Loading..." : null}
            <br />
            {error !== null ? error : null}
        </p>

        <div className="manga-grid">
            {results.map((manga) => (
                <div
                    className="manga-card"
                    key={manga.mal_id}
                    onClick={() => updateManga(manga)}
                >
                    <h3 className="manga-title">{manga.title}</h3>
                    <img
                        className="manga-image"
                        src={
                            manga.images.webp.large_image_url ??
                            "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Iconoir_remove-media-image.svg/960px-Iconoir_remove-media-image.svg.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
                        }
                        alt={manga.title}
                    />
                </div>
            ))}
        </div>

        {manga !== null && (
    <div className="manga-details-overlay">
        <div className="manga-details">
                <button
                    className="close-manga-details"
                    type="button"
                    onClick={() => updateManga(null)}>
                    X
                </button>
                <h2>{manga.title}</h2>

                <img
                    src={manga.images.webp.image_url ?? "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Iconoir_remove-media-image.svg/960px-Iconoir_remove-media-image.svg.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"}
                    alt={manga.title}
                />

                <h2>Reviews</h2>

                {reviews?.map((review) => (
                    <div key={review.id} className="review-card">
                        <h3>{review.title}</h3>
                        <p>By: {review.username}</p>
                        <p>{review.content}</p>
                        <p>Rating: {review.stars}/5</p>
                    </div>
                ))}

                <button
                    type="button"
                    onClick={() => updateShowReviewForm(true)}
                >
                    Write a Review
                </button>

                {showReviewForm && (
                    <div
                        className="review-overlay"
                        onClick={() => updateShowReviewForm(false)}
                    >
                        <div
                            className="review-modal"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                className="close-modal"
                                type="button"
                                onClick={() => updateShowReviewForm(false)}
                            >
                                ×
                            </button>

                            <form onSubmit={handleSubmit}>
                                <h3>New Review</h3>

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
                                    Submit Review
                                </button>
                            </form>
                        </div>
                    </div>
                )}
                        </div>
        </div>
)}

    </div>
)}

export default Search