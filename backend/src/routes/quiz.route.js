import express from "express";
import { generateQuizHandler } from "../controller/quiz.controller.js";

export const router = express.Router();

router.post("/", generateQuizHandler);
