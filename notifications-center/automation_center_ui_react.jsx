import React from "react";
import { Twitter, Instagram, Linkedin, Facebook, Youtube } from "lucide-react";

const statusStyles = {
  "In progress": "border-yellow-400 text-yellow-400",
  "Not Started": "border-gray-400 text-gray-400",
  Failed: "border-red-400 text-red-400",
  Completed: "border-green-400 text-green-400",
  Scheduled: "border-blue-400 text-blue-400",
};

export default function AutomationCenter() {
  const automations = [
    {
      title: "Customise Tweet",
      platform: "Twitter",
      status: "In progress",
      time: "10pm",
    },
    {
      title: "Instagram post on new upcoming movie",
      platform: "Instagram",
      status: "Not Started",
      time: "12pm",
    },
    {
      title: "Twitter day 1 collection",
      platform: "Twitter",
      status: "Failed",
      time: "9:55 AM",
    },
    {
      title: "Movie buzz / insights",
      platform: "Twitter",
      status: "Completed",
      time: "6pm",
    },
    {
      title: "B2B Post for LinkedIn",
      platform: "LinkedIn",
      status: "Scheduled",
      time: "3pm",
    },
    {
      title: "YouTube Shorts",
      platform: "YouTube",
      status: "Scheduled",
      time: "10pm",
    },
    {
      title: "Instagram post for weekend binge watch",
      platform: "Instagram",
      status: "Scheduled",
      time: "10pm",
    },
  ];

  const platformIcon = (platform) => {
    switch (platform) {
      case "Twitter":
        return <Twitter size={14} />;
      case "Instagram":
        return <Instagram size={14} />;
      case "LinkedIn":
        return <Linkedin size={14} />;
      case "Facebook":
        return <Facebook size={14} />;
      case "YouTube":
        return <Youtube size={14} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-10">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-semibold text-center border border-white rounded-2xl py-4 mb-10">
          Automation Center
        </h1>

        <div className="grid grid-cols-12 gap-8">
          {/* Cohort / Platform Type */}
          <div className="col-span-3 border border-white/80 rounded-2xl p-5">
            <h2 className="text-lg font-medium mb-4">Platform</h2>
            <ul className="space-y-3 text-sm text-gray-300">
              <li className="flex items-center gap-2"><Twitter size={14}/> Twitter</li>
              <li className="flex items-center gap-2"><Instagram size={14}/> Instagram</li>
              <li className="flex items-center gap-2"><Linkedin size={14}/> LinkedIn</li>
              <li className="flex items-center gap-2"><Facebook size={14}/> Facebook</li>
              <li className="flex items-center gap-2"><Youtube size={14}/> YouTube</li>
              <li className="flex items-center gap-2">Reddit</li>
            </ul>
          </div>

          {/* Automation Drafts */}
          <div className="col-span-9">
            <div className="grid grid-cols-12 gap-4 mb-4 text-sm text-gray-300">
              <div className="col-span-6">Content Draft</div>
              <div className="col-span-2">Status</div>
              <div className="col-span-2">Scheduled</div>
              <div className="col-span-2">Action</div>
            </div>

            {automations.map((item, idx) => (
              <div
                key={idx}
                className="grid grid-cols-12 gap-4 items-center border border-white/70 rounded-xl p-4 mb-4 hover:border-white transition"
              >
                <div className="col-span-6">
                  <div className="font-medium mb-1">{item.title}</div>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    {platformIcon(item.platform)} {item.platform}
                  </div>
                </div>

                <div className="col-span-2">
                  <span
                    className={`px-3 py-1 text-xs rounded-full border ${statusStyles[item.status]}`}
                  >
                    {item.status}
                  </span>
                </div>

                <div className="col-span-2 text-sm">{item.time}</div>

                <div className="col-span-2">
                  <button className="w-full border border-white rounded-lg py-1.5 text-sm hover:bg-white hover:text-black transition">
                    Send
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
