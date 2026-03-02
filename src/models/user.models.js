// in this we have created a userschema that is what information of the user should we store
import mongoose, { Schema } from "mongoose";

// for hashing the password
import bcrypt from "bcrypt";

// for generation and usage of tokens
import jwt from "jsonwebtoken";

// for making random  strings for temporary token
import crypto from "crypto";

// creating the schema
const userSchema = new Schema(
  {
    avtar: {
      type: {
        url: String,
        localPath: String,
      },
      default: {
        url: `https://placehold.net/avatar.svg`,
        localPath: "",
      },
    },
    username: {
      type: String,
      required: true,
      lowercase: true,
      unique: true,
      trim: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      unique: true,
      trim: true,
    },
    fullname: {
      type: String,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    refreshToken: {
      type: String,
    },
    forgotPasswordToken: {
      type: String,
    },
    forgotPasswordExpiry: {
      type: Date,
    },
    emailVerificationToken: {
      type: String,
    },
    emailVerificationExpiry: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

// methods for generating tokens:

// access token generation
userSchema.methods.generateAccessToken = function () {
  return jwt.sign(
    // this is the payload
    {
      _id: this._id,
      email: this.email,
      username: this.username,
    },
    // this is  the secrect on which the token is genraeted
    process.env.ACCESS_TOKEN_SECRET,
    // this is the expiry time of the token
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRY },
  );
};

// refresh token generation
userSchema.methods.generateRefreshToken = function () {
  return jwt.sign(
    // this is the payload
    {
      _id: this._id,
    },
    // this is  the secrect on which the token is genraeted
    process.env.REFRESH_TOKEN_SECRET,
    // this is the expiry time of the token
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRY },
  );
};

// temprory token generation
userSchema.methods.generateTemporaryToken = function () {
  // the randombyte generate a binary buffer which is then converted to hexadecimal string
  const unHashedToken = crypto.randomBytes(20).toString("hex");
  //  hashing of the token
  const hashedToken = crypto
    .createHash("sha256") //this algo is used to hash the string
    .update(unHashedToken) // the changes are applied to this string
    .digest("hex"); //token is converted to hexadecimal

  // this is the time of expiry of the token which is time created+20 min
  const expiryTime = Date.now() + 20 * 60 * 1000;

  return { unHashedToken, hashedToken, expiryTime };
};
// methods for checking whether the entered password is correct during the logic etc

userSchema.methods.isPasswordCorrect = async function (password) {
  // this method help you compare 2 diff values of the same datatype and return boolean value
  return await bcrypt.compare(password, this.password);
};
// hasing the password before storing or updating (using the pre hook of the bcrypt)
userSchema.pre("save", async function () {
  // if the other field is updated/saved dont hash the password
  if (!this.isModified("password")) return ;

  //    this hashes  the passsword  with 10 round and overwrite it
  this.password = await bcrypt.hash(this.password, 10);
  // this tells the mongoose that this task is completed move to the next one
  // next();
});
// exporting the schema  with the model name "User" and model method of the mongoose

export const User = mongoose.model("User", userSchema);
