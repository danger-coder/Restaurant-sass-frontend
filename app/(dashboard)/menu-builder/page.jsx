'use client';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, Tag, ChevronDown, ChevronUp, Package, Upload, X, ImageIcon } from 'lucide-react';
import { api } from '@/lib/api';
import Modal from '@/components/ui/Modal';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

// ─── Image Uploader ───────────────────────────────────────────────────────────
function ImageUploader({ images = [], onChange }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const uploadFile = async (file) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/upload/image`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Upload failed');
    }
    const data = await res.json();
    return data.url;
  };

  const handleFiles = async (files) => {
    setError('');
    setUploading(true);
    try {
      const urls = await Promise.all(Array.from(files).map(uploadFile));
      onChange([...images, ...urls.filter(Boolean)]);
    } catch (e) {
      setError(e.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  };

  const removeImage = (idx) => onChange(images.filter((_, i) => i !== idx));

  return (
    <div className="space-y-3">
      {/* Preview grid */}
      {images.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {images.map((url, i) => (
            <div key={i} className="relative w-20 h-20 rounded-lg overflow-hidden border border-gray-200 group">
              <img src={url} alt="" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => removeImage(i)}
                className="absolute top-0.5 right-0.5 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition text-xs"
              >
                <X size={10} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Drop zone */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => inputRef.current?.click()}
        className="border-2 border-dashed border-gray-200 hover:border-indigo-400 rounded-xl p-4 text-center cursor-pointer transition-colors bg-gray-50 hover:bg-indigo-50/30"
      >
        {uploading ? (
          <div className="flex items-center justify-center gap-2 text-indigo-600 text-sm">
            <span className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            Uploading...
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1 text-gray-400">
            <Upload size={20} />
            <p className="text-xs font-medium">Click or drag & drop to upload</p>
            <p className="text-[10px]">JPG, PNG, WEBP — multiple allowed</p>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {error && <p className="text-red-500 text-xs">{error}</p>}
    </div>
  );
}

const INPUT = 'w-full bg-gray-50 border border-gray-200 text-gray-900 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm';
const LABEL = 'block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide';

// ─── Category Form ───────────────────────────────────────────────────────────
function CategoryForm({ initial = {}, onSave, onCancel }) {
  const [f, setF] = useState({ name: '', description: '', icon: '🍽️', sortOrder: 0, ...initial });
  const [loading, setLoading] = useState(false);
  const upd = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try { await onSave(f); }
    finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={LABEL}>Name *</label>
          <input required value={f.name} onChange={(e) => upd('name', e.target.value)} className={INPUT} placeholder="e.g. Pizza" />
        </div>
        <div>
          <label className={LABEL}>Icon</label>
          <input value={f.icon} onChange={(e) => upd('icon', e.target.value)} className={INPUT} placeholder="🍕" />
        </div>
      </div>
      <div>
        <label className={LABEL}>Description</label>
        <input value={f.description} onChange={(e) => upd('description', e.target.value)} className={INPUT} placeholder="Short description" />
      </div>
      <div>
        <label className={LABEL}>Sort Order</label>
        <input type="number" value={f.sortOrder} onChange={(e) => upd('sortOrder', Number(e.target.value))} className={INPUT} />
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={loading} className="flex-1 bg-indigo-600 text-white font-semibold py-2 rounded-lg hover:bg-indigo-700 transition disabled:opacity-60">
          {loading ? 'Saving...' : 'Save Category'}
        </button>
        <button type="button" onClick={onCancel} className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition text-sm">Cancel</button>
      </div>
    </form>
  );
}

// ─── Item Form ────────────────────────────────────────────────────────────────
function ItemForm({ initial = {}, categories, onSave, onCancel }) {
  const [f, setF] = useState({
    name: '', description: '', category: categories[0]?._id || '',
    price: '', discountedPrice: '', images: [], tags: '', addons: [],
    isAvailable: true, isFeatured: false, preparationTime: 15, sortOrder: 0,
    ...initial,
    images: Array.isArray(initial.images)
      ? initial.images
      : (typeof initial.images === 'string'
        ? initial.images.split(',').map((s) => s.trim()).filter(Boolean)
        : []),
  });
  const [addonInput, setAddonInput] = useState({ name: '', price: '' });
  const [loading, setLoading] = useState(false);
  const upd = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const addAddon = () => {
    if (!addonInput.name || !addonInput.price) return;
    upd('addons', [...(f.addons || []), { name: addonInput.name, price: Number(addonInput.price) }]);
    setAddonInput({ name: '', price: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      const payload = {
        ...f,
        price: Number(f.price),
        discountedPrice: f.discountedPrice ? Number(f.discountedPrice) : null,
        images: f.images,
        tags: typeof f.tags === 'string' ? f.tags.split(',').map((s) => s.trim()).filter(Boolean) : f.tags,
      };
      await onSave(payload);
    } finally { setLoading(false); }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className={LABEL}>Name *</label>
          <input required value={f.name} onChange={(e) => upd('name', e.target.value)} className={INPUT} placeholder="Margherita Pizza" />
        </div>
        <div>
          <label className={LABEL}>Category *</label>
          <select required value={f.category} onChange={(e) => upd('category', e.target.value)} className={INPUT}>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.icon} {c.name}</option>)}
          </select>
        </div>
        <div>
          <label className={LABEL}>Prep Time (min)</label>
          <input type="number" value={f.preparationTime} onChange={(e) => upd('preparationTime', Number(e.target.value))} className={INPUT} />
        </div>
        <div>
          <label className={LABEL}>Price (Rs.) *</label>
          <input required type="number" value={f.price} onChange={(e) => upd('price', e.target.value)} className={INPUT} placeholder="350" />
        </div>
        <div>
          <label className={LABEL}>Discounted Price</label>
          <input type="number" value={f.discountedPrice} onChange={(e) => upd('discountedPrice', e.target.value)} className={INPUT} placeholder="Leave blank for none" />
        </div>
        <div className="col-span-2">
          <label className={LABEL}>Description</label>
          <textarea value={f.description} onChange={(e) => upd('description', e.target.value)} className={INPUT + ' resize-none'} rows={2} />
        </div>
        <div className="col-span-2">
          <label className={LABEL}>Photos ({f.images.length})</label>
          <ImageUploader images={f.images} onChange={(imgs) => upd('images', imgs)} />
        </div>
        <div className="col-span-2">
          <label className={LABEL}>Tags (comma-separated)</label>
          <input value={typeof f.tags === 'string' ? f.tags : f.tags?.join(', ')} onChange={(e) => upd('tags', e.target.value)} className={INPUT} placeholder="bestseller, spicy, veg" />
        </div>
      </div>

      {/* Toggles */}
      <div className="flex gap-4">
        {[['isAvailable', 'Available'], ['isFeatured', 'Featured']].map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 cursor-pointer">
            <div onClick={() => upd(key, !f[key])} className={`w-10 h-5 rounded-full transition-colors relative ${f[key] ? 'bg-indigo-600' : 'bg-gray-300'}`}>
              <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${f[key] ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </div>
            <span className="text-sm text-gray-700">{label}</span>
          </label>
        ))}
      </div>

      {/* Add-ons */}
      <div>
        <label className={LABEL}>Add-ons</label>
        <div className="flex gap-2 mb-2">
          <input value={addonInput.name} onChange={(e) => setAddonInput((a) => ({ ...a, name: e.target.value }))} className={INPUT} placeholder="Extra Cheese" />
          <input value={addonInput.price} onChange={(e) => setAddonInput((a) => ({ ...a, price: e.target.value }))} className={INPUT} placeholder="Rs." type="number" />
          <button type="button" onClick={addAddon} className="bg-indigo-100 text-indigo-600 px-3 rounded-lg hover:bg-indigo-200 transition font-bold">+</button>
        </div>
        <div className="flex flex-wrap gap-2">
          {(f.addons || []).map((a, i) => (
            <span key={i} className="flex items-center gap-1 bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded-lg">
              {a.name} +Rs.{a.price}
              <button type="button" onClick={() => upd('addons', f.addons.filter((_, j) => j !== i))} className="text-gray-400 hover:text-red-500 ml-1">×</button>
            </span>
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button type="submit" disabled={loading} className="flex-1 bg-indigo-600 text-white font-semibold py-2 rounded-lg hover:bg-indigo-700 transition disabled:opacity-60">
          {loading ? 'Saving...' : 'Save Item'}
        </button>
        <button type="button" onClick={onCancel} className="px-4 py-2 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition text-sm">Cancel</button>
      </div>
    </form>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function MenuManagementPage() {
  const [tab, setTab] = useState('items'); // 'items' | 'categories'
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [catModal, setCatModal] = useState(null); // null | { mode: 'create'|'edit', data }
  const [itemModal, setItemModal] = useState(null);
  const [error, setError] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [cats, itemsData] = await Promise.all([
        api.get('/menu/categories'),
        api.get('/menu/items'),
      ]);
      setCategories(cats);
      setItems(itemsData.items || []);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadAll(); }, []);

  // Category CRUD
  const saveCategory = async (data) => {
    if (catModal?.data?._id) await api.put(`/menu/categories/${catModal.data._id}`, data);
    else await api.post('/menu/categories', data);
    setCatModal(null); loadAll();
  };
  const deleteCategory = async (id) => {
    if (!confirm('Delete this category?')) return;
    try { await api.delete(`/menu/categories/${id}`); loadAll(); }
    catch (e) { alert(e.message); }
  };

  // Item CRUD
  const saveItem = async (data) => {
    if (itemModal?.data?._id) await api.put(`/menu/items/${itemModal.data._id}`, data);
    else await api.post('/menu/items', data);
    setItemModal(null); loadAll();
  };
  const deleteItem = async (id) => {
    if (!confirm('Delete this item?')) return;
    await api.delete(`/menu/items/${id}`); loadAll();
  };
  const toggleAvailability = async (item) => {
    await api.put(`/menu/items/${item._id}`, { isAvailable: !item.isAvailable });
    loadAll();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Menu Management</h1>
          <p className="text-sm text-gray-500 mt-0.5">{items.length} items across {categories.length} categories</p>
        </div>
        <button
          onClick={() => tab === 'items' ? setItemModal({ mode: 'create', data: {} }) : setCatModal({ mode: 'create', data: {} })}
          className="flex items-center gap-2 bg-indigo-600 text-white font-semibold px-4 py-2 rounded-xl hover:bg-indigo-700 transition text-sm"
        >
          <Plus size={16} /> Add {tab === 'items' ? 'Item' : 'Category'}
        </button>
      </div>

      {error && <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-xl text-sm">{error}</div>}

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-xl w-fit mb-6">
        {['items', 'categories'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-5 py-2 rounded-lg text-sm font-semibold transition capitalize ${tab === t ? 'bg-white text-gray-900 shadow' : 'text-gray-500 hover:text-gray-700'}`}>{t}</button>
        ))}
      </div>

      {/* CATEGORIES TAB */}
      {tab === 'categories' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map((cat) => (
            <div key={cat._id} className="bg-white border border-gray-100 rounded-2xl p-4 flex items-center justify-between shadow-sm hover:shadow transition">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{cat.icon}</span>
                <div>
                  <p className="font-semibold text-gray-900">{cat.name}</p>
                  <p className="text-xs text-gray-400">{items.filter((i) => i.category?._id === cat._id).length} items</p>
                </div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => setCatModal({ mode: 'edit', data: cat })} className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"><Pencil size={14} /></button>
                <button onClick={() => deleteCategory(cat._id)} className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"><Trash2 size={14} /></button>
              </div>
            </div>
          ))}
          {categories.length === 0 && (
            <div className="col-span-3 text-center py-12 text-gray-400">
              <Tag size={32} className="mx-auto mb-3 opacity-50" />
              <p>No categories yet. Create one to get started.</p>
            </div>
          )}
        </div>
      )}

      {/* ITEMS TAB */}
      {tab === 'items' && (
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Item', 'Category', 'Price', 'Available', 'Featured', 'Actions'].map((h) => (
                  <th key={h} className="text-left text-xs font-semibold text-gray-500 uppercase tracking-wide px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {items.map((item) => (
                <tr key={item._id} className="hover:bg-gray-50/50 transition">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {item.images?.[0] ? (
                        <img src={item.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover border border-gray-100 flex-shrink-0" />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0">
                          <ImageIcon size={14} className="text-gray-400" />
                        </div>
                      )}
                      <div>
                        <div className="font-medium text-gray-900">{item.name}</div>
                        <div className="text-xs text-gray-400 truncate max-w-xs">{item.description}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{item.category?.icon} {item.category?.name}</td>
                  <td className="px-4 py-3">
                    {item.discountedPrice ? (
                      <div>
                        <span className="text-indigo-600 font-semibold">Rs. {item.discountedPrice}</span>
                        <span className="text-gray-400 line-through text-xs ml-1">Rs. {item.price}</span>
                      </div>
                    ) : (
                      <span className="font-semibold text-gray-900">Rs. {item.price}</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleAvailability(item)} className={`text-xs font-bold px-2.5 py-1 rounded-full ${item.isAvailable ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                      {item.isAvailable ? 'Available' : 'Unavailable'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${item.isFeatured ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-500'}`}>
                      {item.isFeatured ? '⭐ Yes' : 'No'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => setItemModal({ mode: 'edit', data: { ...item, category: item.category?._id, images: item.images || [], tags: item.tags?.join(', ') } })} className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"><Pencil size={13} /></button>
                      <button onClick={() => deleteItem(item._id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {items.length === 0 && (
                <tr><td colSpan={6} className="text-center py-12 text-gray-400"><Package size={32} className="mx-auto mb-3 opacity-50" /><p>No menu items yet.</p></td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Category Modal */}
      <Modal isOpen={!!catModal} onClose={() => setCatModal(null)} title={catModal?.mode === 'edit' ? 'Edit Category' : 'New Category'}>
        {catModal && <CategoryForm initial={catModal.data} onSave={saveCategory} onCancel={() => setCatModal(null)} />}
      </Modal>

      {/* Item Modal */}
      <Modal isOpen={!!itemModal} onClose={() => setItemModal(null)} title={itemModal?.mode === 'edit' ? 'Edit Menu Item' : 'New Menu Item'}>
        {itemModal && <ItemForm initial={itemModal.data} categories={categories} onSave={saveItem} onCancel={() => setItemModal(null)} />}
      </Modal>
    </div>
  );
}
