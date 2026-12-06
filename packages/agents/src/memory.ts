import { DrizzleMemoryStore } from "@anvia/memory-drizzle";
import { db } from "@pull-owl/db";

export const memory = new DrizzleMemoryStore({ db });
