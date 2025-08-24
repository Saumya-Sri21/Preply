import { Router } from "express";
import {signup,login,logout,refreshAccessToken,updateProfile} from "../controllers/user.controllers.js";
import { verifyJWT } from "../middlewares/auth.middlewares.js";

const userRouter = Router();

// Public Routes
userRouter.post("/signup", signup);
userRouter.post("/login", login);
userRouter.post("/refresh-token", refreshAccessToken);

// Protected Routes
userRouter.post("/logout", verifyJWT, logout);
userRouter.put("/update-profile", verifyJWT, updateProfile);

export default userRouter;
