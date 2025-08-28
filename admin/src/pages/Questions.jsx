import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Questions.css";

export default function Questions() {
  const [questions, setQuestions] = useState([]);
  const [form, setForm] = useState({
    question: "",
    answers: [
      { text: "", isCorrect: false },
      { text: "", isCorrect: false },
    ],
  });

  // Fetch all questions
  const fetchQuestions = async () => {
    try {
      const res = await axios.get("http://localhost:5000/api/questions");
      setQuestions(res.data);
    } catch (err) {
      console.error(err);
      alert("Error fetching questions");
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  // Handle form change
  const handleQuestionChange = (e) => {
    setForm({ ...form, question: e.target.value });
  };

  const handleAnswerChange = (index, field, value) => {
    const updatedAnswers = [...form.answers];
    updatedAnswers[index][field] = field === "isCorrect" ? value : value;
    setForm({ ...form, answers: updatedAnswers });
  };

  const addAnswerField = () => {
    setForm({ ...form, answers: [...form.answers, { text: "", isCorrect: false }] });
  };

  // Submit new question
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:5000/api/questions", form);
      setForm({
        question: "",
        answers: [
          { text: "", isCorrect: false },
          { text: "", isCorrect: false },
        ],
      });
      fetchQuestions();
    } catch (err) {
      console.error(err);
      alert("Error adding question");
    }
  };

  return (
    <div className="questions-container">
      <h2 className="questions-title">Add Question</h2>

      {/* Form */}
      <form className="questions-form" onSubmit={handleSubmit}>
        <input
          className="question-input"
          type="text"
          placeholder="Question"
          value={form.question}
          onChange={handleQuestionChange}
          required
        />

        {form.answers.map((a, index) => (
          <div key={index} className="answer-field">
            <input
              className="answer-input"
              type="text"
              placeholder={`Answer ${index + 1}`}
              value={a.text}
              onChange={(e) => handleAnswerChange(index, "text", e.target.value)}
              required
            />
            <label className="answer-label">
              <input
                type="checkbox"
                checked={a.isCorrect}
                onChange={(e) => handleAnswerChange(index, "isCorrect", e.target.checked)}
              /> Correct
            </label>
          </div>
        ))}

        <button type="button" className="add-answer-btn" onClick={addAnswerField}>Add Answer</button>
        <br />
        <button type="submit" className="submit-question-btn">Add Question</button>
      </form>

      {/* Questions List */}
      <h3 className="questions-list-title">All Questions</h3>
      <ul className="questions-list">
        {questions.map((q) => (
          <li key={q._id} className="question-item">
            <strong>{q.question}</strong>
            <ul>
              {q.answers.map((a, idx) => (
                <li key={idx} className={`answer-item ${a.isCorrect ? "correct-answer" : ""}`}>
                  {a.text} {a.isCorrect ? "✔" : ""}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
