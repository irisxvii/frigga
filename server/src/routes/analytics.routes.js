
import { Router } from "express";
import { authenticate } from "../middleware/auth.middleware.js";

import { getOverview, getUptime, getResponseTimes, getIncidents } from "../controllers/analytics.controller.js";

const router = Router();

router.use(authenticate);

router.get("/overview", getOverview);
router.get("/uptime", getUptime);
router.get("/response-times", getResponseTimes);
router.get("/incidents", getIncidents);

export default router;
