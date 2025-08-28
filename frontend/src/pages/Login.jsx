import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Login.css"; // ✅ Import external CSS

export default function Login({ onLogin }) {
  const [form, setForm] = useState({
    email: "",
    mobile: "",
  });

  const [loading, setLoading] = useState(false);
  const [quizActive, setQuizActive] = useState(null); 
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/quizstatus");
        setQuizActive(res.data.isActive);
      } catch (err) {
        console.error("Error fetching quiz status:", err);
        setQuizActive(false);
      }
    };
    fetchStatus();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!quizActive) {
      alert("⚠️ Quiz has not started yet. Please wait for admin to start.");
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(
        "http://localhost:5000/api/codesurgeon/login",
        form
      );

      const userData = res.data?.participant;
      localStorage.setItem("user", JSON.stringify(userData));
      if (onLogin) onLogin(userData);

      // ✅ Prevent back navigation after login
      window.history.pushState(null, "", window.location.href);
      window.onpopstate = function () {
        window.history.go(1);
      };

      // ✅ Prevent accidental page refresh
      window.onbeforeunload = function () {
        return "Are you sure you want to leave? Your quiz progress will be lost!";
      };

      navigate("/quiz");
    } catch (err) {
      console.error("Login error:", err);
      alert(err.response?.data?.message || "Login failed. Please try again!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <h2 className="login-title">Login to Quiz</h2>

        {quizActive === null ? (
          <p>Checking quiz status...</p>
        ) : quizActive ? (
          <p className="quiz-status active">✅ Quiz is Active</p>
        ) : (
          <p className="quiz-status inactive">❌ Quiz not started yet</p>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email"
            required
            className="login-input"
          />
          <input
            type="text"
            name="mobile"
            value={form.mobile}
            onChange={handleChange}
            placeholder="Mobile Number"
            required
            className="login-input"
          />

          <button
            type="submit"
            disabled={loading || !quizActive}
            className="login-button"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}
