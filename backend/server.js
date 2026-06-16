require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB error:", err));

// Note Schema
const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    color: {
      type: String,
      default: "#ffffff",
    },
    pinned: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Note = mongoose.model("Note", noteSchema);

// Get All Notes
app.get("/notes", async (req, res) => {
  try {
    const notes = await Note.find().sort({
      pinned: -1,
      createdAt: -1,
    });

    res.json(notes);
  } catch (err) {
    res.status(500).json({
      error: "Failed to fetch notes",
    });
  }
});

// Create Note
app.post("/notes", async (req, res) => {
  try {
    const note = new Note(req.body);

    await note.save();

    res.status(201).json(note);
  } catch (err) {
    res.status(400).json({
      error: "Failed to create note",
    });
  }
});

// Update Note
app.patch("/notes/:id", async (req, res) => {
  try {
    const note = await Note.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
      }
    );

    if (!note) {
      return res.status(404).json({
        error: "Note not found",
      });
    }

    res.json(note);
  } catch (err) {
    res.status(400).json({
      error: "Failed to update note",
    });
  }
});

// Delete Note
app.delete("/notes/:id", async (req, res) => {
  try {
    const note = await Note.findByIdAndDelete(
      req.params.id
    );

    if (!note) {
      return res.status(404).json({
        error: "Note not found",
      });
    }

    res.json({
      message: "Note deleted",
    });
  } catch (err) {
    res.status(400).json({
      error: "Failed to delete note",
    });
  }
});

// Health Check Route
app.get("/", (req, res) => {
  res.send("MERN Notes API Running 🚀");
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});