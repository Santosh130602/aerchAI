
import "dotenv/config";
import express, { type Request, type Response } from "express";
import cors from "cors";

import userRouter from "./routes/user.route.js";
import emailRouter from "./routes/email.route.js";
import vendorRouter from "./routes/vendor.route.js";
import proposalRouter from "./routes/proposal.route.js";
import { inboundHandler } from "./controller/email.controller.js";
import { connectDatabase } from "./database/db.js"; // <-- use named import

const app = express();
const port = process.env.PORT || 8000;

// Body parsers (only need to call once, with limit if you want)
app.use(express.json({ limit: "5mb" }));
app.use(express.urlencoded({ extended: true }));


app.use(
  cors({
    origin: "*",
  })
);

// Routes
app.use("/api/users", userRouter);
app.use("/api/email", emailRouter);
app.use("/api/vendors", vendorRouter);
app.use("/api/proposals", proposalRouter);

app.get("/", (req: Request, res: Response) => {
  res.send("Hello, harsh!");
});

app.post("/api/email/inbound", inboundHandler);

const startServer = async () => {
  try {
    await connectDatabase(); 

    app.listen(port, () => {
      console.log(`🚀 Server is running on port ${port}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

export default app;
