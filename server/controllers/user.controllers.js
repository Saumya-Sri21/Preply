import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import jwt from 'jsonwebtoken';
import { User } from "../models/user.models.js";

const GenerateAccessAndRefreshToken = async (userId) => {

   try {

      const user = await User.findById(userId)
      const accessToken = user.GenerateAccessToken()
      const refreshToken = user.GenerateRefreshToken()

      console.log("accessToken: ",accessToken)
      console.log("refreshToken:",refreshToken)
      

      user.refreshToken=refreshToken   
      await user.save({ validateBeforeSave:false })  

      return {accessToken,refreshToken}

   } catch (error) {
      throw new ApiError(500, "Something went wrong while generating tokens")
   }
}

const signup = asyncHandler(async (req, res) => {

    const { name, email, password, skills } = req.body;
    if(!name || !email || !password || !skills) {
        throw new ApiError(400, "All fields are required")
    }

    const existedUser= await User.findOne({ email })
    if(existedUser) {
        throw new ApiError(400, "User already exists")
    }

    const newUser = await User.create({ name, email, password, skills })
    if(!newUser) {
        throw new ApiError(400, "User creation failed")
    }
    const tokens = await GenerateAccessAndRefreshToken(newUser._id)

    res.status(201).json(new ApiResponse(201, "User created successfully", { newUser, ...tokens }))
})

const login=asyncHandler(async(req,res)=>{

    const {name,email,password}=req.body;

    if(!name || !email || !password){
        throw new ApiError(400,"All fields are required")
    }

    const user=await User.findOne({$and:[{email},{name}]})

    if(!user){
        throw new ApiError(400,"User not found")
    }

    const isPasswordValid = user.isPasswordCorrect(password)

   if (!isPasswordValid) {
      throw new ApiError(401, "Incorrect Password")
   }

    const {accessToken,refreshToken}=await GenerateAccessAndRefreshToken(user._id)  


   const loggedInUser=await User.findById(user._id).select("-password -refreshTokens")  
   
   const options={
      httpOnly:true,
      secure:true
   }
   
   return res.status(200)
   .cookie("accessToken",accessToken,options)
   .cookie("refreshToken",refreshToken,options)
   .json(
      new ApiResponse(
         200,
      {
         user:loggedInUser,accessToken,refreshToken
      },
      "User Logged In Successfully")

   )

})

const logout=asyncHandler(async(req,res)=>{

    await User.findByIdAndUpdate(req.user._id,            
      
      {
         $set:{ refreshTokens:undefined}   
      },
      {
         new:true
      }
   )

   const options={
      httpOnly:true,
      secure:false
   }

   return res.status(200).clearCookie("accessToken",options)    
   .clearCookie("refreshToken",options)
   .json(
      new ApiResponse(
         200,
         {},
         "User Logged Out Successfully"
      )
   )
})

const refreshAccessToken=asyncHandler(async(req,res)=>{

   const incomingRefreshToken=req.cookie.refreshToken || req.header.refreshToken

   if(!incomingRefreshToken){
      throw new ApiError(401,"Unauthorized Request")
   }

   const decodedToken=jwt.verify(incomingRefreshToken,process.env.REFRESH_TOKEN_SECRET)

   const user=await User.findById(decodedToken?._id)

   if(!user){
      throw new ApiError(401,"Invalid Token")
   }

   if(incomingRefreshToken!==user?.refreshToken){
      throw new ApiError(401,"Refresh Token is used or expired")
   }

   const options={
      httpOnly:true,
      secure:true
   }

   const {accessToken,newRefreshToken} =await GenerateAccessAndRefreshToken(user._id)

   return res.status(200)
   .cookie("accessToken",accessToken,options)
   .cookie("refreshToken",newRefreshToken,options)
   .json(
      new ApiResponse(
         200,
         {accessToken,refreshToken:newRefreshToken},
         "Access Token Refreshed"
      )
   )
})

const updateProfile = asyncHandler(async (req, res) => {
   
    const { skills } = req.body;

   if (!skills) {
      throw new ApiError(400, "Skills are required");
   }

   const user = await User.findById(req.user._id);
   if (!user) {
      throw new ApiError(404, "User not found");
   }

   user.skills = skills; 
   await user.save();

   res.status(200).json(new ApiResponse(200, { user }, "Profile updated successfully"));
});


export {
   signup,
   login,
   logout,
   refreshAccessToken,
   updateProfile
}
