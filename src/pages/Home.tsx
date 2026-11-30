import { useState } from 'react';
import { getTopManga } from "../api/MangaAPI";
import { Manga } from "../types/Manga";
import { useEffect } from "react";
import MangaDetails from "../components/MangaDetails";
import { User } from 'firebase/auth';
import "./Home.css"
type SearchProps = {
    user: User | null | undefined
}

const Home = ({ user }: SearchProps) =>  {
    const top :Manga[] = []
    const[topManga,updateTopManga] = useState(top)
    const[manga,updateManga] = useState<Manga | null>(null)

    // Test GET  useEffect( () => {async function getreview () {const review = await getReviews(1234); console.log(review)} getreview()},[])

    useEffect( () => {
        async function fetchTop ()
        {updateTopManga(await getTopManga())} fetchTop()
    }, [])

    
    return (
        <div className="home-page">
        <h1 className="home-title">Mangatok</h1>
        <h2 className="home-subtitle">Rate and Analyze your favorite manga today!</h2>        
        <h1 className="popular-heading">Popular Manga Today</h1>

        <div className="manga-row">
            {topManga.map((manga) => (
                <div className="manga-card" key={manga.mal_id} onClick={() => updateManga(manga)} >
                
                    
                    <h3 className="manga-title">{manga.title}</h3>
                    <img className="manga-image" src={manga.images.webp.image_url ?? "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Iconoir_remove-media-image.svg/960px-Iconoir_remove-media-image.svg.png?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail"
        } />
                    <p className="manga-score">Score: {manga.score ?? "Score not available"}</p>
                    
                </div>
            ))}
            {manga !== null && (
    <MangaDetails
        manga={manga}
        user={user}
        onClose={() => updateManga(null)}
    />
)}
        </div>

        </div>
    )
}

export default Home
