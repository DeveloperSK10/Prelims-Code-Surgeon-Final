import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Quiz.css";

export default function Quiz({ user }) {
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState(() => {
    const saved = localStorage.getItem("quizAnswers");
    return saved ? JSON.parse(saved) : {};
  });
  const [timeLeft, setTimeLeft] = useState(() => {
    const saved = localStorage.getItem("quizTime");
    return saved ? parseInt(saved) : 20 * 60; // default: 20 mins
  });
  const [submitted, setSubmitted] = useState(false);
  const [disqualified, setDisqualified] = useState(false);
  const [adminStop, setAdminStop] = useState(false);
  const [loadingSubmit, setLoadingSubmit] = useState(false);

  // ✅ Fetch Questions
  useEffect(() => {
    axios
      .get("http://localhost:5000/api/questions")
      .then((res) => {
        const data = res.data.questions || res.data || [];
        setQuestions(data);
      })
      .catch((err) => console.error("Error fetching questions:", err));
  }, []);

  // ✅ Poll Quiz Status (Admin stop)
  useEffect(() => {
    const interval = setInterval(() => {
      axios
        .get("http://localhost:5000/api/quizstatus")
        .then((res) => {
          if (res.data && res.data.isActive === false) {
            setAdminStop(true);
            handleSubmit();
          }
        })
        .catch((err) => console.error("Error fetching quiz status:", err));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // ✅ Timer countdown
  useEffect(() => {
    if (submitted) return;
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft((prev) => {
        const newTime = prev - 1;
        localStorage.setItem("quizTime", newTime);
        return newTime;
      });
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, submitted]);

  // ✅ Detect Tab Switch (Disqualification)
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && !submitted) {
        setDisqualified(true);
        handleSubmit(true);
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, [submitted]);

  // ✅ Prevent leaving page
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (!submitted) {
        e.preventDefault();
        e.returnValue =
          "Are you sure you want to leave? Your quiz will be lost.";
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () =>
      window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [submitted]);

  // ✅ Save Answer
  const handleAnswer = (qid, optionText) => {
    if (submitted) return;
    const updated = { ...answers, [qid]: optionText };
    setAnswers(updated);
    localStorage.setItem("quizAnswers", JSON.stringify(updated));
  };

  // ✅ Submit Quiz
  const handleSubmit = async (isDisqualified = false) => {
    if (submitted || loadingSubmit) return;

    // Confirm before final submit (only if user clicks manually)
    if (!isDisqualified && !adminStop && timeLeft > 0) {
      const confirmSubmit = window.confirm("Are you sure you want to submit?");
      if (!confirmSubmit) return;
    }

    setLoadingSubmit(true);
    setSubmitted(true);

    const payload = {
      name: user?.name || "Anonymous",
      college: user?.college || "",
      email: user?.email || "",
      mobile: user?.mobile || "",
      disqualified: isDisqualified,
      answers: Object.keys(answers).map((qId) => ({
        questionId: qId,
        selectedAnswer: answers[qId],
      })),
    };

    try {
      await axios.post("http://localhost:5000/api/submit", payload);
      window.scrollTo(0, 0); // auto scroll to top
    } catch (err) {
      console.error("Error submitting quiz:", err);
    } finally {
      localStorage.removeItem("quizAnswers");
      localStorage.removeItem("quizTime");
      setLoadingSubmit(false);
    }
  };

  // ✅ Timer format
  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s
      .toString()
      .padStart(2, "0")}`;
  };

  // ✅ After submission screen
  if (submitted) {
    return (
      <div className="quiz-submitted">
        <h2>Quiz Submitted ✅</h2>
        {disqualified ? (
          <p className="quiz-error">❌ Disqualified for tab switching.</p>
        ) : adminStop ? (
          <p className="quiz-warning">⏹ Quiz stopped by Admin.</p>
        ) : timeLeft <= 0 ? (
          <p className="quiz-warning">⏰ Time over! Auto-submitted.</p>
        ) : (
          <p className="quiz-success">✔ Please wait for results.</p>
        )}
      </div>
    );
  }

  // ✅ Loading state
  if (questions.length === 0) {
    return <p className="quiz-loading">⏳ Loading Questions...</p>;
  }

  // ✅ Current question
  const q = questions[currentQ] || {};
  const options = q.options || q.answers || [];
  const progress = ((currentQ + 1) / questions.length) * 100;

  return (
    <div className="quiz-container">
      {/* Header */}
      <div className="quiz-header">
        <p className="quiz-timer">⏱ Time Left: {formatTime(timeLeft)}</p>
        <p className="quiz-progress-text">
          Progress: {currentQ + 1} / {questions.length}
        </p>
      </div>

      {/* Progress Bar */}
      <div className="quiz-progress-bar">
        <div
          className="quiz-progress-fill"
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      {/* Question */}
      <h3 className="quiz-question">{q.question || "⚠ No question text"}</h3>

      {/* Options */}
      <div className="quiz-options">
        {options.length > 0 ? (
          options.map((opt, i) => {
            const optionText = typeof opt === "string" ? opt : opt.text;
            return (
              <label key={i} className="quiz-option">
                <input
                  type="radio"
                  name={`q-${q._id || currentQ}`}
                  value={optionText}
                  checked={answers[q._id] === optionText}
                  onChange={() => handleAnswer(q._id || currentQ, optionText)}
                  disabled={submitted}
                />
                {optionText}
              </label>
            );
          })
        ) : (
          <p className="quiz-no-options">⚠ No options available.</p>
        )}
      </div>

      {/* Navigation */}
      <div className="quiz-nav">
        <button
          onClick={() => {
            setCurrentQ((prev) => Math.max(prev - 1, 0));
            window.scrollTo(0, 0);
          }}
          disabled={currentQ === 0}
          className="quiz-btn prev"
        >
          ⬅ Previous
        </button>

        {currentQ < questions.length - 1 ? (
          <button
            onClick={() => {
              setCurrentQ((prev) => prev + 1);
              window.scrollTo(0, 0);
            }}
            className="quiz-btn next"
          >
            Next ➡
          </button>
        ) : (
          <button
            onClick={() => handleSubmit(false)}
            className="quiz-btn submit"
            disabled={loadingSubmit}
          >
            {loadingSubmit ? "Submitting..." : "✅ Submit"}
          </button>
        )}
      </div>
    </div>
  );
}
