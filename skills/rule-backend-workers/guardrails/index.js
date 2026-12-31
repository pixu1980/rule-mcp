/** The rules rule-backend-workers owns, in canonical order. */
import { nodeWorkersNoCpuInHandler } from "./_no-cpu-in-handler.js";
import { nodeWorkersOwnerNamed } from "./_owner-named.js";
import { nodeWorkersPiscinaForPooling } from "./_piscina-for-pooling.js";
import { nodeWorkersPoolSized } from "./_pool-sized.js";
import { nodeWorkersTransferDetached } from "./_transfer-detached.js";
import { workerPoolPerRequest } from "./_worker-pool-per-request.js";

export const GUARDRAILS = [nodeWorkersNoCpuInHandler, nodeWorkersPoolSized, nodeWorkersTransferDetached, nodeWorkersPiscinaForPooling, nodeWorkersOwnerNamed, workerPoolPerRequest];
