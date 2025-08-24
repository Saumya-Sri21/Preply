import { Interview } from "../models/interview.models.js";
import {asyncHandler} from "../utils/asyncHandler.js";
import {ApiResponse} from "../utils/ApiResponse.js";
import {ApiError} from "../utils/ApiError.js";

// Create Interview
export const createInterview = asyncHandler(async (req, res) => {
  const { field, roundType, questions, candidateAnswers, recommendedAnswers, score } = req.body;

  if (!field || !roundType) {
    throw new ApiError(400, "Field and Round Type are required");
  }

  const interview = await Interview.create({
    userId: req.user._id,
    field,
    roundType,
    questions,
    candidateAnswers,
    recommendedAnswers,
    score
  });

  return res.status(201).json(new ApiResponse(201, interview, "Interview created successfully"));
});

// Get all interviews for logged in user
export const getUserInterviews = asyncHandler(async (req, res) => {
  const interviews = await Interview.find({ userId: req.user._id }).sort({ createdAt: -1 });

  return res.status(200).json(new ApiResponse(200, interviews, "Fetched user interviews"));
});

// Get single interview by ID
export const getInterviewById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const interview = await Interview.findOne({ _id: id, userId: req.user._id });
  if (!interview) throw new ApiError(404, "Interview not found");

  return res.status(200).json(new ApiResponse(200, interview, "Fetched interview"));
});

// Delete interview
export const deleteInterview = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const interview = await Interview.findOneAndDelete({ _id: id, userId: req.user._id });
  if (!interview) throw new ApiError(404, "Interview not found");

  return res.status(200).json(new ApiResponse(200, interview, "Interview deleted successfully"));
});