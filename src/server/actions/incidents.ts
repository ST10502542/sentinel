"use server";

import { z } from "zod";
import { defineAction } from "@/server/action";
import { STATES } from "@/server/domain/security";
import { setIncidentState } from "@/server/services/incidents";

export const setIncidentStateAction = defineAction(
  z.object({ id: z.coerce.number().int().positive(), state: z.enum(STATES) }),
  ({ id, state }) => setIncidentState(id, state),
);
