import { createApp, validateRuntimeEnv } from "../server/_core/app";

validateRuntimeEnv();
const app = createApp();

export default app;
