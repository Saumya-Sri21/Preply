import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const userSchema=new mongoose.Schema({
    name:{type:String,required:true},
    email:{type:String,required:true,unique:true},
    password:{type:String,required:true},
    skills: [String],
    refreshToken:{ type:String }
},{timestamps:true})



//ensures to hash password before saving
userSchema.pre("save", async function(next) {
  if (!this.isModified("password")) return next();  // only hash if new/changed
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// to compare password
userSchema.methods.isPasswordCorrect= async function(password) {
    return await bcrypt.compare(password,this.password)
}

//to generate Access Tokens
userSchema.methods.GenerateAccessToken=  function(){

    return jwt.sign(
        {
            _id:this._id,
            email:this.email,
            name:this.name
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn:process.env.ACCESS_TOKEN_EXPIRY
        }
    )}

//to generate Refresh Tokens
userSchema.methods.GenerateRefreshToken = function(){

        return jwt.sign(
           {
            _id:this._id
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn:process.env.REFRESH_TOKEN_EXPIRY
        }
        )}




export const User=mongoose.model("User",userSchema);
