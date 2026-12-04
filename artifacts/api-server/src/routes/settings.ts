import { Router, type IRouter } from "express";
import { getLanguageMode } from "../lib/language-mode";

const router: IRouter = Router();

// Public, read-only: tells the app which language mode this district uses.
router.get("/settings", (_req, res) => {
  res.json({ languageMode: getLanguageMode() });
});

export default router;
