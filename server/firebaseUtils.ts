import { addDoc, collection, getDocs, query, where, deleteDoc,doc, updateDoc} from "firebase/firestore";
import { Review } from "../shared-types/Review";
import { db } from "./firebase";
import { UserProfile } from "../shared-types/Review";
import { User } from "firebase/auth";
//Add review to database
export const addReviewToDB = async (review : Review): Promise<string | null> => {
  try {
    const reviews = collection(db, "Reviews");
    const docRef = await addDoc(reviews, review);
    return docRef.id;
  } catch (error) {
    console.error("Error adding review to DB:", error);
    return null;
  }
};

//Fetches reviews for a certain manga id
export const fetchReviews = async (mangaId: number): Promise<Review[]> => {
  try {
    const reviews = collection(db, "Reviews");
    const reviewsQuery = query(reviews, where("mangaId", "==", mangaId));
    const querySnapshot = await getDocs(reviewsQuery);

    return querySnapshot.docs.map((doc) => ({
      ...doc.data(),
      id: doc.id,
    })) as Review[];

  } catch (error) {
    console.error("Error fetching reviews:", error);
    return [];
  }
};

//Deletes a certain review 
export const deleteReviewFromDB = async (id : string) : Promise<boolean> => {
    try {
    const review = doc(db, "Reviews", id )
    await deleteDoc(review);
    return true;
  } catch (e) {
    console.error("Error deleting review from database:", e);
    return false;
  }
}

//Updates a certain review 
export const updateReviewFromDB = async(id: string, text: string, rating : 1 | 2 | 3 | 4 | 5 ) : Promise<boolean> => {

    try {
        const review = doc(db,"Reviews",id)
        await updateDoc(review, {content : text,
            stars : rating
        })
        return true;

    } catch (e) {
        console.error("Error updating review from database: ",e)
        return false;
    }
}

// Fetches a user profile
export const fetchUserProfile = async (id: string): Promise<UserProfile | null> => {
  try {
    const profile = collection(db, "userProfiles");
    const profileQuery = query(profile, where("userID", "==", id));
    const querySnapshot = await getDocs(profileQuery);

    if (querySnapshot.empty) {
      return null;
    }

    return querySnapshot.docs[0].data() as UserProfile;

  } catch (error) {
    console.error("Error fetching user profile:", error);
    return null;
  }
};

//Update a profile's username 
export const updateUserProfileUsername = async (username: string, id: string): Promise<boolean> => {
    try {
        const profile = collection(db, "userProfiles");
        const profileQuery = query(profile, where("userID", "==", id));
        const querySnapshot = await getDocs(profileQuery);

        if (querySnapshot.empty) {
            return false;
        }

        const profileDoc = querySnapshot.docs[0];

        await updateDoc(profileDoc.ref, { username: username });

        return true;

    } catch (e) {
        console.error("Error updating username from database: ", e);
        return false;
    }
};

//Update a profile's picture
export const updateUserProfilePicture = async (pfp: string, id: string): Promise<boolean> => {
    try {
        const profile = collection(db, "userProfiles");
        const profileQuery = query(profile, where("userID", "==", id));
        const querySnapshot = await getDocs(profileQuery);

        if (querySnapshot.empty) {
            return false;
        }

        const profileDoc = querySnapshot.docs[0];

        await updateDoc(profileDoc.ref, { pfp: pfp });

        return true;

    } catch (e) {
        console.error("Error updating profile pic from database: ", e);
        return false;
    }
};

//Update a profile's favorites
export const updateProfileFavorites = async (key: number, id: string): Promise<boolean> => {
    try {
        const profile = collection(db, "userProfiles");
        const profileQuery = query(profile, where("userID", "==", id));
        const querySnapshot = await getDocs(profileQuery);

        if (querySnapshot.empty) {
            return false;
        }

        const profileDoc = querySnapshot.docs[0];

        const userProfile = await fetchUserProfile(id);

        if (!userProfile) {
            return false;
        }

        if (userProfile.favorites.includes(String(key))) {
            return true;
        }

        await updateDoc(profileDoc.ref, {
            favorites: [...userProfile.favorites, String(key)]
        });

        return true;

    } catch (e) {
        console.error("Error updating favorites from database: ", e);
        return false;
    }
};

// Delete a manga from a profile's favorites
export const deleteFromFavorites = async (key: number, id: string): Promise<boolean> => {
    try {
        const profile = collection(db, "userProfiles");
        const profileQuery = query(profile, where("userID", "==", id));
        const querySnapshot = await getDocs(profileQuery);

        if (querySnapshot.empty) {
            return false;
        }

        const profileDoc = querySnapshot.docs[0];

        const userProfile = await fetchUserProfile(id);

        if (!userProfile) {
            return false;
        }

        if (!userProfile.favorites.includes(String(key))) {
            return true;
        }

        await updateDoc(profileDoc.ref, {
            favorites: userProfile.favorites.filter((manga) => manga !== String(key))
        });

        return true;

    } catch (e) {
        console.error("Error deleting favorite from database: ", e);
        return false;
    }
};

//Update a profile's top Manga
export const updateProfileTopManga = async (key: number, id: string): Promise<boolean> => {
    try {
        const profile = collection(db, "userProfiles");
        const profileQuery = query(profile, where("userID", "==", id));
        const querySnapshot = await getDocs(profileQuery);

        if (querySnapshot.empty) {
            return false;
        }

        const profileDoc = querySnapshot.docs[0];

        const userProfile = await fetchUserProfile(id);

        if (!userProfile) {
            return false;
        }
        await updateDoc(profileDoc.ref, {
            topManga: String(key)
        });

        return true;

    } catch (e) {
        console.error("Error updating top Manga from database: ", e);
        return false;
    }
};

//Remove a profile's top Manga 
export const removeProfileTopManga = async (id: string): Promise<boolean> => {
    try {
        const profile = collection(db, "userProfiles");
        const profileQuery = query(profile, where("userID", "==", id));
        const querySnapshot = await getDocs(profileQuery);

        if (querySnapshot.empty) {
            return false;
        }

        const profileDoc = querySnapshot.docs[0];

        const userProfile = await fetchUserProfile(id);

        if (!userProfile) {
            return false;
        }
        await updateDoc(profileDoc.ref, {
            topManga: null
        });

        return true;

    } catch (e) {
        console.error("Error removing top Manga from database: ", e);
        return false;
    }
};


//Create a user Profile
export const addProfiletoDB = async (user : User): Promise<string | null> => {

  try {
    if(await fetchUserProfile(user.uid) !== null){return null}
    const profiles = collection(db, "userProfiles");
    const docRef = await addDoc(profiles, {favorites : [], pfp : user.photoURL
      ,topManga : null, userID : user.uid, username : user.email 
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding profile to DB:", error);
    return null;
  }
};


// Fetches all reviews written by a specific user
export const fetchReviewsByUser = async (userId: string): Promise<Review[]> => {
    try {
        const reviewsRef = collection(db, "Reviews");
        const reviewsQuery = query(reviewsRef, where("userId", "==", userId));
        const reviewsSnapshot = await getDocs(reviewsQuery);

        return reviewsSnapshot.docs.map((doc) => ({
            ...doc.data(),
            id: doc.id
        })) as Review[];

    } catch (error) {
        console.error("Error fetching user reviews:", error);
        throw error;
    }
};

