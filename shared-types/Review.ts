type Review = {
    id: string;
    username: string;
    mangaId: number;
    title: string;
    content: string;
    stars: 1 | 2 | 3 | 4 | 5;
    datePosted: string;
    userId: string
}
type Analysis = {
    title: string 
    content: string 
    mangaId: number
    datePosted: string
}
type UserProfile = {
    userId: string;
    username: string;
    pfp: string | null;
    favorites: string[]; // Manga IDs
    topManga: string | null; // Manga ID
}
export type {UserProfile}

export type {Review}
export type {Analysis}