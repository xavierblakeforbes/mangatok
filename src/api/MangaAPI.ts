import { APIResponse } from "../types/Manga";
import { Manga } from "../types/Manga";


export async function getTopManga(): Promise<Manga[]> {

    const response = await fetch("https://api.tenrai.org/v1/top/manga?type=manga&filter=bypopularity&limit=10")
    if(!response.ok){throw new Error (`error ${response.status}`)}
    const data : APIResponse = await response.json()
    return data.data

}

export async function searchManga(query : string): Promise<Manga[]> {
    const response = await fetch(`https://api.tenrai.org/v1/manga?type=manga&q=${query}`)
    if(!response.ok){throw new Error (`error ${response.status}`)}
    const data : APIResponse = await response.json()
    return data.data
}


export async function getManga(key: number): Promise<Manga> {
    let response = await fetch(`https://api.tenrai.org/v1/manga?type=manga&ids=${key}`);

    let attempts = 0;

    while (response.status === 429 && attempts < 3) {
        const retryAfter = response.headers.get("Retry-After");
        const waitTime = Number(retryAfter ?? "1") * 1000;

        console.log("Waiting", waitTime / 1000, "seconds before retrying");

        await new Promise(resolve => setTimeout(resolve, waitTime));

        response = await fetch(`https://api.tenrai.org/v1/manga?type=manga&ids=${key}`);
        attempts++;
    }

    if (!response.ok) {
        throw new Error(`error ${response.status}`);
    }

    const data: APIResponse = await response.json();
    return data.data[0];
}
