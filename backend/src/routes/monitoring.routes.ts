import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware";
import {
  getOverview,
  getSummary,
  getLatencyOverTime,
  getRequestVolumeOverTime,
  getRequestLog,
} from "../controllers/monitoring.controller";

const router = Router();

// Request logs contain users' questions - require login (data is also scoped
// to the requesting user in monitoring.service.ts).
router.use(verifyJWT);

// One aggregated call for the monitoring page (summary + both time-series)
// so the frontend doesn't have to fan out three requests.
router.get("/overview", getOverview);

// Individual metrics, kept available for anything that needs just one.
router.get("/summary", getSummary);
router.get("/latency-over-time", getLatencyOverTime);
router.get("/request-volume-over-time", getRequestVolumeOverTime);

// Paginated/filterable raw request log for the future table.
router.get("/requests", getRequestLog);

export default router;
