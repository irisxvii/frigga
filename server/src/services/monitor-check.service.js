
import axios from "axios";
import http from "node:http";
import https from "node:https";
import { performance } from "node:perf_hooks";
import { resolvePublicUrl } from "./url-safety.service.js";
import CheckResult from "../models/check-result.model.js";
import Monitor from "../models/monitor.model.js";
import Incident from "../models/incident.model.js";

const createPinnedLookup = (address) => (_hostname, options, callback) => {
  const result = {
    address,
    family: address.includes(":") ? 6 : 4,
  };

  if (options?.all) {
    return callback(null, [result]);
  }

  callback(null, result.address, result.family);
};

export const checkMonitor = async (monitor) => {
  const startedAt = performance.now();

  let isSuccess = false;
  let statusCode = null;
  let responseTimeMs = null;
  let errorMessage = null;

  try {
    const { url, hostname, addresses } =
      await resolvePublicUrl(monitor.url);

    const address = addresses[0].address;
    const lookup = createPinnedLookup(address);

    const response = await axios.get(url.toString(), {
      timeout: monitor.timeoutMs,
      validateStatus: () => true,
      maxRedirects: 0,
      proxy: false,
      httpAgent: new http.Agent({ lookup }),
      httpsAgent: new https.Agent({ lookup }),
      headers: {
        "User-Agent": "Frigga-Monitor/1.0",
      },
    });

    statusCode = response.status;
    isSuccess = statusCode === monitor.expectedStatus;
    responseTimeMs = Math.round(performance.now() - startedAt);

    if (!isSuccess) {
      errorMessage = `unexpected HTTP status: ${statusCode}`;
    }
  } catch (error) {
    responseTimeMs = Math.round(performance.now() - startedAt);
    errorMessage = error.code === "ECONNABORTED"
      ? "request timed out"
      : error.message;
  }

  await CheckResult.create({
    monitor: monitor._id,
    isSuccess,
    statusCode,
    responseTimeMs,
    errorMessage,
    checkedAt: new Date(),
  });

  await updateMonitorState(monitor, {
    isSuccess,
    responseTimeMs,
    errorMessage,
  });
};

const updateMonitorState = async (
  monitor,
  { isSuccess, responseTimeMs, errorMessage }
) => {
  if (isSuccess) {
    monitor.consecutiveFailures = 0;
    monitor.state = "operational";
    monitor.lastResponseTimeMs = responseTimeMs;
    monitor.lastCheckedAt = new Date();

    await monitor.save();

    // resolve existing incident if open
    const incident = await Incident.findOne({
      monitor: monitor._id,
      resolvedAt: null,
    });

    if (incident) {
      incident.resolvedAt = new Date();
      incident.durationMs =
        incident.resolvedAt.getTime() - incident.startedAt.getTime();

      await incident.save();
    }

    return;
  }

  monitor.consecutiveFailures += 1;
  monitor.lastCheckedAt = new Date();
  monitor.lastResponseTimeMs = responseTimeMs;

  monitor.state =
    monitor.consecutiveFailures >= 3 ? "down" : "degraded";

  await monitor.save();

  if (monitor.state === "down") {
    await Incident.updateOne(
      {
        monitor: monitor._id,
        resolvedAt: null,
      },
      {
        $setOnInsert: {
          monitor: monitor._id,
          owner: monitor.owner,
          startedAt: new Date(),
          lastError: errorMessage,
        },
      },
      { upsert: true }
    );
  }
};
