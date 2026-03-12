"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Lock, LogOut, Upload, Trash2, Pencil, Search, X, Camera, ShieldCheck } from "lucide-react";

type CatalogueItem = {
  id: string;
  name: string;
  year: string;
  team: string;
  driver: string;
  description: string;
  image: string;
  featured: boolean;
};

type ListingCardProps = {
  item: CatalogueItem;
  onOpen: (item: CatalogueItem) => void;
  isAdmin: boolean;
  onEdit: (item: CatalogueItem) => void;
  onDelete: (id: string) => void;
};

type AdminFormProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (item: CatalogueItem) => void;
  editingItem: CatalogueItem | null;
};

type AdminFormState = {
  name: string;
  year: string;
  team: string;
  driver: string;
  description: string;
  image: string;
  featured: boolean;
};

const DEFAULT_PASSWORD = "michaelf1";
const STORAGE_KEY = "michael_rothmans_catalogue_items";
const PASSWORD_KEY = "michael_rothmans_catalogue_password";

const starterItems: CatalogueItem[] = [
  {
    id: crypto.randomUUID(),
    name: "Williams Renault Rothmans Team Shirt",
    year: "1996",
    team: "Williams",
    driver: "Damon Hill / Jacques Villeneuve",
    description:
      "Classic Rothmans-era Formula One team shirt with bold motorsport heritage and crisp retro sponsor styling.",
    image:
      "https://images.unsplash.com/photo-1511884642898-4c92249e20b6?q=80&w=1200&auto=format&fit=crop",
    featured: true,
  },
  {
    id: crypto.randomUUID(),
    name: "Pit Lane Collection Polo",
    year: "1995",
    team: "Williams",
    driver: "David Coulthard",
    description:
      "Retro paddock polo with rich navy and gold detailing, made to celebrate the golden age of Formula One style.",
    image:
      "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1200&auto=format&fit=crop",
    featured: false,
  },
  {
    id: crypto.randomUUID(),
    name: "Rothmans Heritage Button Shirt",
    year: "1994",
    team: "Williams",
    driver: "Ayrton Senna Era",
    description:
      "A more formal retro piece that feels like motorsport history in wearable form, ideal for display in the collection.",
    image:
      "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=1200&auto=format&fit=crop",
    featured: false,
  },
];

const emptyForm: AdminFormState = {
  name: "",
  year: "",
  team: "Williams",
  driver: "",
  description: "",
  image: "",
  featured: false,
};

function loadItems(): CatalogueItem[] {
  if (typeof window === "undefined") return starterItems;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return starterItems;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? (parsed as CatalogueItem[]) : starterItems;
  } catch {
    return starterItems;
  }
}

function saveItems(items: CatalogueItem[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function getPassword(): string {
  if (typeof window === "undefined") return DEFAULT_PASSWORD;
  return localStorage.getItem(PASSWORD_KEY) || DEFAULT_PASSWORD;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

function Modal({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div className="max-h-[90vh] w-full overflow-auto" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

function ListingCard({ item, onOpen, isAdmin, onEdit, onDelete }: ListingCardProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      whileHover={{ y: -8 }}
      transition={{ duration: 0.35 }}
      className="group"
    >
      <div className="overflow-hidden rounded-[28px] border border-white/20 bg-white/10 shadow-2xl backdrop-blur-xl">
        <div className="relative aspect-[4/5] overflow-hidden">
          <img
            src={item.image}
            alt={item.name}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d2d62] via-transparent to-transparent" />

          {item.featured && (
            <div className="absolute left-4 top-4 rounded-full border border-white/30 bg-[#d3a53f] px-3 py-1 text-xs font-semibold text-[#0d2d62]">
              Featured
            </div>
          )}

          {isAdmin && (
            <div className="absolute right-4 top-4 flex gap-2">
              <button
                onClick={() => onEdit(item)}
                className="rounded-full bg-white/85 p-2 text-[#0d2d62] shadow-lg transition hover:scale-105"
                type="button"
              >
                <Pencil className="h-4 w-4" />
              </button>
              <button
                onClick={() => onDelete(item.id)}
                className="rounded-full bg-[#c33d3d]/90 p-2 text-white shadow-lg transition hover:scale-105"
                type="button"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          )}

          <button
            onClick={() => onOpen(item)}
            className="absolute inset-0"
            aria-label={`Open ${item.name}`}
            type="button"
          />
        </div>

        <div className="p-5 text-white">
          <div className="mb-2 flex items-center justify-between gap-3">
            <p className="text-xs uppercase tracking-[0.28em] text-[#f3e7bf]">{item.team}</p>
            <p className="text-xs text-white/70">{item.year}</p>
          </div>
          <h3 className="text-xl font-semibold leading-tight">{item.name}</h3>
          <p className="mt-2 line-clamp-2 text-sm text-white/75">{item.description}</p>
        </div>
      </div>
    </motion.div>
  );
}

function AdminForm({ open, onOpenChange, onSave, editingItem }: AdminFormProps) {
  const [form, setForm] = useState<AdminFormState>(emptyForm);

  useEffect(() => {
    if (editingItem) {
      setForm({
        name: editingItem.name,
        year: editingItem.year,
        team: editingItem.team,
        driver: editingItem.driver,
        description: editingItem.description,
        image: editingItem.image,
        featured: editingItem.featured,
      });
    } else {
      setForm(emptyForm);
    }
  }, [editingItem, open]);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    setForm((prev) => ({ ...prev, image: dataUrl }));
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>): void {
    e.preventDefault();
    if (!form.name || !form.image) return;

    onSave({
      id: editingItem?.id || crypto.randomUUID(),
      name: form.name,
      year: form.year,
      team: form.team,
      driver: form.driver,
      description: form.description,
      image: form.image,
      featured: form.featured,
    });

    onOpenChange(false);
  }

  return (
    <Modal open={open} onClose={() => onOpenChange(false)}>
      <div className="mx-auto max-w-2xl overflow-hidden rounded-[28px] bg-[#f7f2e7] shadow-2xl">
        <div className="grid md:grid-cols-[1.05fr_1.2fr]">
          <div className="relative min-h-[280px] bg-gradient-to-br from-[#163a74] via-[#1e4b94] to-[#d6b04a] p-8 text-white">
            <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle_at_20%_20%,white_1px,transparent_1px)] [background-size:16px_16px]" />
            <div className="relative z-10">
              <p className="text-xs uppercase tracking-[0.35em] text-[#f8eab6]">Michael's Archive</p>
              <h2 className="mt-3 text-3xl font-bold leading-tight">
                {editingItem ? "Edit listing" : "Create a new listing"}
              </h2>
              <p className="mt-4 text-sm text-white/80">
                Upload a photo from your phone, add the shirt name and details, and it will appear instantly in the catalogue.
              </p>
            </div>
          </div>

          <div className="p-6 md:p-8">
            <div className="mb-5 text-left">
              <h3 className="text-2xl font-bold text-[#0d2d62]">Catalogue editor</h3>
              <p className="text-[#3f4b64]">This is a catalogue only, so there are no prices or checkout elements.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                value={form.name}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="Shirt name"
                className="h-12 w-full rounded-2xl border border-[#d7d0c1] bg-white px-4 text-[#0d2d62] placeholder:text-[#6b7280] outline-none"
              />
              <div className="grid grid-cols-2 gap-4">
                <input
                  value={form.year}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setForm((p) => ({ ...p, year: e.target.value }))
                  }
                  placeholder="Year"
                  className="h-12 w-full rounded-2xl border border-[#d7d0c1] bg-white px-4 text-[#0d2d62] placeholder:text-[#6b7280] outline-none"
                />
                <input
                  value={form.team}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setForm((p) => ({ ...p, team: e.target.value }))
                  }
                  placeholder="Team"
                  className="h-12 w-full rounded-2xl border border-[#d7d0c1] bg-white px-4 text-[#0d2d62] placeholder:text-[#6b7280] outline-none"
                />
              </div>
              <input
                value={form.driver}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setForm((p) => ({ ...p, driver: e.target.value }))
                }
                placeholder="Driver / era"
                className="h-12 w-full rounded-2xl border border-[#d7d0c1] bg-white px-4 text-[#0d2d62] placeholder:text-[#6b7280] outline-none"
              />
              <textarea
                value={form.description}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                  setForm((p) => ({ ...p, description: e.target.value }))
                }
                placeholder="Short description"
                className="min-h-[110px] w-full rounded-2xl border border-[#d7d0c1] bg-white px-4 py-3 text-sm text-[#0d2d62] placeholder:text-[#6b7280] outline-none"
              />

              <div className="rounded-2xl border border-dashed border-[#c7bca6] bg-white p-4">
                <label className="flex cursor-pointer items-center gap-3 text-[#0d2d62]">
                  <Upload className="h-5 w-5" />
                  <span className="font-medium">Upload photo</span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
                <p className="mt-2 text-xs text-[#6b7280]">Works well on phone — choose directly from camera roll.</p>
              </div>

              {form.image && (
                <div className="overflow-hidden rounded-2xl border border-[#ddd3bd]">
                  <img src={form.image} alt="Preview" className="h-48 w-full object-cover" />
                </div>
              )}

              <label className="flex items-center gap-3 text-sm text-[#243250]">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setForm((p) => ({ ...p, featured: e.target.checked }))
                  }
                />
                Mark as featured
              </label>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="rounded-2xl bg-[#0d2d62] px-5 py-3 font-medium text-white transition hover:bg-[#163a74]"
                >
                  Save listing
                </button>
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  className="rounded-2xl border border-[#d7d0c1] px-5 py-3 font-medium text-[#243250] transition hover:bg-white"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Modal>
  );
}

export default function MichaelRothmansCatalogue() {
  const [items, setItems] = useState<CatalogueItem[]>(starterItems);
  const [query, setQuery] = useState<string>("");
  const [selectedItem, setSelectedItem] = useState<CatalogueItem | null>(null);
  const [adminOpen, setAdminOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<CatalogueItem | null>(null);
  const [loginOpen, setLoginOpen] = useState<boolean>(false);
  const [passwordInput, setPasswordInput] = useState<string>("");
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string>("");

  useEffect(() => {
    const loaded = loadItems();
    setItems(loaded);
  }, []);

  useEffect(() => {
    if (items.length) saveItems(items);
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item: CatalogueItem) => {
      const haystack = `${item.name} ${item.team} ${item.driver} ${item.year} ${item.description}`.toLowerCase();
      return haystack.includes(query.toLowerCase());
    });
  }, [items, query]);

  function handleSave(item: CatalogueItem): void {
    setItems((prev: CatalogueItem[]) => {
      const exists = prev.some((p) => p.id === item.id);
      if (exists) return prev.map((p) => (p.id === item.id ? item : p));
      return [item, ...prev];
    });
    setEditingItem(null);
  }

  function handleDelete(id: string): void {
    const confirmed = window.confirm("Delete this listing from the archive?");
    if (!confirmed) return;
    setItems((prev: CatalogueItem[]) => prev.filter((item) => item.id !== id));
  }

  function handleLogin(): void {
    if (passwordInput === getPassword()) {
      setIsAdmin(true);
      setLoginOpen(false);
      setPasswordInput("");
      setLoginError("");
      return;
    }
    setLoginError("Incorrect password");
  }

  return (
    <div className="min-h-screen overflow-hidden bg-[#07172f] text-white">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top,_rgba(231,210,138,0.24),_transparent_28%),linear-gradient(135deg,#06142a_0%,#0d2d62_42%,#173a76_68%,#08192c_100%)]" />
      <div className="fixed inset-0 -z-10 opacity-20 [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:48px_48px]" />
      <div className="pointer-events-none fixed inset-0 -z-10 opacity-[0.08] mix-blend-soft-light [background-image:url('https://images.unsplash.com/photo-1518546305927-5a555bb7020d?q=80&w=1200&auto=format&fit=crop')] bg-cover bg-center" />

      <header className="relative px-6 pb-10 pt-8 md:px-10 lg:px-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="mx-auto max-w-7xl"
        >
          <div className="flex flex-col gap-5 rounded-[34px] border border-[#e9d9a3]/20 bg-gradient-to-br from-white/12 to-[#d6b04a]/[0.07] p-5 shadow-2xl backdrop-blur-2xl md:p-7">
            <div className="flex flex-wrap items-center gap-3 border-b border-white/10 pb-4 text-[11px] uppercase tracking-[0.35em] text-[#f3e7bf]/80">
              <span>Williams Era</span>
              <span>•</span>
              <span>Heritage Collection</span>
              <span>•</span>
              <span>Private Viewing</span>
            </div>
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs uppercase tracking-[0.28em] text-[#f3e7bf]">
                  <ShieldCheck className="h-4 w-4" />
                  Private vintage F1 archive
                </div>
                <h1 className="text-4xl font-black tracking-tight md:text-6xl">
                  Michael&apos;s <span className="text-[#f0d27a]">Vintage F1</span> Rothmans Archive
                </h1>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-white/75 md:text-base">
                  A private showcase for a curated collection of retro Formula One shirts — styled like a late-1990s paddock brochure with Rothmans-inspired colours, soft glow, and collector-grade presentation.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {!isAdmin ? (
                  <button
                    onClick={() => setLoginOpen(true)}
                    className="rounded-full bg-[#d6b04a] px-5 py-3 font-medium text-[#0d2d62] transition hover:bg-[#e2bf62]"
                    type="button"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Lock className="h-4 w-4" />
                      Michael sign in
                    </span>
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        setEditingItem(null);
                        setAdminOpen(true);
                      }}
                      className="rounded-full bg-white px-5 py-3 font-medium text-[#0d2d62] transition hover:bg-white/90"
                      type="button"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Plus className="h-4 w-4" />
                        New listing
                      </span>
                    </button>
                    <button
                      onClick={() => setIsAdmin(false)}
                      className="rounded-full border border-white/30 bg-white/10 px-5 py-3 font-medium text-white transition hover:bg-white/15"
                      type="button"
                    >
                      <span className="inline-flex items-center gap-2">
                        <LogOut className="h-4 w-4" />
                        Sign out
                      </span>
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-[1.3fr_0.7fr]">
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/60" />
                <input
                  value={query}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
                  placeholder="Search by shirt, era, team, driver..."
                  className="h-14 w-full rounded-full border border-white/15 bg-[#f8f2e5]/12 pl-12 pr-4 text-white placeholder:text-white/60 outline-none"
                />
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="rounded-3xl border border-white/15 bg-white/10 p-4">
                  <p className="text-2xl font-bold text-[#f0d27a]">{items.length}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.22em] text-white/70">Pieces</p>
                </div>
                <div className="rounded-3xl border border-white/15 bg-white/10 p-4">
                  <p className="text-2xl font-bold text-[#f0d27a]">{items.filter((i) => i.featured).length}</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.22em] text-white/70">Featured</p>
                </div>
                <div className="rounded-3xl border border-white/15 bg-white/10 p-4">
                  <p className="text-2xl font-bold text-[#f0d27a]">Locked</p>
                  <p className="mt-1 text-xs uppercase tracking-[0.22em] text-white/70">Access</p>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </header>

      <main className="mx-auto max-w-7xl px-6 pb-20 md:px-10 lg:px-16">
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.6 }}
          className="mb-10 grid gap-5 md:grid-cols-3"
        >
          <div className="rounded-[30px] border border-white/15 bg-gradient-to-br from-white/14 to-white/5 p-6 backdrop-blur-xl">
            <p className="text-xs uppercase tracking-[0.28em] text-[#f4e3a6]">Design language</p>
            <h2 className="mt-3 text-2xl font-bold">Vintage paddock aesthetic</h2>
            <p className="mt-3 text-sm leading-7 text-white/75">
              Cream, faded gold, royal blue and deep navy create the feel of an old Formula One team brochure instead of a modern online store.
            </p>
          </div>
          <div className="rounded-[30px] border border-white/15 bg-gradient-to-br from-white/14 to-white/5 p-6 backdrop-blur-xl">
            <p className="text-xs uppercase tracking-[0.28em] text-[#f4e3a6]">Phone-friendly editing</p>
            <h2 className="mt-3 text-2xl font-bold">Collector notes and uploads</h2>
            <p className="mt-3 text-sm leading-7 text-white/75">
              Michael can sign in, add a shirt, upload a photo directly from his phone, and update descriptions without touching code.
            </p>
          </div>
          <div className="rounded-[30px] border border-white/15 bg-gradient-to-br from-white/14 to-white/5 p-6 backdrop-blur-xl">
            <p className="text-xs uppercase tracking-[0.28em] text-[#f4e3a6]">Catalogue only</p>
            <h2 className="mt-3 text-2xl font-bold">Archive, not storefront</h2>
            <p className="mt-3 text-sm leading-7 text-white/75">
              This stays clean and collector-focused, built purely to present the archive beautifully to private customers.
            </p>
          </div>
        </motion.section>

        <section className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence>
            {filteredItems.map((item: CatalogueItem) => (
              <ListingCard
                key={item.id}
                item={item}
                onOpen={setSelectedItem}
                isAdmin={isAdmin}
                onEdit={(chosenItem: CatalogueItem) => {
                  setEditingItem(chosenItem);
                  setAdminOpen(true);
                }}
                onDelete={handleDelete}
              />
            ))}
          </AnimatePresence>
        </section>

        {!filteredItems.length && (
          <div className="mt-12 rounded-[28px] border border-white/15 bg-white/10 p-10 text-center backdrop-blur-xl">
            <p className="text-2xl font-semibold">No listings found</p>
            <p className="mt-3 text-white/70">Try a different search term or add a new piece to the archive.</p>
          </div>
        )}
      </main>

      <footer className="border-t border-white/10 px-6 py-8 text-center text-sm text-white/55 md:px-10 lg:px-16">
        Michael&apos;s private vintage Formula One shirt archive • Rothmans-inspired collector presentation
      </footer>

      <Modal open={selectedItem !== null} onClose={() => setSelectedItem(null)}>
        {selectedItem && (
          <div className="mx-auto max-w-5xl overflow-hidden rounded-[32px] bg-[#091a33] text-white shadow-2xl">
            <div className="grid md:grid-cols-[1.05fr_0.95fr]">
              <div className="relative min-h-[360px] bg-black">
                <img src={selectedItem.image} alt={selectedItem.name} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
              </div>
              <div className="p-7 md:p-9">
                <div className="mb-4 flex flex-wrap gap-2">
                  <span className="rounded-full bg-[#d6b04a] px-3 py-1 text-sm font-medium text-[#0d2d62]">{selectedItem.team}</span>
                  <span className="rounded-full border border-white/25 px-3 py-1 text-sm text-white">{selectedItem.year}</span>
                </div>
                <h3 className="text-3xl font-bold leading-tight">{selectedItem.name}</h3>
                <p className="mt-3 text-sm uppercase tracking-[0.22em] text-[#f3e7bf]">{selectedItem.driver}</p>
                <p className="mt-6 text-base leading-8 text-white/80">{selectedItem.description}</p>

                <div className="mt-8 grid grid-cols-2 gap-4">
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-[0.22em] text-white/55">Category</p>
                    <p className="mt-2 font-medium">Retro F1 Shirt</p>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-white/5 p-4">
                    <p className="text-xs uppercase tracking-[0.22em] text-white/55">Display</p>
                    <p className="mt-2 font-medium">Private Catalogue</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={loginOpen} onClose={() => setLoginOpen(false)}>
        <div className="mx-auto max-w-md rounded-[28px] bg-[#f7f1e6] p-8 shadow-2xl">
          <div>
            <h3 className="text-2xl font-bold text-[#0d2d62]">Michael sign in</h3>
            <p className="text-[#42506b]">Sign in to add or edit catalogue listings.</p>
          </div>
          <div className="space-y-4 pt-4">
            <input
              type="password"
              value={passwordInput}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPasswordInput(e.target.value)}
              placeholder="Enter password"
              className="h-12 w-full rounded-2xl border border-[#d7d0c1] bg-white px-4 text-[#0d2d62] placeholder:text-[#6b7280] outline-none"
            />
            {loginError && <p className="text-sm text-red-600">{loginError}</p>}
            <button
              onClick={handleLogin}
              className="h-12 w-full rounded-2xl bg-[#0d2d62] font-medium text-white transition hover:bg-[#163a74]"
              type="button"
            >
              Unlock editor
            </button>
            <p className="text-xs leading-6 text-[#6b7280]">
              Default password is set in the code as <span className="font-semibold">michaelf1</span>. Change it before going live.
            </p>
          </div>
        </div>
      </Modal>

      <AdminForm
        open={adminOpen}
        onOpenChange={(open: boolean) => {
          setAdminOpen(open);
          if (!open) setEditingItem(null);
        }}
        onSave={handleSave}
        editingItem={editingItem}
      />

      <div className="fixed bottom-5 right-5 flex flex-col gap-3">
        {isAdmin && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setEditingItem(null);
              setAdminOpen(true);
            }}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-[#d6b04a] text-[#0d2d62] shadow-2xl"
            type="button"
          >
            <Camera className="h-7 w-7" />
          </motion.button>
        )}
        {selectedItem && (
          <button
            onClick={() => setSelectedItem(null)}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-xl"
            type="button"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
}
