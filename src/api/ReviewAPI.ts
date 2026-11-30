import { Review } from "../../shared-types/Review";
import axios from "axios";

const API_URL = import.meta.env.VITE_API_BASE_URL;

export async function getReviews(mangaID: number): Promise<Review[]> {
    const response = await axios.get(`${API_URL}/reviews`, {
        params: { mangaID }
    });

    const data: Review[] = response.data;
    return data;
}

export async function addReview(review: Review): Promise<Review> {
    const response = await axios.post(`${API_URL}/reviews`, review);
    return response.data;
}

export async function updateReview(id: string, content: string, stars: number): Promise<boolean> {
    const response = await axios.put(`${API_URL}/reviews`, {
        content: content,
        stars: stars
    }, { params: { id } });

    if (response.data) {
        return true;
    }
    return false;
}

export async function deleteReview(id: string): Promise<boolean> {
    const response = await axios.delete(`${API_URL}/reviews`, {
        params: { id }
    });

    if (response.data) {
        return true;
    }
    return false;
}

export async function getReviewsByUser(userId: string): Promise<Review[]> {
    const response = await axios.get(`${API_URL}/reviews`, {
        params: { userId }
    });

    const data: Review[] = response.data;
    return data;
}