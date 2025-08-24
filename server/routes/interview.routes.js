import { Router } from "express";
import { createInterview, getUserInterviews, getInterviewById, deleteInterview } from "../controllers/interview.controllers.js";
import { verifyJWT } from "../middlewares/auth.middlewares.js";

const interviewRouter = Router();

// Protected Routes
interviewRouter.post("/create-interview", verifyJWT, createInterview);
interviewRouter.get("/user-interviews", verifyJWT, getUserInterviews);
interviewRouter.get("/interview/:id", verifyJWT, getInterviewById);
interviewRouter.delete("/interview/:id", verifyJWT, deleteInterview);

export default interviewRouter;
