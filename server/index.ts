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
  app.get("/ping", (_req, res) => {
    res.json({ message: "Hello from Express server v2!" });
  });

  app.get("/demo", handleDemo);

  // Auth API routes
  app.post("/auth/signup", handleSignUp);
  app.post("/auth/signin", handleSignIn);
  app.get("/auth/user", handleGetUser);

  // Resume analysis API routes
  app.use("/analysis", analysisRoutes);

  // Stripe API routes
  app.post("/stripe/create-checkout-session", createCheckoutSession);
  app.post("/stripe/create-onetime-payment", createOneTimePayment);
  app.get("/stripe/session-status", getSessionStatus);
  app.post("/stripe/webhook", handleWebhook);

  return app;
}
