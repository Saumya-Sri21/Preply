import express from 'express';
import cors from 'cors';
import { connectdb } from './utils/db.js';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
//Routes
import userRouter from './routes/user.routes.js';
import interviewRouter from './routes/interview.routes.js';

dotenv.config();
const app = express();

connectdb();

const PORT = process.env.PORT || 8000;

app.use(cors({
  origin: process.env.CLIENT_URL,
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

//Routes
app.use('/api/users', userRouter);
app.use('/api/interviews', interviewRouter);

app.get('/', (req, res) => {
  res.send('Hello, World!');
});
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});