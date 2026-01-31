import { useEffect, useState } from "react";
import { getToken } from "./useRecoBeeAuth";
import { fetchBoxOfficePreview } from "./api/boxoffice";


import {
  Twitter,
  Instagram,
  Linkedin,
  Facebook,
  Youtube,
} from "lucide-react";

import {
  fetchMovieBuzzPreview,
  confirmMovieBuzz,
} from "./api/movieBuzz";




import { logout } from "./useRecoBeeAuth";

/* ================= STATIC AUTOMATIONS ================= */


const automations = [
  {
    id: "CUSTOM_TWEET",
    title: "Customise Tweet",
    platform: "Twitter",
    status: "Not Started",
    time: "-",
  },
  {
    title: "Instagram post on new upcoming movie",
    platform: "Instagram",
    status: "Not Started",
    time: "-",
  },
{
  id: "BOX_OFFICE_BUZZ",
  title: "Twitter day 1 collection",
  platform: "Twitter",
  status: "Not Started",
  time: "-"
},
  {
    id: "MOVIE_BUZZ",
    title: "Movie buzz / insights",
    platform: "Twitter",
    status: "Not Started",
    time: "-",
  },
  {
    title: "B2B Post for LinkedIn",
    platform: "LinkedIn",
    status: "Not Started",
    time: "-",
  },
  {
    title: "YouTube Shorts",
    platform: "YouTube",
    status: "Not Started",
    time: "-",
  },
  {
    title: "Instagram post for weekend binge watch",
    platform: "Instagram",
    status: "Not Started",
    time: "-",
  },
];


const statusColor = {
  "In progress": "border-yellow-400 text-yellow-400",
  "Not Started": "border-gray-500 text-gray-400",
  Failed: "border-red-500 text-red-400",
  Completed: "border-green-500 text-green-400",
  Scheduled: "border-blue-500 text-blue-400",
};


/* ================= COMPONENT ================= */

export default function AutomationCenter() {
  /* ===== State ===== */
  const [movies, setMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);

  const [showModal, setShowModal] = useState(false);
  const [tweetDraft, setTweetDraft] = useState("");
  const [scheduleTime, setScheduleTime] = useState("");

  //const [showScheduledPanel, setShowScheduledPanel] = useState(false)
  const [scheduledPosts, setScheduledPosts] = useState([]);
  const [showScheduledModal, setShowScheduledModal] = useState(false);
  const [editingPost, setEditingPost] = useState(null);

  const [isScheduling, setIsScheduling] = useState(false);

  const [modalMode, setModalMode] = useState("SCHEDULE");
 // const [modalMode, setModalMode] = useState(null); 
 // const [weeklyPromoEnabled, setWeeklyPromoEnabled] = useState(false);
  //const [weeklyAutoEnabled, setWeeklyAutoEnabled] = useState(false);
  //const [weeklyAutoLoading, setWeeklyAutoLoading] = useState(false);
  const [weeklyPromoEnabled, setWeeklyPromoEnabled] = useState(false);
  const [weeklyPromoLoading, setWeeklyPromoLoading] = useState(false);







  const [automationList, setAutomationList] = useState(
    automations.map((a) => ({
      ...a,
      scheduledAt: null,
      status: a.status,
    }))
  );

  useEffect(() => {
    fetch("https://synnxhqesd.execute-api.us-east-1.amazonaws.com/movie-buzz/scheduled", {
      headers: {
        Authorization: `Bearer ${getToken()}`
      }
    })
      .then(res => res.json())
      .then(data => {
        const jobs = Array.isArray(data)
          ? data          // already array
          : JSON.parse(data.body || "[]");

        setScheduledPosts(jobs);
      })

      .catch(console.error);
  }, []);


  /* ===== Fetch Movies ===== */
  useEffect(() => {
    fetch("https://prodapifree.reco-bee.com/common/v2/movies/upcoming")
      .then((res) => res.json())
      .then(setMovies)
      .catch(console.error);
  }, []);
  /* ===== Fetch Weekly Promo Status ===== */
  
  useEffect(() => {
    async function loadWeeklyStatus() {
      try {
        const res = await fetch(
          "https://synnxhqesd.execute-api.us-east-1.amazonaws.com/movie-buzz/weekly-auto",
          {
            headers: {
              Authorization: `Bearer ${getToken()}`
            }
          }
        );

        const data = await res.json();

        // backend should return: { enabled: true/false }
        setWeeklyPromoEnabled(!!data.enabled);

      } catch (err) {
        console.error("Failed to load weekly promo status", err);
      }
    }

    loadWeeklyStatus();
  }, []);


  async function handleDelete(jobId) {
    if (!confirm("Delete scheduled post?")) return;

    await fetch(
      `https://synnxhqesd.execute-api.us-east-1.amazonaws.com/movie-buzz/schedule/${jobId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${getToken()}`
        }
      }
    );

    const res = await fetch(
      "https://synnxhqesd.execute-api.us-east-1.amazonaws.com/movie-buzz/scheduled",
      {
        headers: {
          Authorization: `Bearer ${getToken()}`
        }
      }
    );

    const data = await res.json();

    const jobs = Array.isArray(data)
      ? data
      : JSON.parse(data.body || "[]");

    setScheduledPosts(jobs);
  }



  /* ================= UI ================= */

  return (
    <div className="h-full border border-white/20 rounded-2xl p-6 flex flex-col">
{/* ================= HEADER ================= */}
<div className="flex items-center justify-between mb-6">

  {/* Movie Selector */}
  <select
    className="bg-black border border-white/20 px-4 py-2 rounded text-sm"
    value={selectedMovie?.id || ""}
    onChange={(e) => {
      const movie = movies.find(
        (m) => m.id === Number(e.target.value)
      );
      setSelectedMovie(movie);

      // Reset automation UI on movie change
      setAutomationList(
        automations.map((a) => ({
          ...a,
          scheduledAt: null,
          status: a.status,
        }))
      );
    }}
  >
    <option value="">Select Movie</option>
    {movies.map((movie) => (
      <option key={movie.id} value={movie.id}>
        {movie.title}
      </option>
    ))}
  </select>

  {/* Page Title */}
  <h1 className="text-2xl font-semibold">
    Automation Center
  </h1>

  {/* Right Controls */}
  <div className="flex gap-4 items-center">

    {/* ✅ Weekly Promo Toggle */}
    <div
      onClick={async () => {
        if (weeklyPromoLoading) return;

        try {
          setWeeklyPromoLoading(true);

          const next = !weeklyPromoEnabled;

          await fetch(
            "https://synnxhqesd.execute-api.us-east-1.amazonaws.com/movie-buzz/weekly-auto",
            {
              method: next ? "POST" : "DELETE",
              headers: {
                Authorization: `Bearer ${getToken()}`
              }
            }
          );

          setWeeklyPromoEnabled(next);

        } catch (err) {
          console.error(err);
          alert("Failed to update weekly promo");
        } finally {
          setWeeklyPromoLoading(false);
        }
      }}
      className={`flex items-center gap-2 cursor-pointer select-none
        ${weeklyPromoLoading ? "opacity-60 pointer-events-none" : ""}
      `}
    >
      <span className="text-sm text-white/70">
        Weekly Promo
      </span>

      {/* Switch Track */}
      <div
        className={`w-12 h-6 flex items-center rounded-full p-1 transition
          ${weeklyPromoEnabled ? "bg-green-500" : "bg-gray-600"}
        `}
      >
        {/* Knob */}
        <div
          className={`bg-white w-4 h-4 rounded-full shadow-md transform transition
            ${weeklyPromoEnabled ? "translate-x-6" : "translate-x-0"}
          `}
        />
      </div>
    </div>

    {/* Scheduled Posts */}
    <button
      onClick={() => {
        setEditingPost(null);
        setShowScheduledModal(true);
      }}
      className="border border-white/30 px-4 py-1 rounded-full text-sm"
    >
      Scheduled Posts
    </button>

    {/* Logout */}
    <button
      onClick={() => {
        logout();
        window.location.reload();
      }}
      className="border border-white/30 px-4 py-1 rounded-full text-sm"
    >
      Logout
    </button>

  </div>
</div>




      {/* BODY */}
      <div className="grid grid-cols-[260px_1fr] gap-6">
        {/* Sidebar */}
        <div className="border border-white/20 rounded-xl p-6 space-y-4">
          <Platform icon={<Twitter size={18} />} name="Twitter" />
          <Platform icon={<Instagram size={18} />} name="Instagram" />
          <Platform icon={<Linkedin size={18} />} name="LinkedIn" />
          <Platform icon={<Facebook size={18} />} name="Facebook" />
          <Platform icon={<Youtube size={18} />} name="YouTube" />
        </div>

        {/* ================= MAIN TABLE ================= */}
        <div className="space-y-4">
          <div className="grid grid-cols-4 text-white/50 px-4">
            <div>Content Draft</div>
            <div>Status</div>
            <div>Scheduled</div>
            <div className="text-right">Action</div>
          </div>

          {automationList.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-4 items-center border border-white/20 rounded-xl px-5 py-4"
            >
              {/* LEFT */}
              <div>
                <div className="font-semibold">{item.title}</div>
                <div className="text-sm text-white/50 flex items-center gap-2">
                  <Twitter size={14} /> Twitter
                </div>
              </div>

              {/* STATUS */}
              <div>
                <span
                  className={`px-3 py-1 text-sm rounded-full border ${statusColor[item.status]}`}
                >
                  {item.status}
                </span>
              </div>

              {/* SCHEDULED TIME */}
              <div className="text-white/70">
                {item.scheduledAt
                  ? new Date(item.scheduledAt).toLocaleString()
                  : "-"}
              </div>

          {/* ACTION */}
          <div className="text-right">
            <button
              disabled={
                (
                  (item.id === "MOVIE_BUZZ" ||
                  item.id === "CUSTOM_TWEET" ||
                  item.id === "BOX_OFFICE_BUZZ") &&
                  !selectedMovie
                )
              }
              onClick={async () => {

                /* ========= CUSTOM TWEET (POST NOW) ========= */
                if (item.id === "CUSTOM_TWEET") {
                  setTweetDraft("");
                  setModalMode("POST_NOW");
                  setShowModal(true);
                  return;
                }

                /* ========= MOVIE BUZZ (GENERATE + SCHEDULE) ========= */
                if (item.id === "MOVIE_BUZZ") {
                  try {
                    setAutomationList(prev =>
                      prev.map(a =>
                        a.id === "MOVIE_BUZZ"
                          ? { ...a, status: "In progress" }
                          : a
                      )
                    );

                    const data = await fetchMovieBuzzPreview(
                      selectedMovie.id
                    );

                    setTweetDraft(data.tweet);
                    setScheduleTime("");
                    setModalMode("MOVIE_BUZZ");
                    setShowModal(true);
                    return;

                  } catch (err) {
                    console.error(err);
                    alert("Failed to load preview");
                    return;
                  }
                }

                /* ========= BOX OFFICE BUZZ (GENERATE + SCHEDULE) ========= */
                if (item.id === "BOX_OFFICE_BUZZ") {
                  try {
                    setAutomationList(prev =>
                      prev.map(a =>
                        a.id === "BOX_OFFICE_BUZZ"
                          ? { ...a, status: "In progress" }
                          : a
                      )
                    );

                    const data = await fetchBoxOfficePreview(
                      selectedMovie.id
                    );

                    setTweetDraft(data.tweet);
                    setScheduleTime("");
                    setModalMode("BOX_OFFICE");
                    setShowModal(true);
                    return;

                  } catch (err) {
                    console.error(err);
                    alert("Failed to load box office preview");
                    return;
                  }
                }

              }}
              className="bg-white text-black px-6 py-2 rounded-full disabled:opacity-40"
            >
              {item.id === "CUSTOM_TWEET" ? "Compose" : "Generate"}
            </button>
          </div>

            </div>
          ))}
        </div>

      </div>

{/* MODAL */}
{showModal && (
  <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
    <div className="bg-neutral-900 w-[520px] rounded-xl border border-white/20 p-6 space-y-4">

      {/* TITLE */}
      <h2 className="text-lg font-semibold">
        {modalMode === "POST_NOW"
          ? "Write Tweet"
          : modalMode === "BOX_OFFICE"
            ? "Box Office Tweet Preview"
            : "Tweet Preview"}
      </h2>

      {/* TEXTAREA */}
      <textarea
        value={tweetDraft}
        onChange={(e) => setTweetDraft(e.target.value)}
        rows={6}
        className="w-full bg-black border border-white/20 rounded p-3 text-sm"
        placeholder="Write your tweet here..."
      />

      {/* DATETIME PICKER */}
      {(modalMode === "MOVIE_BUZZ" || modalMode === "BOX_OFFICE") && (
        <input
          type="datetime-local"
          value={scheduleTime}
          onChange={(e) => setScheduleTime(e.target.value)}
          className="w-full bg-black border border-white/20 px-3 py-2 rounded"
        />
      )}

      <div className="flex justify-end gap-3">

        {/* CANCEL */}
        <button
          onClick={() => setShowModal(false)}
          className="border border-white/30 px-4 py-2 rounded"
        >
          Cancel
        </button>

        {/* POST NOW */}
        {modalMode === "POST_NOW" && (
          <button
            onClick={async () => {
              try {
                if (!tweetDraft.trim()) {
                  alert("Write a tweet first");
                  return;
                }

                await fetch(
                  "https://synnxhqesd.execute-api.us-east-1.amazonaws.com/movie-buzz/post-now",
                  {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      Authorization: `Bearer ${getToken()}`
                    },
                    body: JSON.stringify({
                      tweet: tweetDraft
                    })
                  }
                );

                alert("Tweet posted successfully 🚀");
                setShowModal(false);
                setTweetDraft("");

              } catch (err) {
                console.error(err);
                alert("Failed to post tweet");
              }
            }}
            className="bg-white text-black px-5 py-2 rounded font-medium"
          >
            Post Now
          </button>
        )}

        {/* SCHEDULE */}
        {(modalMode === "MOVIE_BUZZ" || modalMode === "BOX_OFFICE") && (
          <button
            onClick={async () => {
              try {
                if (!scheduleTime) {
                  alert("Select schedule time");
                  return;
                }

                await confirmMovieBuzz({
                  type:
                    modalMode === "BOX_OFFICE"
                      ? "BOX_OFFICE_BUZZ"
                      : "MOVIE_BUZZ",

                  movieId: selectedMovie.id,
                  movieTitle: selectedMovie.title,
                  tweet: tweetDraft,
                  scheduledAt: scheduleTime,
                });

                const res = await fetch(
                  "https://synnxhqesd.execute-api.us-east-1.amazonaws.com/movie-buzz/scheduled",
                  {
                    headers: {
                      Authorization: `Bearer ${getToken()}`
                    }
                  }
                );

                const data = await res.json();

                const jobs = Array.isArray(data)
                  ? data
                  : JSON.parse(data.body || "[]");

                setScheduledPosts(jobs);

                setShowModal(false);

              } catch (err) {
                console.error(err);
                alert("Failed to schedule");
              }
            }}
            className="bg-white text-black px-5 py-2 rounded font-medium"
          >
            Schedule
          </button>
        )}

      </div>
    </div>
  </div>
)}




      {/* ================= SCHEDULED POSTS MODAL ================= */}
      {showScheduledModal && (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center">
          <div className="w-[800px] max-h-[80vh] bg-neutral-900 border border-white/20 rounded-xl p-6 overflow-y-auto">

            {/* Header */}
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold">
                📅 Scheduled Automations
              </h2>
              <button
                onClick={() => {
                  setShowScheduledModal(false);
                  setEditingPost(null);
                }}
                className="text-white/60 hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* ================= LIST MODE ================= */}
            {!editingPost && (
              <>
                {/* Table Header */}
                <div className="grid grid-cols-5 gap-4 text-xs uppercase text-white/50 border-b border-white/20 pb-2 mb-3">
                  <div>Movie</div>
                  <div>Automation</div>
                  <div>Time</div>
                  <div>Status</div>
                  <div className="text-right">Actions</div>
                </div>

                {scheduledPosts.length === 0 && (
                  <div className="text-white/60 text-sm">
                    No scheduled posts yet.
                  </div>
                )}

                {scheduledPosts.map((post) => (
                  <div
                    key={post.jobId}
                    className="grid grid-cols-5 gap-4 items-center border border-white/10 rounded-lg px-4 py-3 mb-2 text-sm hover:border-white/30 transition"
                  >
                    <div className="truncate">{post.movieTitle}</div>
                    <div className="text-white/70">Movie Buzz</div>
                    <div className="text-white/70">
                      {new Date(post.scheduledAt).toLocaleString()}
                    </div>

                    <div>
                      <span className="px-2 py-1 rounded-full text-xs border border-blue-400 text-blue-400">
                        Scheduled
                      </span>
                    </div>

                    <div className="flex justify-end gap-3 text-lg">
                      <button
                        title="Edit"
                        onClick={() => setEditingPost(post)}
                        className="hover:text-blue-400"
                      >
                        ✏️
                      </button>
                      <button
                        title="Delete"
                        onClick={() => handleDelete(post.jobId)}
                        className="hover:text-red-400"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </>
            )}

            {/* ================= EDIT MODE ================= */}
            {editingPost && (
              <>
                <h3 className="text-lg font-semibold mb-3">
                  ✏️ Edit Scheduled Post
                </h3>

                <div className="text-sm text-white/60 mb-2">
                  Movie: <span className="text-white">{editingPost.movieTitle}</span>
                </div>

                <textarea
                  value={editingPost.tweet}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, tweet: e.target.value })
                  }
                  rows={6}
                  className="w-full bg-black border border-white/20 rounded p-3 text-sm mb-3"
                />

                <input
                  type="datetime-local"
                  value={editingPost.scheduledAt}
                  onChange={(e) =>
                    setEditingPost({
                      ...editingPost,
                      scheduledAt: e.target.value,
                    })
                  }
                  className="w-full bg-black border border-white/20 px-3 py-2 rounded mb-4"
                />

                <div className="flex justify-end gap-3">
                  <button
                    onClick={() => setEditingPost(null)}
                    className="border border-white/30 px-4 py-2 rounded"
                  >
                    Back
                  </button>

                  <button
                    onClick={async () => {
                      try {
                        await fetch(
                              `https://synnxhqesd.execute-api.us-east-1.amazonaws.com/movie-buzz/schedule/${editingPost.jobId}`,
                              {
                                method: "PUT",
                                headers: {
                                  "Content-Type": "application/json",
                                  Authorization: `Bearer ${getToken()}`
                                },
                                body: JSON.stringify({
                                  tweet: editingPost.tweet,
                                  scheduledAt: editingPost.scheduledAt
                                })
                              }
                            );



                        const res = await fetch(
                          "https://synnxhqesd.execute-api.us-east-1.amazonaws.com/movie-buzz/scheduled",
                          {
                            headers: { Authorization: `Bearer ${getToken()}` }
                          }
                        );

                        const data = await res.json();
                        setScheduledPosts(JSON.parse(data.body || "[]"));
                        //setEditingPost(null);

                        //
                        setEditingPost(null);
                      } catch {
                        alert("Failed to update schedule");
                      }
                    }}
                    className="bg-white text-black px-5 py-2 rounded font-medium"
                  >
                    Save Changes
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}



    </div>
  );
}

/* ================= HELPERS ================= */

function Platform({ icon, name }) {
  return (
    <div className="flex items-center gap-3 text-white/80">
      {icon}
      <span>{name}</span>
    </div>
  );
}
