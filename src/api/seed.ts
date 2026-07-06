import type { Bank, Client, Cheque, User } from "../types";

export const seedUser: User = {
  id: "u1",
  name: "Badia",
  email: "badia@mlp.com",
  role: "utilisateur",
};

export const seedBanks: Bank[] = [
  { id: "b1", name: "Attijariwafa Bank", swift: "BCMAMAMC", city: "Casablanca" },
  { id: "b2", name: "Banque Populaire", swift: "BCPOMAMC", city: "Rabat" },
  { id: "b3", name: "BMCE Bank of Africa", swift: "BMCEMAMC", city: "Casablanca" },
  { id: "b4", name: "Société Générale Maroc", swift: "SGMBMAMC", city: "Tanger" },
];

export const seedClients: Client[] = [
  { id: "c1", name: "Karim Benjelloun", company: "Atlas Distribution SARL", email: "k.benjelloun@atlas-dist.ma", phone: "0661 22 33 44" },
  { id: "c2", name: "Nadia Fassi", company: "Fassi Textiles", email: "n.fassi@fassitex.ma", phone: "0662 33 44 55" },
  { id: "c3", name: "Youssef Alaoui", company: "Alaoui Import-Export", email: "y.alaoui@alaoui-ie.ma", phone: "0663 44 55 66" },
  { id: "c4", name: "Salma Cherkaoui", company: "Cherkaoui BTP", email: "s.cherkaoui@cherkaoui-btp.ma", phone: "0664 55 66 77" },
];

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export const seedCheques: Cheque[] = [
  {
    id: "ch1",
    number: "0034521",
    clientId: "c1",
    bankId: "b1",
    amount: 45000,
    issueDate: daysFromNow(-20),
    dueDate: daysFromNow(-3),
    status: "IMPAYE",
    unpaidReason: "Provision insuffisante",
    attachments: [],
    createdAt: daysFromNow(-20),
    updatedAt: daysFromNow(-3),
  },
  {
    id: "ch2",
    number: "0034522",
    clientId: "c2",
    bankId: "b2",
    amount: 128500,
    issueDate: daysFromNow(-15),
    dueDate: daysFromNow(1),
    status: "EN_COURS",
    attachments: [],
    createdAt: daysFromNow(-15),
    updatedAt: daysFromNow(-15),
  },
  {
    id: "ch3",
    number: "0034523",
    clientId: "c3",
    bankId: "b3",
    amount: 76200,
    issueDate: daysFromNow(-10),
    dueDate: daysFromNow(30),
    status: "EN_COURS",
    attachments: [],
    createdAt: daysFromNow(-10),
    updatedAt: daysFromNow(-10),
  },
  {
    id: "ch4",
    number: "0034524",
    clientId: "c4",
    bankId: "b4",
    amount: 19800,
    issueDate: daysFromNow(-40),
    dueDate: daysFromNow(-25),
    status: "PAYE",
    attachments: [],
    createdAt: daysFromNow(-40),
    updatedAt: daysFromNow(-25),
  },
  {
    id: "ch5",
    number: "0034525",
    clientId: "c1",
    bankId: "b2",
    amount: 305000,
    issueDate: daysFromNow(-5),
    dueDate: daysFromNow(60),
    status: "TRANSMIS",
    attachments: [],
    createdAt: daysFromNow(-5),
    updatedAt: daysFromNow(-2),
  },
];
