import { getToken } from "/src/useRecoBeeAuth.js";

/**
 * Fetch AI-generated Box Office tweet preview
 */
export async function fetchBoxOfficePreview(movieId) {

  const token = getToken();

  if (!token) {
    console.error("No auth token found");
    throw new Error("User not authenticated");
  }

  const res = await fetch(
    "https://synnxhqesd.execute-api.us-east-1.amazonaws.com/movie-buzz/box-office/preview",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ movieId })
    }
  );

  // If backend error, log response body
  if (!res.ok) {
    const errorText = await res.text();
    console.error("BOX OFFICE API ERROR:", errorText);
    throw new Error("Failed to fetch box office preview");
  }

  return res.json(); // { tweet: "..." }
}
