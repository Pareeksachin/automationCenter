import { useState } from "react";
import AutomationCenter from "./AutomationCenter";
import Login from "./Login";
import { getToken } from "./useRecoBeeAuth";

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  return isLoggedIn ? (
    <div className="min-h-screen p-8 bg-black text-white">
      <AutomationCenter />
    </div>
  ) : (
    <Login onSuccess={() => setIsLoggedIn(true)} />
  );
}
