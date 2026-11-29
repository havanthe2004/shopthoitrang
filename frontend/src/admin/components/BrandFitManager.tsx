import React, { useEffect, useState } from 'react';
import { Plus, Pencil, EyeOff, Eye, X, Check, Loader2, Tag, Layers } from 'lucide-react';
import { toast } from 'react-toastify';
import { adminBrandService, adminFitService, type BrandItem, type FitItem } from '../services/adminBrandFitService';

function toSlug(str: string): string {
    return str
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-');
}

interface InlineFormProps {
    initialName?: string;
    initialSlug?: string;
    onSave: (data: { name: string; slug: string }) => Promise<void>;
    onCancel: () => void;
    loading: boolean;
}

const InlineForm: React.FC<InlineFormProps> = ({
    initialName = '', initialSlug = '',
    onSave, onCancel, loading
}) => {
    const [name, setName] = useState(initialName);
    const [slug, setSlug] = useState(initialSlug);

    const handleNameChange = (val: string) => {
        setName(val);
        if (!initialName) setSlug(toSlug(val)); 
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return toast.warn('Vui lòng nhập tên');
        if (!slug.trim()) return toast.warn('Vui lòng nhập slug');
        onSave({ name: name.trim(), slug: slug.trim() });
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="mt-2 p-3 bg-indigo-50 border border-indigo-200 rounded-xl space-y-2 text-sm"
        >
            <div className="flex gap-2">
                <input
                    value={name}
                    onChange={e => handleNameChange(e.target.value)}
                    placeholder="Tên *"
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-400 bg-white text-sm"
                />
                <input
                    value={slug}
                    onChange={e => setSlug(e.target.value)}
                    placeholder="Slug *"
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-400 bg-white text-sm font-mono"
                />
            </div>
            <div className="flex gap-2 justify-end">
                <button
                    type="button"
                    onClick={onCancel}
                    className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 flex items-center gap-1"
                >
                    <X size={13} /> Huỷ
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 flex items-center gap-1 disabled:opacity-60"
                >
                    {loading ? <Loader2 size={13} className="animate-spin" /> : <Check size={13} />}
                    Lưu
                </button>
            </div>
        </form>
    );
};

interface ItemRowProps {
    id: number;
    name: string;
    slug: string;
    isActive: boolean;
    onEdit: () => void;
    onToggle: () => void;
    editingId: number | null;
}

const ItemRow: React.FC<ItemRowProps> = ({ id, name, slug, isActive, onEdit, onToggle, editingId }) => (
    <div className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all ${isActive ? 'bg-white border-slate-100' : 'bg-slate-50 border-slate-100 opacity-60'}`}>
        <div className="flex-1 min-w-0">
            <span className={`text-sm font-semibold ${isActive ? 'text-slate-800' : 'text-slate-400 line-through'}`}>
                {name}
            </span>
            <span className="ml-2 text-[10px] text-slate-400 font-mono">{slug}</span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
            {isActive && (
                <button
                    onClick={onEdit}
                    title="Sửa"
                    className={`p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors ${editingId === id ? 'text-indigo-600 bg-indigo-50' : ''}`}
                >
                    <Pencil size={13} />
                </button>
            )}
            <button
                onClick={onToggle}
                title={isActive ? 'Ẩn' : 'Hiện lại'}
                className={`p-1.5 rounded-lg transition-colors ${isActive
                    ? 'text-slate-400 hover:text-red-500 hover:bg-red-50'
                    : 'text-emerald-600 hover:bg-emerald-50'
                }`}
            >
                {isActive ? <EyeOff size={13} /> : <Eye size={13} />}
            </button>
        </div>
    </div>
);

interface SectionProps<T extends { isActive: boolean }> {
    title: string;
    icon: React.ReactNode;
    items: T[];
    idKey: keyof T;
    loading: boolean;
    onAdd: (data: { name: string; slug: string }) => Promise<void>;
    onUpdate: (id: number, data: { name: string; slug: string }) => Promise<void>;
    onToggle: (id: number) => Promise<void>;
    addingLoading: boolean;
    editingLoading: boolean;
}

function Section<T extends { name: string; slug: string; isActive: boolean }>({
    title, icon, items, idKey, loading,
    onAdd, onUpdate, onToggle, addingLoading, editingLoading
}: SectionProps<T>) {
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);

    const activeCount = items.filter(i => i.isActive).length;

    return (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="text-slate-500">{icon}</span>
                    <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">{title}</h3>
                    <span className="text-[11px] text-slate-400 font-medium">
                        ({activeCount}/{items.length} đang dùng)
                    </span>
                </div>
                <button
                    onClick={() => { setShowAddForm(v => !v); setEditingId(null); }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${showAddForm ? 'bg-slate-100 text-slate-600' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
                >
                    <Plus size={13} />
                    Thêm mới
                </button>
            </div>

            {showAddForm && (
                <div className="px-4 pb-2">
                    <InlineForm
                        onSave={async (data) => {
                            await onAdd(data);
                            setShowAddForm(false);
                        }}
                        onCancel={() => setShowAddForm(false)}
                        loading={addingLoading}
                    />
                </div>
            )}

            <div className="p-4 space-y-1.5">
                {loading ? (
                    <div className="flex justify-center py-4">
                        <Loader2 size={20} className="animate-spin text-indigo-400" />
                    </div>
                ) : items.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-4">Chưa có dữ liệu. Nhấn "+ Thêm mới" để bắt đầu.</p>
                ) : (
                    items.map(item => {
                        const id = Number(item[idKey]);
                        return (
                            <div key={id}>
                                <ItemRow
                                    id={id}
                                    name={item.name}
                                    slug={item.slug}
                                    isActive={item.isActive}
                                    editingId={editingId}
                                    onEdit={() => setEditingId(editingId === id ? null : id)}
                                    onToggle={() => onToggle(id)}
                                />
                                {editingId === id && (
                                    <InlineForm
                                        initialName={item.name}
                                        initialSlug={item.slug}
                                        onSave={async (data) => {
                                            await onUpdate(id, data);
                                            setEditingId(null);
                                        }}
                                        onCancel={() => setEditingId(null)}
                                        loading={editingLoading}
                                    />
                                )}
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
}

const BrandFitManager: React.FC = () => {
    const [brands, setBrands] = useState<BrandItem[]>([]);
    const [fits, setFits] = useState<FitItem[]>([]);
    const [loadingBrands, setLoadingBrands] = useState(true);
    const [loadingFits, setLoadingFits] = useState(true);
    const [addBrandLoading, setAddBrandLoading] = useState(false);
    const [editBrandLoading, setEditBrandLoading] = useState(false);
    const [addFitLoading, setAddFitLoading] = useState(false);
    const [editFitLoading, setEditFitLoading] = useState(false);

    const fetchBrands = async () => {
        setLoadingBrands(true);
        try {
            const res = await adminBrandService.getAll();
            setBrands(res.data);
        } catch { toast.error('Không thể tải danh sách thương hiệu'); }
        finally { setLoadingBrands(false); }
    };

    const fetchFits = async () => {
        setLoadingFits(true);
        try {
            const res = await adminFitService.getAll();
            setFits(res.data);
        } catch { toast.error('Không thể tải danh sách form dáng'); }
        finally { setLoadingFits(false); }
    };

    useEffect(() => {
        fetchBrands();
        fetchFits();
    }, []);

    const handleAddBrand = async (data: { name: string; slug: string }) => {
        setAddBrandLoading(true);
        try {
            await adminBrandService.create(data);
            toast.success(`Đã thêm thương hiệu "${data.name}"`);
            fetchBrands();
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Lỗi thêm thương hiệu');
        } finally { setAddBrandLoading(false); }
    };

    const handleUpdateBrand = async (id: number, data: { name: string; slug: string }) => {
        setEditBrandLoading(true);
        try {
            await adminBrandService.update(id, data);
            toast.success('Đã cập nhật thương hiệu');
            fetchBrands();
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Lỗi cập nhật thương hiệu');
        } finally { setEditBrandLoading(false); }
    };

    const handleToggleBrand = async (id: number) => {
        try {
            const res = await adminBrandService.toggle(id);
            toast.success(res.data.message);
            fetchBrands();
        } catch { toast.error('Lỗi thay đổi trạng thái thương hiệu'); }
    };

    const handleAddFit = async (data: { name: string; slug: string }) => {
        setAddFitLoading(true);
        try {
            await adminFitService.create(data);
            toast.success(`Đã thêm form dáng "${data.name}"`);
            fetchFits();
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Lỗi thêm form dáng');
        } finally { setAddFitLoading(false); }
    };

    const handleUpdateFit = async (id: number, data: { name: string; slug: string }) => {
        setEditFitLoading(true);
        try {
            await adminFitService.update(id, data);
            toast.success('Đã cập nhật form dáng');
            fetchFits();
        } catch (err: any) {
            toast.error(err?.response?.data?.message || 'Lỗi cập nhật form dáng');
        } finally { setEditFitLoading(false); }
    };

    const handleToggleFit = async (id: number) => {
        try {
            const res = await adminFitService.toggle(id);
            toast.success(res.data.message);
            fetchFits();
        } catch { toast.error('Lỗi thay đổi trạng thái form dáng'); }
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Section
                title="Thương hiệu"
                icon={<Tag size={15} />}
                items={brands}
                idKey="brandId"
                loading={loadingBrands}
                onAdd={handleAddBrand}
                onUpdate={handleUpdateBrand}
                onToggle={handleToggleBrand}
                addingLoading={addBrandLoading}
                editingLoading={editBrandLoading}
            />
            <Section
                title="Form dáng"
                icon={<Layers size={15} />}
                items={fits}
                idKey="fitId"
                loading={loadingFits}
                onAdd={handleAddFit}
                onUpdate={handleUpdateFit}
                onToggle={handleToggleFit}
                addingLoading={addFitLoading}
                editingLoading={editFitLoading}
            />
        </div>
    );
};

export default BrandFitManager;

