import React, { useEffect, useState } from "react";
import axios from "axios";
import "./MainParticipants.css";

const ParticipantsList = () => {
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchParticipants = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/quizrecords");
        setParticipants(res.data);
      } catch (error) {
        console.error("Error fetching participants:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchParticipants();
  }, []);

  return (
    <div className="participants-container">
      <h2>Selected Participants</h2>
      {loading ? (
        <p>Loading participants...</p>
      ) : participants.length === 0 ? (
        <p>No participants found.</p>
      ) : (
        <table className="participants-table">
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
            {participants.slice(0, 15).map((p, index) => (
              <tr key={p._id}>
                <td>{index + 1}</td>
                <td>{p.name}</td>
                <td>{p.college}</td>
                <td>{p.email}</td>
                <td>{p.mobile}</td>
                <td>{p.score}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ParticipantsList;
