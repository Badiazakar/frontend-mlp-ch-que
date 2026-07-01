import type {
  Attachment,
  Bank,
  Client,
  Cheque,
  ChequeStatus,
  DashboardAlerts,
  DashboardKpis,
  User,
} from "../types";
import { seedBanks, seedClients, seedCheques, seedUser } from "./seed";

/**
 * Contrat de la couche API — reflète les endpoints du cahier des charges
 * (POST /api/auth/login, GET /api/cheques, etc.). L'implémentation mock
 * ci-dessous pourra être remplacée par un client fetch vers l'API Laravel
 * sans changer le reste de l'app.
 */
export interface ApiClient {
  auth: {
    login(email: string, password: string): Promise<{ user: User; token: string }>;
    logout(): Promise<void>;
    me(): Promise<User | null>;
  };
  cheques: {
    list(): Promise<Cheque[]>;
    get(id: string): Promise<Cheque | undefined>;
    create(input: Omit<Cheque, "id" | "attachments" | "createdAt" | "updatedAt">): Promise<Cheque>;
    update(id: string, input: Partial<Cheque>): Promise<Cheque>;
    remove(id: string): Promise<void>;
    updateStatus(id: string, status: ChequeStatus, reason?: string): Promise<Cheque>;
    addAttachment(id: string, file: File): Promise<Cheque>;
    removeAttachment(id: string, attachmentId: string): Promise<Cheque>;
  };
  clients: {
    list(): Promise<Client[]>;
    create(input: Omit<Client, "id">): Promise<Client>;
    update(id: string, input: Partial<Client>): Promise<Client>;
    remove(id: string): Promise<void>;
  };
  banks: {
    list(): Promise<Bank[]>;
    create(input: Omit<Bank, "id">): Promise<Bank>;
    update(id: string, input: Partial<Bank>): Promise<Bank>;
    remove(id: string): Promise<void>;
  };
  dashboard: {
    kpis(): Promise<DashboardKpis>;
    alerts(): Promise<DashboardAlerts>;
  };
}

interface Db {
  user: User;
  token: string | null;
  banks: Bank[];
  clients: Client[];
  cheques: Cheque[];
}

const DB_KEY = "mlp-cheque-db";
const SESSION_KEY = "mlp-cheque-session";
const LATENCY_MS = 350;

function loadDb(): Db {
  const raw = localStorage.getItem(DB_KEY);
  // Un cache d'une session précédente avec un autre utilisateur de seed (ex. après un
  // changement de compte de démo) rendrait la connexion impossible : on le détecte et on
  // réinitialise plutôt que de forcer un vidage manuel du localStorage.
  if (raw) {
    const cached = JSON.parse(raw) as Db;
    if (cached.user.email.toLowerCase() === seedUser.email.toLowerCase()) return cached;
  }
  const fresh: Db = {
    user: seedUser,
    token: null,
    banks: seedBanks,
    clients: seedClients,
    cheques: seedCheques,
  };
  localStorage.setItem(DB_KEY, JSON.stringify(fresh));
  sessionStorage.removeItem(SESSION_KEY);
  return fresh;
}

function saveDb(db: Db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), LATENCY_MS));
}

function uid(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export const mockApiClient: ApiClient = {
  auth: {
    async login(email, password) {
      const db = loadDb();
      if (email.trim().toLowerCase() !== db.user.email.toLowerCase() || !password.trim()) {
        await delay(null);
        throw new Error("Identifiants invalides");
      }
      const token = uid("token");
      db.token = token;
      saveDb(db);
      sessionStorage.setItem(SESSION_KEY, token);
      return delay({ user: db.user, token });
    },
    async logout() {
      sessionStorage.removeItem(SESSION_KEY);
      return delay(undefined);
    },
    async me() {
      const token = sessionStorage.getItem(SESSION_KEY);
      const db = loadDb();
      if (!token || token !== db.token) return delay(null);
      return delay(db.user);
    },
  },
  cheques: {
    async list() {
      return delay([...loadDb().cheques]);
    },
    async get(id) {
      return delay(loadDb().cheques.find((c) => c.id === id));
    },
    async create(input) {
      const db = loadDb();
      const now = new Date().toISOString();
      const cheque: Cheque = { ...input, id: uid("ch"), attachments: [], createdAt: now, updatedAt: now };
      db.cheques.unshift(cheque);
      saveDb(db);
      return delay(cheque);
    },
    async update(id, input) {
      const db = loadDb();
      const idx = db.cheques.findIndex((c) => c.id === id);
      if (idx === -1) throw new Error("Chèque introuvable");
      db.cheques[idx] = { ...db.cheques[idx], ...input, updatedAt: new Date().toISOString() };
      saveDb(db);
      return delay(db.cheques[idx]);
    },
    async remove(id) {
      const db = loadDb();
      db.cheques = db.cheques.filter((c) => c.id !== id);
      saveDb(db);
      return delay(undefined);
    },
    async updateStatus(id, status, reason) {
      if (status === "IMPAYE" && !reason?.trim()) {
        throw new Error("Un motif est obligatoire pour passer un chèque en IMPAYE");
      }
      const db = loadDb();
      const idx = db.cheques.findIndex((c) => c.id === id);
      if (idx === -1) throw new Error("Chèque introuvable");
      db.cheques[idx] = {
        ...db.cheques[idx],
        status,
        unpaidReason: status === "IMPAYE" ? reason : undefined,
        updatedAt: new Date().toISOString(),
      };
      saveDb(db);
      return delay(db.cheques[idx]);
    },
    async addAttachment(id, file) {
      const db = loadDb();
      const idx = db.cheques.findIndex((c) => c.id === id);
      if (idx === -1) throw new Error("Chèque introuvable");
      const attachment: Attachment = {
        id: uid("att"),
        filename: file.name,
        url: URL.createObjectURL(file),
        uploadedAt: new Date().toISOString(),
      };
      db.cheques[idx] = {
        ...db.cheques[idx],
        attachments: [...db.cheques[idx].attachments, attachment],
        updatedAt: new Date().toISOString(),
      };
      saveDb(db);
      return delay(db.cheques[idx]);
    },
    async removeAttachment(id, attachmentId) {
      const db = loadDb();
      const idx = db.cheques.findIndex((c) => c.id === id);
      if (idx === -1) throw new Error("Chèque introuvable");
      db.cheques[idx] = {
        ...db.cheques[idx],
        attachments: db.cheques[idx].attachments.filter((a) => a.id !== attachmentId),
        updatedAt: new Date().toISOString(),
      };
      saveDb(db);
      return delay(db.cheques[idx]);
    },
  },
  clients: {
    async list() {
      return delay([...loadDb().clients]);
    },
    async create(input) {
      const db = loadDb();
      const client: Client = { ...input, id: uid("c") };
      db.clients.push(client);
      saveDb(db);
      return delay(client);
    },
    async update(id, input) {
      const db = loadDb();
      const idx = db.clients.findIndex((c) => c.id === id);
      if (idx === -1) throw new Error("Client introuvable");
      db.clients[idx] = { ...db.clients[idx], ...input };
      saveDb(db);
      return delay(db.clients[idx]);
    },
    async remove(id) {
      const db = loadDb();
      if (db.cheques.some((c) => c.clientId === id)) {
        throw new Error("Ce client est associé à des chèques existants et ne peut pas être supprimé.");
      }
      db.clients = db.clients.filter((c) => c.id !== id);
      saveDb(db);
      return delay(undefined);
    },
  },
  banks: {
    async list() {
      return delay([...loadDb().banks]);
    },
    async create(input) {
      const db = loadDb();
      const bank: Bank = { ...input, id: uid("b") };
      db.banks.push(bank);
      saveDb(db);
      return delay(bank);
    },
    async update(id, input) {
      const db = loadDb();
      const idx = db.banks.findIndex((b) => b.id === id);
      if (idx === -1) throw new Error("Banque introuvable");
      db.banks[idx] = { ...db.banks[idx], ...input };
      saveDb(db);
      return delay(db.banks[idx]);
    },
    async remove(id) {
      const db = loadDb();
      if (db.cheques.some((c) => c.bankId === id)) {
        throw new Error("Cette banque est associée à des chèques existants et ne peut pas être supprimée.");
      }
      db.banks = db.banks.filter((b) => b.id !== id);
      saveDb(db);
      return delay(undefined);
    },
  },
  dashboard: {
    async kpis() {
      const { cheques } = loadDb();
      const inProgress = cheques.filter((c) => c.status === "EN_COURS");
      const breakdown: DashboardKpis["statusBreakdown"] = {
        EN_COURS: 0,
        PAYE: 0,
        IMPAYE: 0,
        TRANSMIS: 0,
      };
      for (const c of cheques) breakdown[c.status] += 1;
      const unpaidRate = cheques.length ? breakdown.IMPAYE / cheques.length : 0;
      return delay({
        totalInProgress: inProgress.length,
        totalAmountInProgress: inProgress.reduce((sum, c) => sum + c.amount, 0),
        unpaidRate,
        statusBreakdown: breakdown,
      });
    },
    async alerts() {
      const { cheques } = loadDb();
      const today = new Date();
      const in48h = new Date();
      in48h.setDate(in48h.getDate() + 2);
      const overdue = cheques.filter((c) => c.status === "EN_COURS" && new Date(c.dueDate) < today);
      const dueSoon = cheques.filter(
        (c) => c.status === "EN_COURS" && new Date(c.dueDate) >= today && new Date(c.dueDate) <= in48h,
      );
      return delay({ overdue, dueSoon });
    },
  },
};

export const api = mockApiClient;
