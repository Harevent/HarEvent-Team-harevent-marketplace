import AdminPagination from "./AdminPagination";
import { useEffect, useMemo, useState } from "react";

import {
  Pencil,
  Plus,
  Trash2,
  X,
  Search,
  Layers,
} from "lucide-react";
import {
  getAdminCategories,
  getAdminEventCategories,
  createAdminCategory,
  updateAdminCategory,
  deleteAdminCategory,
  createAdminEventCategory,
  updateAdminEventCategory,
  deleteAdminEventCategory,
} from "../../services/categoryService";

function generateSlug(name) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function emptyEvent() {
  return {
    id: "",
    name: "",
    description: "",
    displayOrder: 1,
    active: true,
    vendorCategoryIds: [],
  };
}
function emptyVendor() {
  return {
    id: "",
    name: "",
    description: "",
    displayOrder: 1,
    active: true,
  };
}
function emptySub() {
  return {
    id: "",
    name: "",
    vendorCategoryId: "",
    vendorCategoryName: "",
    active: true,
  };
}



export default function CategoryManagement({
  activeSub,
  eventCategories,
  setEventCategories,
  vendorCategories,
  setVendorCategories,
  subcategories,
  setSubcategories,
  vendors = [],
}) {
  const [type, setType] = useState("event");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [parent, setParent] = useState("all");
  const [formType, setFormType] = useState(null); // event|vendor|sub
  const [draft, setDraft] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailTab, setDetailTab] = useState("details");
  const [previousEvent, setPreviousEvent] = useState(null);
  const [links, setLinks] = useState([]);
  const [linkNotice, setLinkNotice] = useState("");
// Load categories from backend on mount
  useEffect(() => {
  let cancelled = false;

  const loadCategories = async () => {
    try {
   const [response, eventResponse] = await Promise.all([
  getAdminCategories(),
  getAdminEventCategories(),
]);

if (cancelled) return;

const categories = response.data || [];
const eventTypes = eventResponse.data || [];

const mappedEvents = eventTypes.map((event, index) => ({
  id: event._id,
  name: event.name,
  slug: event.slug,
  image: event.imageUrl || "",
  description: event.description || "",
  displayOrder: index + 1,
  active: event.isActive,
  vendorCategoryIds: event.vendorCategoryIds || [],
}));

setEventCategories(mappedEvents);

      const mainCategories = categories.filter(
        (category) => !category.parentId,
      );

      const mappedVendors = mainCategories.map((category) => ({
        id: category._id,
        name: category.name,
        image: category.imageUrl || "",
        description: category.description || "",
        displayOrder: category.sortOrder ?? 1,
        active: category.isActive,
      }));

      const mappedSubcategories = categories
        .filter((category) => category.parentId)
        .map((category) => ({
          id: category._id,
          name: category.name,
          vendorCategoryId: category.parentId.toString(),
          vendorCategoryName:
            mainCategories.find(
              (parent) =>
                parent._id.toString() === category.parentId.toString(),
            )?.name || "",
          active: category.isActive,
        }));

      setVendorCategories(mappedVendors);
      setSubcategories(mappedSubcategories);
    } catch (error) {
      console.error("Failed to load admin categories:", error);
    }
  };

  loadCategories();

  return () => {
    cancelled = true;
  };
}, [setEventCategories, setVendorCategories, setSubcategories]);

function openDetail(item) {
  setPreviousEvent(null);
  setDetailTab("details");
  setDetail({ type, item });
  setLinkNotice("");

  if (type === "event") {
    const associatedIds = (item.vendorCategoryIds || []).map(String);

    const associatedNames = vendorCategories
      .filter((category) => associatedIds.includes(String(category.id)))
      .map((category) => category.name);

    setLinks(associatedNames);
  }
}
  function addSubcategory(category) {
    setFormType("sub");
    setEditingId(null);
    setDraft({ ...emptySub(), vendorCategoryId: category.id });
  }
  function renderDetail() {
    if (!detail) return null;
    const { item, type: detailType } = detail;
    const categoryNames = detailType === "event" ? links : [item.name];
   const matchingVendors = vendors.filter((v) => {
  const vendorCategoryNames = Array.isArray(v.category)
    ? v.category
    : String(v.category || "")
        .split(",")
        .map((name) => name.trim());

  return vendorCategoryNames.some((name) =>
    categoryNames.includes(name),
  );
});
  const options = [
  ...new Set([
    ...vendorCategories.map((v) => v.name),
    ...links,
  ]),
].sort();
    const children = subcategories.filter(
      (s) => s.vendorCategoryId === item.id,
    );
    return (
      <div
        className="vm-modal-wrap"
        role="dialog"
        aria-modal="true"
        aria-label={`Manage ${item.name}`}
      >
        <button
          type="button"
          className="vm-modal-backdrop"
          aria-label="Close category details"
          onClick={() => setDetail(null)}
        />
        <div className="vm-modal category-manage-modal">
          <div className="vm-modal-head category-manage-head">
            <div>
              <span className="category-manage-kicker">
                {detailType === "event" ? "Event category" : "Vendor category"}
              </span>
              <h3>{item.name}</h3>
              <p>
                {detailType === "event"
                  ? "Manage associated vendor categories and view matching vendors."
                  : "Manage services and view vendors in this category."}
              </p>
            </div>
            <button
              className="ad-icon-btn"
              onClick={() => setDetail(null)}
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
          {previousEvent && detailType === "vendor" && (
            <button
              className="ad-text-btn"
              onClick={() => {
                setDetail({ type: "event", item: previousEvent });
                setDetailTab("details");
                setPreviousEvent(null);
              }}
            >
              ← Back to {previousEvent.name}
            </button>
          )}
          <div
            className="ad-workspace-tabs category-manage-tabs"
            role="tablist"
            aria-label="Category details"
          >
            <button
              role="tab"
              aria-selected={detailTab === "details"}
              className={detailTab === "details" ? "is-active" : ""}
              onClick={() => setDetailTab("details")}
            >
              {detailType === "event" ? "Associations" : "Subcategories"}
            </button>
            <button
  role="tab"
  aria-selected={detailTab === "vendors"}
  className={detailTab === "vendors" ? "is-active" : ""}
  onClick={() => setDetailTab("vendors")}
>
  Vendors · {matchingVendors.length}
</button>
          </div>
          {detailTab === "details" &&
            (detailType === "event" ? (
              <section className="ad-section-stack">
              
                <div className="ad-permission-checks">
                  {options.map((name) => (
                    <label className="ad-check-label" key={name}>
                      <input
                        type="checkbox"
                        checked={links.includes(name)}
                        onChange={(e) => {
                          setLinks((prev) =>
                            e.target.checked
                              ? [...prev, name]
                              : prev.filter((n) => n !== name),
                          );
                          setLinkNotice("");
                        }}
                      />
                      {name}
                    </label>
                  ))}
                </div>
           <div className="flex items-center justify-end gap-3">
  <button
    type="button"
    className="ad-btn ad-btn-primary"
    onClick={async () => {
      try {
        const vendorCategoryIds = links
          .map((name) =>
            vendorCategories.find(
              (category) => category.name === name
            )?.id
          )
          .filter(Boolean);

        await updateAdminEventCategory(item.id, {
          vendorCategoryIds,
        });

        const eventResponse = await getAdminEventCategories();

const eventTypes = (eventResponse.data || []).sort((a, b) =>
  a.name.localeCompare(b.name, undefined, {
    sensitivity: "base",
  })
);

        const mappedEvents = eventTypes.map((event, index) => ({
          id: event._id,
          name: event.name,
          slug: event.slug,
          description: event.description || "",
          displayOrder: index + 1,
          active: event.isActive,
          vendorCategoryIds: event.vendorCategoryIds || [],
        }));

        setEventCategories(mappedEvents);

        const updatedEvent = mappedEvents.find(
          (event) => event.id === item.id
        );

        if (updatedEvent) {
          const selectedCategories = vendorCategories
            .filter((category) =>
              updatedEvent.vendorCategoryIds
                .map(String)
                .includes(String(category.id))
            )
            .map((category) => category.name);

          setLinks(selectedCategories);
          setDetail({ type: "event", item: updatedEvent });
        }

        setLinkNotice("Category associations saved successfully.");
      } catch (error) {
        console.error("Failed to save event associations:", error);
        setLinkNotice(error.message || "Unable to save associations.");
      }
    }}
  >
    Save
  </button>

  <button
  type="button"
  className={`ad-btn ${
  item.active
    ? "ad-btn-ghost"
    : "bg-green-600 text-white hover:bg-green-700"
}`}
  onClick={async () => {
    const nextActive = !item.active;

    try {
      await updateAdminEventCategory(item.id, {
        isActive: nextActive,
      });

      const updatedEvent = {
        ...item,
        active: nextActive,
      };

      setEventCategories((prev) =>
        prev.map((event) =>
          event.id === item.id ? updatedEvent : event
        )
      );

      setDetail({ type: "event", item: updatedEvent });

      setLinkNotice(
        nextActive
          ? "Event category activated."
          : "Event category deactivated."
      );
    } catch (error) {
      console.error(error);
      setLinkNotice(error.message || "Unable to update status.");
    }
  }}
>
  {item.active ? "Inactive" : "Activate"}
</button>
</div>
                {linkNotice && <p role="status">{linkNotice}</p>}
              </section>
            ) : (
              <section className="ad-section-stack">
                <div className="ad-panel-head">
                  <h4>Subcategories</h4>
                  <button
                    className="ad-btn ad-btn-primary"
                    onClick={() => addSubcategory(item)}
                  >
                    <Plus size={14} /> Add subcategory
                  </button>
                </div>
                {children.length ? (
                  children.map((child) => (
                    <div className="ad-review-item" key={child.id}>
                      <span className="ad-review-copy">{child.name}</span>
                      <button
                        className="ad-btn ad-btn-ghost"
                        onClick={() => openEdit("sub", child)}
                      >
                        <Pencil size={14} /> Edit
                      </button>
                    </div>
                  ))
                ) : (
                  <p>No subcategories yet.</p>
                )}
              </section>
            ))}
          {detailTab === "vendors" && (
            <section className="ad-section-stack">
              <h4>
                Vendors in{" "}
                {detailType === "event"
                  ? "associated categories"
                  : "this category"}{" "}
                · {matchingVendors.length}
              </h4>
              <AdminPagination
                items={matchingVendors}
                pageSize={8}
                resetKey={item.id}
              >
                {(pageItems) =>
                  matchingVendors.length ? (
                    pageItems.map((v) => (
                      <div className="ad-review-item" key={v.vendorId}>
                        <div>
                          <p className="ad-vendor-name">{v.businessName}</p>
                          <p className="ad-vendor-meta">
                            {v.category} · {v.city}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p>No matching vendors in the admin directory.</p>
                  )
                }
              </AdminPagination>
            </section>
          )}
        </div>
      </div>
    );
  }

  const sortedEvents = useMemo(
    () => [...eventCategories].sort((a, b) => a.displayOrder - b.displayOrder),
    [eventCategories],
  );
 const sortedVendors = useMemo(
  () =>
    [...vendorCategories].sort((a, b) =>
      a.name.localeCompare(b.name, undefined, {
        sensitivity: "base",
      })
    ),
  [vendorCategories],
);

  function openNew(type) {
    setFormType(type);
    setEditingId(null);
    setDraft(
      type === "event"
        ? { ...emptyEvent(), displayOrder: eventCategories.length + 1 }
        : type === "vendor"
          ? { ...emptyVendor(), displayOrder: vendorCategories.length + 1 }
          : emptySub(),
    );
  }
  function openEdit(type, item) {
    setFormType(type);
    setEditingId(item.id);
    setDraft({ ...item });
  }
  function closeForm() {
    setFormType(null);
    setDraft(null);
    setEditingId(null);
  }

async function save() {
  if (!draft?.name?.trim() || (formType === "sub" && !draft.vendorCategoryId)) {
    return;
  }

  const name = draft.name.trim();

  try {
    if (formType === "vendor" || formType === "sub") {
      const isSubcategory = formType === "sub";

      const payload = {
        name,
        slug: generateSlug(name),
        description: isSubcategory ? "" : draft.description || "",
        sortOrder: isSubcategory
          ? 1
          : Number(draft.displayOrder) || 1,
        isActive: Boolean(draft.active),
        ...(isSubcategory
          ? { parentId: draft.vendorCategoryId }
          : {}),
      };

      if (editingId) {
        await updateAdminCategory(editingId, payload);
      } else {
        await createAdminCategory(payload);
      }

      const response = await getAdminCategories();
      const categories = response.data || [];

      const mainCategories = categories.filter(
        (category) => !category.parentId,
      );

      setVendorCategories(
        mainCategories.map((category) => ({
          id: category._id,
          name: category.name,
          description: category.description || "",
          displayOrder: category.sortOrder ?? 1,
          active: category.isActive,
        })),
      );

      setSubcategories(
        categories
          .filter((category) => category.parentId)
          .map((category) => ({
            id: category._id,
            name: category.name,
            vendorCategoryId: category.parentId.toString(),
            vendorCategoryName:
              mainCategories.find(
                (parent) =>
                  parent._id.toString() === category.parentId.toString(),
              )?.name || "",
            active: category.isActive,
          })),
      );

      if (formType === "vendor" && detail?.type === "vendor") {
        const updatedVendor = mainCategories.find(
          (category) => category._id === detail.item.id,
        );

        if (updatedVendor) {
          setDetail({
            type: "vendor",
            item: {
              ...detail.item,
              name: updatedVendor.name,
            },
          });
        }
      }

      closeForm();
      return;
    }

    const payload = {
  name,
  slug: generateSlug(name),
  description: draft.description || "",
  vendorCategoryIds: draft.vendorCategoryIds || [],
  isActive: Boolean(draft.active),
};

if (editingId) {
  await updateAdminEventCategory(editingId, payload);
} else {
  await createAdminEventCategory(payload);
}

const eventResponse = await getAdminEventCategories();

const eventTypes = (eventResponse.data || []).sort((a, b) =>
  a.name.localeCompare(b.name, undefined, {
    sensitivity: "base",
  })
);

setEventCategories(
  eventTypes.map((event, index) => ({
    id: event._id,
    name: event.name,
    slug: event.slug,
    description: event.description || "",
    displayOrder: index + 1,
    active: event.isActive,
    vendorCategoryIds: event.vendorCategoryIds || [],
  })),
);

closeForm();
return;

  } catch (error) {
    console.error("Failed to save category:", error);
    alert(error.message || "Unable to save category.");
  }
}

async function remove(type, id) {
  if (!window.confirm("Delete this item?")) return;

  try {
    if (type === "event") {
      await deleteAdminEventCategory(id);

      const eventResponse = await getAdminEventCategories();
      const eventTypes = eventResponse.data || [];

      setEventCategories(
        eventTypes.map((event, index) => ({
          id: event._id,
          name: event.name,
          slug: event.slug,
          description: event.description || "",
          displayOrder: index + 1,
          active: event.isActive,
          vendorCategoryIds: event.vendorCategoryIds || [],
        })),
      );

      if (detail?.item?.id === id) {
        setDetail(null);
      }

      return;
    }

    await deleteAdminCategory(id);

    const response = await getAdminCategories();
    const categories = response.data || [];

    const mainCategories = categories.filter(
      (category) => !category.parentId,
    );

    setVendorCategories(
      mainCategories.map((category) => ({
        id: category._id,
        name: category.name,
        description: category.description || "",
        displayOrder: category.sortOrder ?? 1,
        active: category.isActive,
      })),
    );

    setSubcategories(
      categories
        .filter((category) => category.parentId)
        .map((category) => ({
          id: category._id,
          name: category.name,
          vendorCategoryId: category.parentId.toString(),
          vendorCategoryName:
            mainCategories.find(
              (parent) =>
                parent._id.toString() === category.parentId.toString(),
            )?.name || "",
          active: category.isActive,
        })),
    );

    if (detail?.item?.id === id) {
      setDetail(null);
    }
  } catch (error) {
    console.error("Failed to delete category:", error);
    window.alert(error.message || "Unable to delete category.");
  }
}

  function renderForm() {
    if (!draft) return null;
    const title = `${editingId ? "Edit" : "Add"} ${formType === "event" ? "Event Category" : formType === "vendor" ? "Vendor Category" : "Subcategory"}`;
    const field = { display: "grid", gap: 6, minWidth: 0 };
    const label = { fontSize: 12, fontWeight: 600, color: "#615555" };
    const control = {
      height: 44,
      border: "1px solid #d8d9d4",
      borderRadius: 10,
      padding: "0 12px",
      font: "inherit",
      width: "100%",
      minWidth: 0,
      boxSizing: "border-box",
      background: "#fff",
      color: "#2c0b1e",
    };
   
    return (
      <div
        className="vm-modal-wrap"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <button
          type="button"
          className="vm-modal-backdrop"
          aria-label="Close form"
          onClick={closeForm}
        />
<div
  className="vm-modal"
  style={{
    width: "min(540px, calc(100% - 32px))",
    padding: "28px",
    borderRadius: "18px",
  }}
>          <div className="vm-modal-head">
            <div>
              <h3>{title}</h3>
              <p>Update the details for this category.</p>
            </div>
            <button
              type="button"
              className="ad-icon-btn"
              onClick={closeForm}
              aria-label="Close"
            >
              <X size={18} />
            </button>
          </div>
          <div className="ad-form-grid-2">
            <label
style={{ ...field, gridColumn: "1 / -1" }}            >
              <span style={label}>
                Name <span style={{ color: "#b4424f" }}>*</span>
              </span>
              <input
                value={draft.name}
                onChange={(e) =>
                  setDraft((p) => ({ ...p, name: e.target.value }))
                }
               placeholder={
  formType === "event"
    ? "Enter event name"
    : formType === "vendor"
      ? "Enter category name"
      : formType === "sub"
        ? "Enter subcategory name"
        : "Enter service name"
}
                style={control}
              />
            </label>

 

            {formType === "sub" && (
              <label style={field}>
                <span style={label}>Assign to vendor category</span>
                <select
                  value={draft.vendorCategoryId}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      vendorCategoryId: e.target.value,
                    }))
                  }
                  style={control}
                >
                  <option value="">Select category</option>
                  {vendorCategories.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
              </label>
            )}

         

  
          </div>
          <div className="vm-modal-actions">
            <button
              type="button"
              className="ad-btn ad-btn-ghost"
              onClick={closeForm}
            >
              Cancel
            </button>
            <button
              type="button"
              className="ad-btn ad-btn-primary"
              onClick={save}
              disabled={
                !draft.name.trim() ||
                (formType === "sub" && !draft.vendorCategoryId)
              }
            >
              Save changes
            </button>
          </div>
        </div>
      </div>
    );
  }

const sortedSubcategories = useMemo(
  () =>
    [...subcategories].sort((a, b) =>
      a.name.localeCompare(b.name, undefined, {
        sensitivity: "base",
      })
    ),
  [subcategories],
);

const items =
  type === "event"
    ? sortedEvents
    : type === "vendor"
      ? sortedVendors
      : sortedSubcategories;
  const title =
    type === "event"
      ? "Event categories"
      : type === "vendor"
        ? "Vendor categories"
        : "Subcategories";
  const singular =
    type === "event"
      ? "Event category"
      : type === "vendor"
        ? "Vendor category"
        : "Subcategory";
  const filtered = items.filter((item) => {
    const parentName =
      vendorCategories.find((v) => v.id === item.vendorCategoryId)?.name || "";
     return (!query.trim() || [item.name, parentName].join(" ").toLowerCase().includes(query.trim().toLowerCase()))
      && (status === "all" || item.active === (status === "active"))
      && (type !== "sub" || parent === "all" || item.vendorCategoryId === parent);
  });

  return (
    <div className="ad-section-stack">
      <div
        className="ad-workspace-tabs"
        role="tablist"
        aria-label="Category types"
      >
        {[
          ["event", "Event categories"],
          ["vendor", "Vendor categories"],
          ["sub", "Subcategories"],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={type === id}
            className={type === id ? "is-active" : ""}
            onClick={() => {
              setType(id);
              setQuery("");
              setStatus("all");
              setParent("all");
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <section className="ad-panel">
        <div className="ad-panel-head">
          <div>
            <h2 className="ad-panel-title">{title}</h2>
            <p className="ad-panel-sub">
              {type === "sub"
                ? "Organize services under their vendor categories."
                : type === "event"
                  ? "Manage the events customers can discover."
                  : "Manage the services vendors offer."}
            </p>
          </div>
          <button
            type="button"
            className="ad-btn ad-btn-primary"
            onClick={() => openNew(type)}
          >
            <Plus size={16} /> Add {singular.toLowerCase()}
          </button>
        </div>
        <div className="ad-toolbar">
          <div className="ad-search">
            <Search size={16} />
            <input
              aria-label="Search categories"
              placeholder="Search categories..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
              }}
            />
          </div>
          <select
            className="ad-filter"
            aria-label="Filter status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
            }}
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
          {type === "sub" && (
            <select
              className="ad-filter"
              aria-label="Filter vendor category"
              value={parent}
              onChange={(e) => {
                setParent(e.target.value);
              }}
            >
              <option value="all">All vendor categories</option>
              {vendorCategories.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
                </option>
              ))}
            </select>
          )}
          <span className="ad-result-count">
            {filtered.length} of {items.length}
          </span>
        </div>
       <AdminPagination items={filtered} pageSize={12} resetKey={JSON.stringify([type, query, status, parent])}>
          {(pageItems) =>
            filtered.length === 0 ? (
              <div className="ad-empty">No categories found.</div>
            ) : (
              <div className="ad-category-grid">
                {pageItems.map((item) => (
                             <article className={`ad-category-card category-card-polished ${type === "event" ? "event-category-card" : ""}`} key={item.id}>
                               <div className="ad-category-card-top">
                                 {type === "event" && <h3>{item.name}</h3>}
                               
                                 <span className={`ad-badge ${item.active ? "is-approved" : "is-neutral"}`}>{item.active ? "Active" : "Inactive"}</span>
                               </div>
                               {type !== "event" && <h3>{item.name}</h3>}
                               <div className="ad-category-card-foot">
                                 <div className="ad-actions">
                                   {type !== "sub" && <button type="button" className="ad-btn ad-btn-primary" onClick={() => openDetail(item)}>Manage</button>}
                                   <button type="button" className="ad-icon-action" aria-label={`Edit ${item.name}`} onClick={() => openEdit(type, item)}><Pencil size={15} /></button>
                                   <button type="button" className="ad-icon-action" aria-label={`Delete ${item.name}`} onClick={() => remove(type, item.id)}><Trash2 size={15} /></button>
                                 </div>
                               </div>
                             </article>
                           ))}
              </div>
            )
          }
        </AdminPagination>
      </section>
      {renderDetail()}
      {renderForm()}
    </div>
  );
}
