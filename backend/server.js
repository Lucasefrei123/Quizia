import express from "express";
import { ApiRoute, QuizRoute } from "./src/routes/index.js";
import { errorHandler } from "./src/middlewares/errorHandler.js";
import cors from "cors";

const app = express();
const port = 3000;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.static("public"));
app.use(express.json());

app.use("/", ApiRoute.router);
app.use("/api/v1/quiz", QuizRoute.router);

app.use(errorHandler);

app.listen(port, () => {
  console.log(`server lauched at http://localhost:${port}`);
});