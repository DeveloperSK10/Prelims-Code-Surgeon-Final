import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import Participants from "./pages/Participants";
import Sidebar from "./components/Sidebar";
import Questions from "./pages/Questions";
import QuizStatus from "./pages/QuizStatus";
import Leaderboard from "./pages/Leaderboard";
import AddParticipant from "./pages/AddParticipant";
import MainParticipants from "./pages/MainParticipants";
import ScoreSheet from "./pages/ScoreSheet";
import FinalLeaderboard from "./pages/FinalLeaderboard";
import "./App.css";

function App() {
  return (
    <Router>
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <main className="main">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/participants" element={<Participants />} />
              <Route path="prelims/quizstatus" element={<QuizStatus/>} />
              <Route path="prelims/questions" element={<Questions/>} />
              <Route path="prelims/leaderboard" element={<Leaderboard />} />
              <Route path="/add-participants" element={<AddParticipant />} />
              <Route path="/main/participants" element={<MainParticipants />} />
              <Route path="/main/scores" element={<ScoreSheet />} />
              <Route path="/main/result" element={<FinalLeaderboard />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;
