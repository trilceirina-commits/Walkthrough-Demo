import { Router, type IRouter } from "express";
import healthRouter from "./health";
import settingsRouter from "./settings";
import accessRouter from "./access";
import walkthroughAnalysisRouter from "./walkthrough-analysis";
import walkthroughsRouter from "./walkthroughs";
import walkthroughSessionsRouter from "./walkthrough-sessions";
import packetAnalysisRouter from "./packet-analysis";

const router: IRouter = Router();
router.use(healthRouter);
router.use(settingsRouter);
router.use(accessRouter);
router.use(walkthroughAnalysisRouter);
router.use(walkthroughsRouter);
router.use(walkthroughSessionsRouter);
router.use(packetAnalysisRouter);

export default router;
