import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import { handleSignUp, handleSignIn, handleGetUser } from "./routes/auth";
import analysisRoutes from "./routes/analysis";

import { createCheckoutSession, getSessionStatus, handleWebhook, createOneTimePayment } from "./routes/stripe";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());

  // Stripe webhook needs raw body
  app.use('/api/stripe/webhook', express.raw({ type: 'application/json' }));

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    res.json({ message: "Hello from Express server v2!" });
  });

  app.get("/api/demo", handleDemo);

  // Auth API routes
  app.post("/api/auth/signup", handleSignUp);
  app.post("/api/auth/signin", handleSignIn);
  app.get("/api/auth/user", handleGetUser);

  // Resume analysis API routes
  app.use("/api/analysis", analysisRoutes);



  // Stripe API routes
  app.post("/api/stripe/create-checkout-session", createCheckoutSession);
  app.post("/api/stripe/create-onetime-payment", createOneTimePayment);
  app.get("/api/stripe/session-status", getSessionStatus);
  app.post("/api/stripe/webhook", handleWebhook);

  return app;
}
