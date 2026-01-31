import { useState } from "react";
import { setToken } from "./useRecoBeeAuth";

export default function Login({ onSuccess }) {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function login() {
    setError("");

    const res = await fetch(
      "https://analytics-api.reco-bee.com/user/login",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "client-secret": "550e8400e29b41d4a716446655440000",
        },
        body: JSON.stringify({ userId, password }),
      }
    );

    const data = await res.json();

    if (data?.result?.token) {
      setToken(data.result.token);
      onSuccess();
    } else {
      setError("Invalid RecoBee credentials");
    }
  }

  return (
    <div className="h-screen bg-black flex items-center justify-center">
      <div className="bg-neutral-900 p-8 rounded-xl w-96 border border-white/20">
        <h2 className="text-white text-xl mb-6">RecoBee Admin Login</h2>

        <input
          className="w-full mb-4 p-3 bg-black border border-white/20 text-white rounded"
          placeholder="User ID"
          onChange={(e) => setUserId(e.target.value)}
        />

        <input
          type="password"
          className="w-full mb-4 p-3 bg-black border border-white/20 text-white rounded"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="text-red-400 mb-4">{error}</p>}

        <button
          onClick={login}
          className="w-full bg-white text-black py-2 rounded hover:bg-gray-200"
        >
          Login
        </button>
      </div>
    </div>
  );
}
