import type {Role} from "@prisma/client";
export const isAdmin=(r:Role)=>r==="ADMIN"||r==="SUPER_ADMIN";
export const canPublishCampaigns=(r:Role)=>r==="ADVERTISER"||isAdmin(r);
export function requireRole(role:Role,allowed:Role[]){ if(!allowed.includes(role)) throw new Error("FORBIDDEN"); }
