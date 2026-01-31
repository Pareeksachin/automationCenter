import { getToken } from "../useRecoBeeAuth";

export async function fetchMovieBuzzPreview(movieId) {
  console.log("🔍 [Preview] Called with movieId:", movieId);

  const token = getToken();
  console.log("🔑 [Preview] Token from localStorage:", token);

  if (!token) {
    console.error("❌ [Preview] No auth token found");
    throw new Error("NO_TOKEN");
  }

  const payload = { movieId };
  console.log("📦 [Preview] Payload:", payload);

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
  console.log("📨 [Preview] Headers:", headers);

  let res;
  try {
    res = await fetch(
      "https://synnxhqesd.execute-api.us-east-1.amazonaws.com/movie-buzz/preview",
      {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      }
    );
  } catch (networkError) {
    console.error("🌐 [Preview] Network error:", networkError);
    throw new Error("NETWORK_ERROR");
  }

  console.log("📡 [Preview] HTTP status:", res.status);

  let responseText;
  try {
    responseText = await res.text();
  } catch (readError) {
    console.error("❌ [Preview] Failed to read response body", readError);
    throw new Error("READ_ERROR");
  }

  console.log("📨 [Preview] Raw response body:", responseText);

  if (!res.ok) {
    console.error("❌ [Preview] API returned error");
    throw new Error(responseText || "PREVIEW_API_FAILED");
  }

  let json;
  try {
    json = JSON.parse(responseText);
  } catch (parseError) {
    console.error("❌ [Preview] JSON parse error", parseError);
    throw new Error("INVALID_JSON");
  }

  console.log("✅ [Preview] Parsed JSON:", json);
  return json;
}

export async function confirmMovieBuzz(payload) {
  console.log("📤 [Confirm] Payload:", payload);

  const token = getToken();
  console.log("🔑 [Confirm] Token:", token);

  if (!token) {
    throw new Error("NO_TOKEN");
  }

  const res = await fetch(
    "https://synnxhqesd.execute-api.us-east-1.amazonaws.com/movie-buzz/confirm",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    }
  );

  const text = await res.text();
  console.log("📡 [Confirm] Status:", res.status);
  console.log("📨 [Confirm] Response:", text);

  if (!res.ok) {
    throw new Error(text || "CONFIRM_FAILED");
  }

  const parsed = JSON.parse(text);        // { statusCode, body }
  return JSON.parse(parsed.body || "{}"); // { status, jobId }
}


// export async function confirmMovieBuzz(payload) {
//   console.log("📤 [Confirm] Payload:", payload);

//   const token = getToken();
//   console.log("🔑 [Confirm] Token:", token);

//   if (!token) {
//     throw new Error("NO_TOKEN");
//   }

//   const res = await fetch(
//     "https://synnxhqesd.execute-api.us-east-1.amazonaws.com/movie-buzz/confirm",
//     {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${token}`,
//       },
//       body: JSON.stringify(payload),
//     }
//   );

//   const text = await res.text();
//   console.log("📡 [Confirm] Status:", res.status);
//   console.log("📨 [Confirm] Response:", text);

//   if (!res.ok) {
//     throw new Error(text || "CONFIRM_FAILED");
//   }

//   return JSON.parse(text);
// }


// import { getToken } from "../useRecoBeeAuth";

// export async function fetchMovieBuzzPreview(movieId) {
//   const token = getToken();

//   if (!token) {
//     throw new Error("User not authenticated");
//   }

//   const res = await fetch(
//     "https://synnxhqesd.execute-api.us-east-1.amazonaws.com/movie-buzz/preview",
//     {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${token}`, // ✅ correct
//       },
//       body: JSON.stringify({ movieId }), // ✅ correct
//     }
//   );

//   if (!res.ok) {
//     const text = await res.text();
//     throw new Error(text || "Preview failed");
//   }

//   return res.json();
// }

// export async function confirmMovieBuzz(payload) {
//   const token = getToken();

//   if (!token) {
//     throw new Error("User not authenticated");
//   }

//   const res = await fetch(
//     "https://synnxhqesd.execute-api.us-east-1.amazonaws.com/movie-buzz/confirm",
//     {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         Authorization: `Bearer ${token}`, // ✅ correct
//       },
//       body: JSON.stringify(payload), // ✅ correct
//     }
//   );

//   if (!res.ok) {
//     const text = await res.text();
//     throw new Error(text || "Confirm failed");
//   }

//   return res.json();
// }
