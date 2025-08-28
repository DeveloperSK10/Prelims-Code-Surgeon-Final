const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();
const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Error:", err));

/* ============================
   Question Schema & Model
============================ */
const questionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    answers: [
      {
        text: { type: String, required: true },
        isCorrect: { type: Boolean, default: false },
      },
    ],
  },
  { timestamps: true }
);

const Question = mongoose.model("Question", questionSchema);

/* ============================
   Participant Schema & Model
============================ */
const participantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    college: { type: String, required: true },
    department: { type: String },
    mobile: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    events: [{ type: String }],
    paymentProof: { type: String },
  },
  { timestamps: true }
);

const Participant = mongoose.model("Participants", participantSchema);

/* ============================
   Code Surgeon Participant Schema & Model
============================ */
const codeSurgeonSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    college: { type: String, required: true },
    department: { type: String },
    mobile: { type: String },
    email: { type: String },
  },
  { timestamps: true }
);

const CodeSurgeonParticipant = mongoose.model(
  "CodeSurgeonParticipant",
  codeSurgeonSchema
);

/* ============================
   Quiz Status Schema & Model
============================ */
const quizStatusSchema = new mongoose.Schema(
  {
    isActive: { type: Boolean, default: false }, // true = started, false = stopped
    updatedBy: { type: String },
  },
  { timestamps: true }
);

const QuizStatus = mongoose.model("QuizStatus", quizStatusSchema);

/* ============================
   Quiz Record Schema & Model
============================ */
const quizRecordSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    college: { type: String, required: true },
    email: { type: String, required: true },
    mobile: { type: String, required: true },
    score: { type: Number, required: true }, // total marks
  },
  { timestamps: true }
);

const QuizRecord = mongoose.model("QuizRecord", quizRecordSchema);

/* ============================
   Question Routes
============================ */
// Add a new question
app.post("/api/questions", async (req, res) => {
  try {
    const { question, answers } = req.body;

    if (!question || !answers || !Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({ message: "Question and answers are required" });
    }

    const newQuestion = new Question({ question, answers });
    await newQuestion.save();

    res
      .status(201)
      .json({ message: "Question added successfully", data: newQuestion });
  } catch (error) {
    console.error("Error saving question:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get all questions
app.get("/api/questions", async (req, res) => {
  try {
    const questions = await Question.find();
    res.json(questions);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Get question by ID
app.get("/api/questions/:id", async (req, res) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ message: "Question not found" });
    res.json(question);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Get random questions
app.get("/api/questions/random/:count", async (req, res) => {
  try {
    const count = parseInt(req.params.count) || 1;
    const randomQuestions = await Question.aggregate([{ $sample: { size: count } }]);
    res.json(randomQuestions);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ============================
   Participant Routes
============================ */
// Get all participants
app.get("/api/participants", async (req, res) => {
  try {
    const participants = await CodeSurgeonParticipant.find();
    res.json(participants);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ============================
   Code Surgeon Participant Routes
============================ */
// Sync Code Surgeon participants
app.post("/api/codesurgeon/sync", async (req, res) => {
  try {
    const participants = await Participant.find({ events: "Code Surgeon" });
    if (!participants.length)
      return res.status(404).json({ message: "No participants found for Code Surgeon" });

    await CodeSurgeonParticipant.deleteMany({});
    const mappedData = participants.map((p) => ({
      name: p.name,
      college: p.college,
      department: p.department,
      mobile: p.mobile,
      email: p.email,
    }));

    await CodeSurgeonParticipant.insertMany(mappedData);
    res.json({ message: "Code Surgeon participants synced successfully", count: mappedData.length });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});


// Get Code Surgeon participants
app.get("/api/codesurgeon", async (req, res) => {
  try {
    const participants = await CodeSurgeonParticipant.find();
    res.json(participants);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Code Surgeon Login
app.post("/api/codesurgeon/login", async (req, res) => {
  try {
    const { email, mobile } = req.body;
    if (!email || !mobile) return res.status(400).json({ message: "Email and mobile are required" });

    const quizStatus = await QuizStatus.findOne();
    if (!quizStatus || !quizStatus.isActive)
      return res.status(403).json({ message: "Quiz has not started yet" });

    const participant = await CodeSurgeonParticipant.findOne({ email, mobile });
    if (!participant)
      return res.status(401).json({ message: "Invalid credentials or not registered for Code Surgeon" });

    res.json({
      message: "Login successful",
      participant: {
        id: participant._id,
        name: participant.name,
        college: participant.college,
        email: participant.email,
        mobile: participant.mobile,
        department: participant.department,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ============================
   Quiz Status Routes
============================ */
app.get("/api/quizstatus", async (req, res) => {
  try {
    let status = await QuizStatus.findOne();
    if (!status) {
      status = new QuizStatus({ isActive: false });
      await status.save();
    }
    res.json(status);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

app.post("/api/quizstatus", async (req, res) => {
  try {
    const { isActive, updatedBy } = req.body;
    let status = await QuizStatus.findOne();
    if (!status) status = new QuizStatus({ isActive, updatedBy });
    else {
      status.isActive = isActive;
      status.updatedBy = updatedBy || status.updatedBy;
    }
    await status.save();
    res.json({ message: `Quiz ${isActive ? "started" : "stopped"} successfully`, data: status });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ============================
   Quiz Record Routes
============================ */
// Save quiz record
app.post("/api/submit", async (req, res) => {
  try {
    const { name, college, email, mobile, answers } = req.body;
    if (!name || !college || !email || !mobile || !answers)
      return res.status(400).json({ message: "All fields and answers are required" });

    let score = 0;
    for (const ans of answers) {
      const question = await Question.findById(ans.questionId);
      if (!question) continue;
      const correct = question.answers.find((a) => a.isCorrect);
      if (correct && correct.text === ans.selectedAnswer) score += 1;
    }

    const record = new QuizRecord({ name, college, email, mobile, score });
    await record.save();
    res.json({ message: "Quiz record saved successfully", record });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Get all quiz records
app.get("/api/quizrecords", async (req, res) => {
  try {
    const records = await QuizRecord.find().sort({ score: -1, createdAt: 1 });
    res.json(records);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Get Top 10 students (Leaderboard)
app.get("/api/quizrecords/top10", async (req, res) => {
  try {
    const topStudents = await QuizRecord.find()
      .sort({ score: -1, createdAt: 1 })
      .limit(10);

    const ranked = topStudents.map((student, index) => ({
      rank: index + 1,
      ...student._doc,
    }));

    res.json(ranked);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Get individual student rank by email
app.get("/api/quizrecords/rank/:email", async (req, res) => {
  try {
    const { email } = req.params;
    const records = await QuizRecord.find().sort({ score: -1, createdAt: 1 });

    const rank = records.findIndex((r) => r.email === email);
    if (rank === -1) return res.status(404).json({ message: "Student not found" });

    res.json({
      email,
      rank: rank + 1,
      score: records[rank].score,
      name: records[rank].name,
      college: records[rank].college,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

/* ============================
   Start Server
============================ */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));


/* ============================
   Code Surgeon Participant Routes
============================ */

// Add a new Code Surgeon participant
app.post("/api/codesurgeon/add", async (req, res) => {
  try {
    const { name, college, department, mobile, email } = req.body;

    if (!name || !college || !email) {
      return res.status(400).json({ message: "Name, college, and email are required" });
    }

    // Check if participant already exists
    const existing = await CodeSurgeonParticipant.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Participant with this email already exists" });
    }

    const newParticipant = new CodeSurgeonParticipant({
      name,
      college,
      department,
      mobile,
      email,
    });

    await newParticipant.save();
    res.status(201).json({ message: "Participant added successfully", data: newParticipant });
  } catch (error) {
    console.error("Error adding participant:", error);
    res.status(500).json({ message: "Server error" });
  }
});

/* ============================
   Code Surgeon Final Result Schema & Model
============================ */
const codeSurgeonFinalResultSchema = new mongoose.Schema(
  {
    participantId: { type: mongoose.Schema.Types.ObjectId, ref: "QuizRecord", required: true },
    name: { type: String, required: true },
    college: { type: String, required: true },
    email: { type: String, required: true },
    mobile: { type: String, required: true },
    department: { type: String },
    score: { type: Number, required: true }, // Final total score
  },
  { timestamps: true }
);

const CodeSurgeonFinalResult = mongoose.model(
  "CodeSurgeonFinalResult",
  codeSurgeonFinalResultSchema
);


/* ============================
   Code Surgeon Final Results Routes
============================ */

// Save marks of a participant
app.post("/api/codesurgeon/finalresult", async (req, res) => {
  try {
    const { participantId, score } = req.body;

    if (!participantId || score == null) {
      return res.status(400).json({ message: "Participant ID and score are required" });
    }

    // 🔹 Find participant details from QuizRecord instead of CodeSurgeonParticipant
    const participant = await QuizRecord.findById(participantId);
    if (!participant) {
      return res.status(404).json({ message: "Participant not found in quiz records" });
    }

    // Check if result already exists (update instead of duplicate)
    let existing = await CodeSurgeonFinalResult.findOne({ participantId });
    if (existing) {
      existing.score = score;
      await existing.save();
      return res.json({ message: "Result updated successfully", data: existing });
    }

    // Create new result entry
    const finalResult = new CodeSurgeonFinalResult({
      participantId,
      name: participant.name,
      college: participant.college,
      email: participant.email,
      mobile: participant.mobile,
      department: participant.department,
      score,
    });

    await finalResult.save();
    res.status(201).json({ message: "Result saved successfully", data: finalResult });
  } catch (error) {
    console.error("Error saving result:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get all final results (Leaderboard)
app.get("/api/codesurgeon/finalresults", async (req, res) => {
  try {
    const results = await CodeSurgeonFinalResult.find().sort({ score: -1, createdAt: 1 });
    res.json(results);
  } catch (error) {
    console.error("Error fetching results:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get individual result by participantId
app.get("/api/codesurgeon/finalresults/:participantId", async (req, res) => {
  try {
    const result = await CodeSurgeonFinalResult.findOne({ participantId: req.params.participantId });
    if (!result) return res.status(404).json({ message: "Result not found" });
    res.json(result);
  } catch (error) {
    console.error("Error fetching result:", error);
    res.status(500).json({ message: "Server error" });
  }
});
