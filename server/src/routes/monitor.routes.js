
import { Router } from "express";
import { createMonitor, getMonitors, getMonitor, 
    updateMonitor, toggleMonitor, deleteMonitor,
} from "../controllers/monitor.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

import { createMonitorSchema, updateMonitorSchema,
} from "../validators/monitor.validator.js";

const router = Router();

router.use(authenticate);

router.route("/")
  .post(validate(createMonitorSchema), createMonitor)
  .get(getMonitors);

router.route("/:id")
  .get(getMonitor)
  .patch(validate(updateMonitorSchema), updateMonitor)
  .delete(deleteMonitor);

router.patch("/:id/toggle", toggleMonitor);

export default router;
