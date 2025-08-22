import dotenv from "dotenv";
import app from "./app.js";
dotenv.config({ path: "./.env" });

import connectDB from "./db/index.js";

connectDB()
.then(()=>{
    app.listen(process.env.PORT||8000,()=>{
        console.log("Server started at port",process.env.PORT||8000);
    })
}).
catch((err)=>{
    console.log("Error connecting to database: ",err);
})

/*
import mongoose from 'mongoose'
import {DB_NAME} from "./constants.js"
import express from 'express'
const app=express()

async function connect() {
  try{
    await mongoose.connect(`${process.env.MONGO_URL}/${DB_NAME}`)
    app.on("error",(error)=>{
        console.log("ERRR:",err);
    })
    app.listen(process.env.PORT,()=>{
        console.log("Server started at port",process.env.PORT);
    })
  }catch(error){
    console.error('Error connecting to database: ', error)
    throw error
  }
}
*/
