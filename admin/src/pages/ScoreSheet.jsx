import React, { useEffect, useState } from "react";
import axios from "axios";
import "./ScoreSheet.css";

const MarksTable = () => {
  const [participants, setParticipants] = useState([]);
  const [marks, setMarks] = useState({});
  const [events, setEvents] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        // ✅ Fetch quizrecords (top 15)
        const res = await axios.get("http://localhost:5000/api/quizrecords");
        const top15 = res.data.slice(0, 15);
        setParticipants(top15);

        // ✅ Define event scoring structure
        const eventList = {
          "Fix the Glitch": [
            "Correctness (5)",
            "Accuracy (5)",
            "Time Taken (5)",
          ],
          "Logic Blaster": [
            "Efficiency (5)",
            "Correctness (5)",
            "Logic & Structure (5)",
          ],
        };
        setEvents(eventList);

        // ✅ Initialize empty marks for each participant
        const initialMarks = {};
        top15.forEach((record) => {
          const participantId = record._id;
          initialMarks[participantId] = {};
          Object.entries(eventList).forEach(([event, subColumns]) => {
            subColumns.forEach((sub) => {
              initialMarks[participantId][`${event} - ${sub}`] = "";
            });
          });
        });
        setMarks(initialMarks);
      } catch (error) {
        console.error("❌ Error fetching participants:", error);
      }
    };

    fetchData();
  }, []);

  // ✅ Handle score change
  const handleChange = (id, field, value) => {
    setMarks((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [field]: value,
      },
    }));
  };

  // ✅ Calculate total score for a participant
  const calculateTotal = (id) => {
    const participantMarks = marks[id] || {};
    return Object.values(participantMarks).reduce((sum, val) => {
      const num = parseFloat(val);
      return sum + (isNaN(num) ? 0 : num);
    }, 0);
  };

  // ✅ Submit scores to backend
  const handleSubmit = async () => {
    try {
      for (let record of participants) {
        const totalScore = calculateTotal(record._id);
        await axios.post("http://localhost:5000/api/codesurgeon/finalresult", {
          participantId: record._id, // quizrecord ID
          score: totalScore,
          marks: marks[record._id], // ✅ send detailed marks too if needed
        });
      }

      alert("✅ Marks submitted successfully!");

      // ------------------------------
      // OPTION 1: Clear all marks after submit
      const clearedMarks = {};
      participants.forEach((record) => {
        clearedMarks[record._id] = {};
        Object.entries(events).forEach(([event, subColumns]) => {
          subColumns.forEach((sub) => {
            clearedMarks[record._id][`${event} - ${sub}`] = "";
          });
        });
      });
      setMarks(clearedMarks);
      // ------------------------------

      // 👉 OPTION 2: Keep the values (just comment out above block)

    } catch (err) {
      console.error("❌ Error saving marks:", err);
      alert("Failed to submit marks. Check console for details.");
    }
  };

  return (
    <div className="marks-table-container">
      <h2>Event Marks - Top 15 Participants</h2>

      <table className="marks-table">
        <thead>
          <tr>
            <th rowSpan={2}>Name</th>
            {Object.entries(events).map(([event, subColumns]) => (
              <th key={event} colSpan={subColumns.length}>
                {event}
              </th>
            ))}
            <th rowSpan={2}>
              Total
              <br />(30)
            </th>
          </tr>
          <tr>
            {Object.entries(events).flatMap(([event, subColumns]) =>
              subColumns.map((sub, i) => (
                <th key={`${event}-${i}`}>{sub}</th>
              ))
            )}
          </tr>
        </thead>

        <tbody>
          {participants.map((record) => {
            const p = record.participant || record; // ✅ fallback if API returns participant object
            return (
              <tr key={record._id}>
                <td>{p.name}</td>

                {Object.entries(events).flatMap(([event, subColumns]) =>
                  subColumns.map((sub) => {
                    const field = `${event} - ${sub}`;
                    return (
                      <td key={field}>
                        <input
                          type="number"
                          min="0"
                          max="5"
                          value={marks[record._id]?.[field] || ""}
                          onChange={(e) =>
                            handleChange(record._id, field, e.target.value)
                          }
                        />
                      </td>
                    );
                  })
                )}

                <td>
                  <b>{calculateTotal(record._id)}</b>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <button className="submit-btn" onClick={handleSubmit}>
        Submit Marks
      </button>
    </div>
  );
};

export default MarksTable;
