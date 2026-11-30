
import { useEffect, useState } from "react";
import "./Profile.css";

import { UserProfile } from "../../shared-types/Review";
import { useAuth } from "../auth/AuthUserProvider";
import {
    fetchUserProfile,
    updateUserProfileUsername,
    updateUserProfilePicture
} from "../../server/firebaseUtils";
import { getManga } from "../api/MangaAPI";
import { getReviewsByUser } from "../api/ReviewAPI";
import { Manga } from "../types/Manga";
import { Review } from "../../shared-types/Review";
import MangaDetails from "../components/MangaDetails";


const DEFAULT_PFP = "https://static.vecteezy.com/system/resources/thumbnails/002/534/006/small_2x/social-media-chatting-online-blank-profile-picture-head-and-body-icon-people-standing-icon-grey-background-free-vector.jpg";

const DEFAULT_MANGA_IMAGE = "https://static.thenounproject.com/png/1554489-200.png";

const Profile = () => {
    const { user } = useAuth();

    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [favorites, setFavorites] = useState<Manga[]>([]);
    const [topManga, setTopManga] = useState<Manga | null>(null);
    const [reviews, setReviews] = useState<Review[]>([]);

    const [isEditing, setIsEditing] = useState(false);
    const [editUsername, setEditUsername] = useState("");
    const [editPfp, setEditPfp] = useState("");
    
    const[manga,updateManga] = useState<Manga | null>(null)


    useEffect(() => {
        const loadProfile = async () => {
            if (!user) return;

            const profile = await fetchUserProfile(user.uid);

            if (!profile) {
                setUserProfile(null);
                return;
            }

            setUserProfile(profile);

            const favoriteManga: Manga[] = [];

            for (const id of profile.favorites) {
                try {
                    const manga = await getManga(Number(id));
                    favoriteManga.push(manga);

                    await new Promise(resolve => setTimeout(resolve, 1000));
                } catch (error) {
                    console.log("Could not load favorite manga:", id);
                }
            }

setFavorites(favoriteManga);

            if (profile.topManga) {
    console.log("Top Manga ID:", profile.topManga);

    const manga = await getManga(Number(profile.topManga));

    console.log("Top Manga returned by API:", manga);

    setTopManga(manga);
}else {
                setTopManga(null);
            }

            const userReviews = await getReviewsByUser(user.uid);
            setReviews(userReviews);
        };

        loadProfile();
    }, [user]);

    const handleEdit = () => {
        if (!userProfile) return;

        setEditUsername(userProfile.username);
        setEditPfp(userProfile.pfp ?? "");
        setIsEditing(true);
    };

    const handleSave = async () => {
        if (!user || !userProfile) return;

        if (!editUsername.trim() || !editPfp.trim()) {
            alert("Please enter a username and profile picture URL.");
            return;
        }

        const usernameUpdated = await updateUserProfileUsername(
            editUsername.trim(),
            user.uid
        );

        const pfpUpdated = await updateUserProfilePicture(
            editPfp.trim(),
            user.uid
        );

        if (usernameUpdated && pfpUpdated) {
            setUserProfile({
                ...userProfile,
                username: editUsername.trim(),
                pfp: editPfp.trim()
            });

            setIsEditing(false);
        } else {
            alert("Something went wrong updating your profile.");
        }
    };

    if (!user) {
        return <div className="profile-page">Please sign in to view your profile.</div>;
    }

    if (!userProfile) {
        return <div className="profile-page">Loading profile...</div>;
    }

    return (
        <div className="profile-page">
            <h1>Profile</h1>

            <div className="profile-header">
                <div className="profile-identity">
                    <img
                        className="profile-pfp"
                        src={userProfile.pfp || DEFAULT_PFP}
                    />

                    <h2>{userProfile.username}</h2>

                    {!isEditing && (
                        <button onClick={handleEdit}>
                            Edit Profile
                        </button>
                    )}

                    {isEditing && (
                        <div className="profile-edit-form">
                            <h3>Edit Profile</h3>

                            <label>Username</label>
                            <input
                                type="text"
                                value={editUsername}
                                onChange={(e) => setEditUsername(e.target.value)}
                            />

                            <label>Profile Picture URL</label>
                            <input
                                type="url"
                                value={editPfp}
                                onChange={(e) => setEditPfp(e.target.value)}
                            />

                            <button onClick={handleSave}>
                                Save Changes
                            </button>

                            <button onClick={() => setIsEditing(false)}>
                                Cancel
                            </button>
                        </div>
                    )}
                </div>

                <div
                className="profile-top-manga"
                onClick={() => {
                    if (topManga) {
                        updateManga(topManga);
                    }
                }}
            >
                    Top Manga: {topManga ? topManga.title : "This user has not selected a top manga"}
                    <img
                        src={topManga?.images.webp.image_url ?? DEFAULT_MANGA_IMAGE}
                    />
                
                </div>
            </div>

            <div className="profile-content">
                <div className="profile-favorites">
                    Favorites:
                    <div className="favorites-row">
                        {favorites.map((manga) => (
                    <div
                    className="favorite-card"
                    key={manga.mal_id}
                    onClick={() => updateManga(manga)}
                >
                                <h2>{manga.title}</h2>
                                <img
                                    src={manga.images.webp.image_url ?? DEFAULT_MANGA_IMAGE}
                                />
                            </div>
                        ))}

                    </div>
                </div>
            </div>

            <div className="profile-posts">
                <div className="profile-post-column">
                    Reviews:
                    {reviews.map((review) => (
                        <div className="post-card" key={review.id}>
                            <h2>{review.title}<br />{review.datePosted}</h2>
                            <h3>Stars: {review.stars} / 5<br />{review.content}</h3>
                        </div>
                    ))}
                </div>
            </div>
        {manga !== null && (
    <MangaDetails
        manga={manga}
        user={user}
        onClose={() => updateManga(null)}
    />
)}
        </div>
    );
};

export default Profile;
