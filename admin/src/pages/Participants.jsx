import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Participants.css"; // Import CSS

export default function Participants() {
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [collegeFilter, setCollegeFilter] = useState("All");
  const [deptFilter, setDeptFilter] = useState("All");

  // Fetch participants
  const fetchParticipants = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/participants");
      setParticipants(res.data);
    } catch (err) {
      console.error(err);
      alert("Error fetching participants");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParticipants();
  }, []);

  // Extract unique colleges & departments for dropdown filters
  const colleges = ["All", ...new Set(participants.map((p) => p.college))];
  const departments = ["All", ...new Set(participants.map((p) => p.department || "-"))];

  // Apply filters
  const filteredParticipants = participants.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.email.toLowerCase().includes(search.toLowerCase()) ||
      p.mobile?.toString().includes(search);

    const matchesCollege = collegeFilter === "All" || p.college === collegeFilter;
    const matchesDept = deptFilter === "All" || (p.department || "-") === deptFilter;

    return matchesSearch && matchesCollege && matchesDept;
  });

  return (
    <div className="participants-page">
      <h2>Code Surgeon Participants</h2>

      {/* Search & Filters */}
      <div className="filter-bar">
        <input
          type="text"
          placeholder="Search by name, email, or mobile..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-box"
        />

        <select
          value={collegeFilter}
          onChange={(e) => setCollegeFilter(e.target.value)}
          className="filter-select"
        >
          {colleges.map((c, i) => (
            <option key={i} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="filter-select"
        >
          {departments.map((d, i) => (
            <option key={i} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <p className="loading-text">Loading participants...</p>
      ) : (
        <table className="participants-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>College</th>
              <th>Department</th>
              <th>Mobile</th>
              <th>Email</th>
            </tr>
          </thead>
          <tbody>
            {filteredParticipants.length === 0 ? (
              <tr>
                <td colSpan="5">No participants found</td>
              </tr>
            ) : (
              filteredParticipants.map((p) => (
                <tr key={p._id}>
                  <td>{p.name}</td>
                  <td>{p.college}</td>
                  <td>{p.department || "-"}</td>
                  <td>{p.mobile || "-"}</td>
                  <td>{p.email}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
