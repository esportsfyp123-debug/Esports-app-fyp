import { httpRouter } from "convex/server";
import { accounts, createAuth } from "./auth";
const http = httpRouter();
accounts.registerRoutes(http, createAuth);
export default http;
