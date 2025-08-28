import React, { useState } from "react";
import axios from "axios";
import "./AddParticipant.css";

const AddParticipant = () => {
  const [formData, setFormData] = useState({
    name: "",
    college: "",
    department: "",
    mobile: "",
    email: "",
  });

  const [message, setMessage] = useState("");

  // Handle input change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/codesurgeon/add", formData);
      setMessage("Participant added successfully!");
      setFormData({
        name: "",
        college: "",
        department: "",
        mobile: "",
        email: "",
      });
    } catch (error) {
      setMessage("Error adding participant!");
    }
  };

  return (
    <div className="add-participant-container">
      <div className="add-participant-box">
        <h2>Add Participant</h2>
        <form onSubmit={handleSubmit} className="participant-form">
          <input
            type="text"
            name="name"
            placeholder="Name"
            value={formData.name}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="college"
            placeholder="College"
            value={formData.college}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="department"
            placeholder="Department"
            value={formData.department}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="mobile"
            placeholder="Mobile"
            value={formData.mobile}
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <button type="submit">Add Participant</button>
        </form>
        {message && <p className="message">{message}</p>}
      </div>
    </div>
  );
};

export default AddParticipant;
