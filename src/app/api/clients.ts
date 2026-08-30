import { apiRequest } from "./client";
import { Client } from "../../types";

interface BackendClient {
  id: string;
  name: string;
  email: string;
  phone?: string;
  status: string;
  notes?: string;
  panNo?: string;
  dob?: string;
  mobile?: string;
  isActive?: boolean;
  industry?: string;
  tier?: string;
  contactName?: string;
  contactEmail?: string;
  healthStatus?: Client["healthStatus"];
  activeProjectsCount?: number;
  contractRenewalDate?: string;
  communicationNote?: string;
  createdAt: string;
  updatedAt: string;
}

function toFrontendClient(c: BackendClient): Client {
  const isActive = c.isActive ?? c.status.toLowerCase() === "active";
  return {
    id: c.id,
    name: c.name,
    panNo: c.panNo || "",
    dob: c.dob || "",
    mobile: c.mobile || c.phone || "",
    email: c.email,
    status: isActive ? "Active" : "Inactive",
    isActive,
    industry: c.industry,
    tier: c.tier,
    contactName: c.contactName,
    contactEmail: c.contactEmail,
    healthStatus: c.healthStatus,
    activeProjectsCount: c.activeProjectsCount,
    contractRenewalDate: c.contractRenewalDate,
    communicationNote: c.communicationNote,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
  };
}

function toBackendPayload(client: Partial<Client>): Record<string, unknown> {
  const payload: Record<string, unknown> = {};
  if (client.name !== undefined) payload.name = client.name;
  if (client.email !== undefined) payload.email = client.email;
  if (client.mobile !== undefined) payload.mobile = client.mobile;
  if (client.status !== undefined) payload.status = client.status;
  if (client.communicationNote !== undefined)
    payload.communicationNote = client.communicationNote;
  if (client.panNo !== undefined) payload.panNo = client.panNo;
  if (client.dob !== undefined) payload.dob = client.dob;
  if (client.isActive !== undefined) payload.isActive = client.isActive;
  if (client.industry !== undefined) payload.industry = client.industry;
  if (client.tier !== undefined) payload.tier = client.tier;
  if (client.contactName !== undefined) payload.contactName = client.contactName;
  if (client.contactEmail !== undefined)
    payload.contactEmail = client.contactEmail;
  if (client.healthStatus !== undefined)
    payload.healthStatus = client.healthStatus;
  if (client.activeProjectsCount !== undefined)
    payload.activeProjectsCount = client.activeProjectsCount;
  if (client.contractRenewalDate !== undefined)
    payload.contractRenewalDate = client.contractRenewalDate;
  return payload;
}

export async function listClients(): Promise<Client[]> {
  const clients = await apiRequest<BackendClient[]>("/clients");
  return clients.map(toFrontendClient);
}

export async function createClient(data: Omit<Client, "id">): Promise<Client> {
  const created = await apiRequest<BackendClient>("/clients", {
    method: "POST",
    body: JSON.stringify(toBackendPayload(data)),
  });
  return toFrontendClient(created);
}

export async function updateClient(client: Client): Promise<Client> {
  const updated = await apiRequest<BackendClient>(`/clients/${client.id}`, {
    method: "PUT",
    body: JSON.stringify(toBackendPayload(client)),
  });
  return toFrontendClient(updated);
}

export async function toggleClientStatus(
  clientId: string,
  currentStatus: "Active" | "Inactive",
): Promise<Client> {
  const nextStatus = currentStatus === "Active" ? "Inactive" : "Active";
  const updated = await apiRequest<BackendClient>(`/clients/${clientId}`, {
    method: "PUT",
    body: JSON.stringify({
      status: nextStatus,
      isActive: nextStatus === "Active",
    }),
  });
  return toFrontendClient(updated);
}

export async function deleteClient(clientId: string): Promise<void> {
  await apiRequest(`/clients/${clientId}`, { method: "DELETE" });
}
