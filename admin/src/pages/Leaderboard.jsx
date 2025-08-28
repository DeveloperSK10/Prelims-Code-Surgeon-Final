import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Leaderboard.css"; // Import CSS

export default function Leaderboard() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);

      // ✅ call the correct backend endpoint
      const res = await axios.get("http://localhost:5000/api/quizrecords");

      setRecords(res.data);
      setLoading(false);
    } catch (err) {
      console.error("❌ Error fetching leaderboard:", err);
      alert("Error fetching leaderboard");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  return (
    <div className="leaderboard">
      <h2>Leaderboard 🏆</h2>
      {loading ? (
        <p>Loading...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>College</th>
              <th>Email</th>
              <th>Mobile</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {records.length === 0 ? (
              <tr className="empty-row">
                <td colSpan="6">No records found</td>
              </tr>
            ) : (
              records.map((r, index) => (
                <tr key={r._id}>
                  <td>{index + 1}</td>
                  <td>{r.name}</td>
                  <td>{r.college}</td>
                  <td>{r.email}</td>
                  <td>{r.mobile}</td>
                  <td>{r.score}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
