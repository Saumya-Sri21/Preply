import mongoose from 'mongoose';

const interviewSchema=new mongoose.Schema({
userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  field: { type: String, required: true },          
  roundType: { type: String, required: true, enum: ['HR', 'Technical', 'Mixed'] },      
  questions: [String],                              
  candidateAnswers: { type: Map, of: String },     
  recommendedAnswers: { type: Map, of: String },  
  score: { type: Number },                          
  pdfUrl: { type: String },                     
},{timestamps:true})

export const Interview=mongoose.model("Interview",interviewSchema);