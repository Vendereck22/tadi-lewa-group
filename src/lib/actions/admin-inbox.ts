"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { AppointmentStatus, InboxStatus } from "@/generated/prisma/enums";
import {
  moveAppointment,
  removeAppointment,
  removeMessage,
  updateAppointmentStatus,
  updateExhibitor,
  updateMessageStatus,
} from "@/lib/admin/inbox-data";
import { exhibitorSchema, type ExhibitorValues } from "@/lib/admin/registrations";
import { idSchema, runAdminAction } from "@/lib/admin/run-action";
import { contactProfiles, type ContactProfile } from "@/lib/schemas/contact";

export async function setMessageStatus(id: string, status: string) {
  return runAdminAction(z.tuple([idSchema, z.enum(InboxStatus)]), [id, status], updateMessageStatus, refresh);
}

export async function deleteMessage(id: string) {
  return runAdminAction(z.tuple([idSchema]), [id], removeMessage, refresh);
}

export async function setAppointmentStatus(id: string, status: string) {
  return runAdminAction(z.tuple([idSchema, z.enum(AppointmentStatus)]), [id, status], updateAppointmentStatus, refresh);
}

export async function setAppointmentProfile(id: string, profile: ContactProfile) {
  return runAdminAction(z.tuple([idSchema, z.enum(contactProfiles)]), [id, profile], moveAppointment, refresh);
}

export async function saveExhibitor(id: string, values: ExhibitorValues) {
  return runAdminAction(z.tuple([idSchema, exhibitorSchema]), [id, values], updateExhibitor, refresh);
}

export async function deleteAppointment(id: string) {
  return runAdminAction(z.tuple([idSchema]), [id], removeAppointment, refresh);
}
