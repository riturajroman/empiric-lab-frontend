"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { adminNavigation, type AdminNavMenu, type AdminNavItem } from "@/lib/admin-api";
import { Button, Card, Field, Input, PageHeader, Select, Spinner } from "@/components/admin/ui";
import { useToast, errorMessage } from "@/components/admin/Toast";
import { useAdminAuth } from "@/contexts/AdminAuthContext";

export default function AdminNavigationPage() {
  const toast = useToast();
  const { user } = useAdminAuth();
  const canManage = user?.role === "SUPER_ADMIN";
  const [menus, setMenus] = useState<AdminNavMenu[]>([]);
  const [loading, setLoading] = useState(true);
  const [newMenuKey, setNewMenuKey] = useState("");
  const [creatingMenu, setCreatingMenu] = useState(false);

  useEffect(() => {
    let cancelled = false;
    adminNavigation
      .listMenus()
      .then((data) => !cancelled && setMenus(data))
      .catch((err) => !cancelled && toast.error(errorMessage(err, "Could not load menus.")))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleCreateMenu(e: React.FormEvent) {
    e.preventDefault();
    if (!newMenuKey) return;
    setCreatingMenu(true);
    try {
      const menu = await adminNavigation.createMenu(newMenuKey);
      setMenus((prev) => [...prev, { ...menu, items: menu.items ?? [] }]);
      setNewMenuKey("");
      toast.success("Menu created.");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setCreatingMenu(false);
    }
  }

  function handleItemsChange(menuId: string, items: AdminNavItem[]) {
    setMenus((prev) => prev.map((m) => (m.id === menuId ? { ...m, items } : m)));
  }

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Spinner />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Header & Footer Navigation"
        description="Menus power both the header links/dropdowns and footer link groups — each menu is identified by its key (e.g. 'primary', 'footer-company')."
      />

      <div className="space-y-6">
        {menus.map((menu) => (
          <MenuCard key={menu.id} menu={menu} canManage={canManage} onItemsChange={(items) => handleItemsChange(menu.id, items)} />
        ))}

        {canManage ? (
          <Card>
            <h3 className="font-heading text-sm font-bold text-slate-900">Create a new menu</h3>
            <form className="mt-3 flex items-end gap-2" onSubmit={handleCreateMenu}>
              <Field label="Menu key" hint="e.g. footer-company, footer-resources">
                <Input value={newMenuKey} onChange={(e) => setNewMenuKey(e.target.value)} placeholder="primary" />
              </Field>
              <Button type="submit" loading={creatingMenu}>
                <Plus className="size-4" /> Create menu
              </Button>
            </form>
          </Card>
        ) : null}
      </div>
    </div>
  );
}

function MenuCard({
  menu,
  canManage,
  onItemsChange,
}: {
  menu: AdminNavMenu;
  canManage: boolean;
  onItemsChange: (items: AdminNavItem[]) => void;
}) {
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const items = menu.items ?? [];

  async function addItem() {
    setAdding(true);
    try {
      const item = await adminNavigation.addItem(menu.key, { label: "New link", href: "/", order: items.length });
      onItemsChange([...items, item]);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setAdding(false);
    }
  }

  async function updateItem(id: string, data: Partial<AdminNavItem>) {
    try {
      const updated = await adminNavigation.updateItem(id, data);
      onItemsChange(items.map((i) => (i.id === id ? updated : i)));
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  async function removeItem(id: string) {
    try {
      await adminNavigation.deleteItem(id);
      onItemsChange(items.filter((i) => i.id !== id));
      toast.success("Removed.");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  return (
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-heading text-sm font-bold text-slate-900">{menu.label || menu.key}</h3>
          <p className="text-xs text-slate-500">key: {menu.key}</p>
        </div>
        {canManage ? (
          <Button variant="secondary" loading={adding} onClick={addItem}>
            <Plus className="size-4" /> Add link
          </Button>
        ) : null}
      </div>

      <div className="mt-4 space-y-2">
        {items.length === 0 ? <p className="text-sm text-slate-400">No links yet.</p> : null}
        {items
          .slice()
          .sort((a, b) => a.order - b.order)
          .map((item) => (
            <div key={item.id} className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 p-3 sm:grid-cols-[1fr_1fr_auto_auto_auto]">
              <Input value={item.label} onChange={(e) => updateItem(item.id, { label: e.target.value })} disabled={!canManage} placeholder="Label" />
              <Input value={item.href} onChange={(e) => updateItem(item.id, { href: e.target.value })} disabled={!canManage} placeholder="/path" />
              <Input
                type="number"
                value={item.order}
                onChange={(e) => updateItem(item.id, { order: Number(e.target.value) })}
                disabled={!canManage}
                className="w-20"
                title="Order"
              />
              <Select value={item.parentId ?? ""} onChange={(e) => updateItem(item.id, { parentId: e.target.value || null })} disabled={!canManage} className="w-40">
                <option value="">Top-level</option>
                {items
                  .filter((i) => i.id !== item.id)
                  .map((i) => (
                    <option key={i.id} value={i.id}>
                      Under: {i.label}
                    </option>
                  ))}
              </Select>
              {canManage ? (
                <Button variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => removeItem(item.id)}>
                  <Trash2 className="size-3.5" />
                </Button>
              ) : null}
            </div>
          ))}
      </div>
    </Card>
  );
}
