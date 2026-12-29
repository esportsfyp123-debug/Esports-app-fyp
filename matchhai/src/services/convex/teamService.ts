// src/services/convex/teamService.ts
// Convex-based team service that maintains the same interface as the Firebase version

import { convex } from "../../lib/convex";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";

export interface TeamMember {
  uid: string;
  username: string;
  role: "captain" | "member";
  joinedAt: any;
}

export interface Team {
  id?: string;
  _id?: string;
  name: string;
  nameLower?: string;
  description?: string;
  game: string;
  tag?: string;
  logoUrl?: string;
  captainUid: string;
  captainUsername?: string;
  members?: TeamMember[];
  memberUids: string[];
  memberCount: number;
  maxMembers: number;
  mainRosterSize?: number;
  maxSubstitutes?: number;
  status?: "active" | "deleted";
  deletedAt?: number;
  deletedByUid?: string;
  visibility?: "public" | "private";
  createdAt: any;
  updatedAt?: any;
  stats: {
    matchesPlayed: number;
    wins: number;
    losses: number;
  };
}

type SuccessResult<T> = { ok: true; data?: T; id?: string; message?: string };
type ErrorResult = { ok: false; message: string };
type Result<T = void> = SuccessResult<T> | ErrorResult;

/**
 * Get team by ID
 */
export async function getTeamById(
  id: string
): Promise<Result<Team>> {
  try {
    const team = await convex.query(api.teams.getByIdString, { teamId: id });
    if (!team) {
      return { ok: false, message: "Team not found" };
    }
    return { ok: true, data: team as Team };
  } catch (error: any) {
    console.error("[teamService] getTeamById error:", error);
    return { ok: false, message: "Failed to fetch team" };
  }
}

/**
 * Get user's teams for a specific game
 */
export async function getUserTeamsForGame(
  uid: string,
  gameKey: string
): Promise<Result<Team[]>> {
  try {
    const teams = await convex.query(api.teams.getUserTeamsForGame, {
      uid,
      game: gameKey,
    });
    return {
      ok: true,
      data: teams.map((t: { _id: string }) => ({ ...t, id: t._id })) as Team[],
    };
  } catch (error: any) {
    console.error("[teamService] getUserTeamsForGame error:", error);
    return { ok: false, message: "Failed to fetch teams" };
  }
}
