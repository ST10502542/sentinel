import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().min(1).default("./data/sentinel.db"),
  ASSISTANT_LLM: z.enum(["auto", "off"]).default("auto"),
  OLLAMA_URL: z.string().min(1).default("http://localhost:11434"),
  OLLAMA_MODEL: z.string().default(""),
});

export const env = schema.parse(process.env);
