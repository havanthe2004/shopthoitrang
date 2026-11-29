import React, { useState, useEffect } from 'react';
import { productService } from '../services/adminProductService';
import { adminCategoryService } from '../services/adminCategoryService';
import { getBrandsAPI, getFitsAPI, type Brand, type Fit } from '../../services/productService';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  Plus, Trash2, ArrowRight, ArrowLeft,
  CheckCircle2, Package, Palette, Layers, X, Info,
  AlertCircle, Loader2
} from 'lucide-react';

const AddProductStepper = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [fits, setFits] = useState<Fit[]>([]);

  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText: string;
    buttonColor: string;
    action: () => Promise<void> | void;
  }>({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Xác nhận',
    buttonColor: 'bg-indigo-600',
    action: () => {}
  });

  const [productData, setProductData] = useState({
    name: "", slug: "", brandId: "", material: "", fitId: "", gender: "unisex", description: "", categoryId: ""
  });

  const [colors, setColors] = useState<any[]>([
    {
      color: "",
      hexCode: "#6366f1",
      variants: [{ size: "", costPrice: 0, price: 0, stock: 0 }],
      images: [],
      previews: []
    }
  ]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, brandList, fitList] = await Promise.all([
          adminCategoryService.getLevel2Categories(),
          getBrandsAPI(),
          getFitsAPI()
        ]);
        if (catRes.success) setCategories(catRes.data);
        setBrands(brandList);
        setFits(fitList);
      } catch (err) { console.error("Lỗi tải danh mục / thương hiệu / form dáng", err); }
    };
    fetchData();
  }, []);


  const validateStep = () => {
    if (step === 1) {
      if (!productData.name.trim()) { toast.warn("Vui lòng nhập tên sản phẩm!"); return false; }
      if (!productData.categoryId) { toast.warn("Vui lòng chọn danh mục!"); return false; }
      if (!productData.brandId) { toast.warn("Vui lòng chọn thương hiệu!"); return false; }
      if (!productData.fitId) { toast.warn("Vui lòng chọn form dáng!"); return false; }
    }
    if (step === 2) {
      for (const [idx, c] of colors.entries()) {
        if (!c.color.trim()) { toast.warn(`Vui lòng nhập tên cho Màu số ${idx + 1}`); return false; }
        if (c.images.length === 0) { toast.warn(`Màu [${c.color}] chưa có ảnh. Vui lòng tải lên ít nhất 1 ảnh!`); return false; }
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep()) setStep(step + 1);
  };

  const handleAddColor = () => {
    setColors([...colors, { color: "", hexCode: "#6366f1", variants: [{ size: "", costPrice: 0, price: 0, stock: 0 }], images: [], previews: [] }]);
  };

  const handleRemoveColor = (index: number) => {
    if (colors.length <= 1) {
      toast.warn("Sản phẩm phải có ít nhất một màu sắc!");
      return;
    }
    const colorName = colors[index]?.color || `Màu #${index + 1}`;
    setConfirmModal({
      isOpen: true,
      title: "Xác nhận xóa màu",
      message: `Bạn có chắc chắn muốn xóa "${colorName}" cùng toàn bộ biến thể và hình ảnh của màu này không?`,
      confirmText: "Xóa màu",
      buttonColor: "bg-rose-600 hover:bg-rose-700",
      action: () => {
        setColors(prev => prev.filter((_, i) => i !== index));
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        toast.info(`Đã xóa "${colorName}"`);
      }
    });
  };

  const handleAddVariant = (cIdx: number) => {
    const newColors = [...colors];
    newColors[cIdx].variants.push({ size: "", costPrice: 0, price: 0, stock: 0 });
    setColors(newColors);
  };

  const handleRemoveVariant = (cIdx: number, vIdx: number) => {
    if (colors[cIdx].variants.length <= 1) {
      toast.warn("Mỗi màu phải có ít nhất một biến thể!");
      return;
    }
    const variantSize = colors[cIdx].variants[vIdx]?.size || `#${vIdx + 1}`;
    const colorName = colors[cIdx]?.color || `Màu #${cIdx + 1}`;
    setConfirmModal({
      isOpen: true,
      title: "Xác nhận xóa biến thể",
      message: `Bạn có chắc chắn muốn xóa biến thể size "${variantSize}" của "${colorName}" không?`,
      confirmText: "Xóa biến thể",
      buttonColor: "bg-rose-600 hover:bg-rose-700",
      action: () => {
        const newColors = [...colors];
        newColors[cIdx].variants.splice(vIdx, 1);
        setColors(newColors);
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        toast.info(`Đã xóa biến thể size "${variantSize}"`);
      }
    });
  };

  const handleFileChange = (cIdx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const rawFiles = Array.from(e.target.files);
      const validFiles = rawFiles.filter(f => f.type.startsWith('image/'));

      if (validFiles.length < rawFiles.length) {
        toast.warn("Chỉ được phép chọn tệp hình ảnh (JPG, PNG, WEBP, GIF,...)! Các tệp khác đã bị loại bỏ.");
      }

      if (validFiles.length === 0) {
        e.target.value = '';
        return;
      }

      const newColors = [...colors];
      newColors[cIdx].images = [...newColors[cIdx].images, ...validFiles];
      const newPreviews = validFiles.map(f => URL.createObjectURL(f));
      newColors[cIdx].previews = [...newColors[cIdx].previews, ...newPreviews];
      setColors(newColors);
      e.target.value = '';
    }
  };

  const executeSubmit = async () => {
    setLoading(true);
    try {
      const formData = new FormData();
      let allFiles: File[] = [];
      const colorsDataBE = colors.map((c) => {
        const startIndex = allFiles.length;
        allFiles = [...allFiles, ...c.images];
        return {
          color: c.color, hexCode: c.hexCode, variants: c.variants,
          imageIndices: c.images.map((_: any, i: number) => startIndex + i)
        };
      });
      formData.append("data", JSON.stringify({ productData, colorsData: colorsDataBE }));
      allFiles.forEach(f => formData.append("files", f));
      await productService.createProduct(formData);
      toast.success("Thêm sản phẩm thành công!");
      navigate("/admin/products");
    } catch (err: any) {
      toast.error("Lỗi: " + (err.response?.data?.message || "Lỗi hệ thống"));
    } finally {
      setLoading(false);
      setConfirmModal(prev => ({ ...prev, isOpen: false }));
    }
  };

  const handleSubmit = () => {
    for (const c of colors) {
      for (const v of c.variants) {
        if (!v.size?.trim() || Number(v.price) <= 0 || Number(v.costPrice) <= 0) {
          toast.warn(`Biến thể của màu [${c.color || 'Chưa đặt tên'}] không hợp lệ (Vui lòng điền Size, Giá vốn > 0 và Giá bán > 0)`);
          return;
        }
      }
    }

    setConfirmModal({
      isOpen: true,
      title: "Xác nhận tạo sản phẩm",
      message: `Bạn có chắc chắn muốn tạo sản phẩm "${productData.name}" với ${colors.length} nhóm màu và các biến thể liên quan?`,
      confirmText: "Lưu sản phẩm",
      buttonColor: "bg-emerald-600 hover:bg-emerald-700",
      action: async () => {
        await executeSubmit();
      }
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-12 px-4">
      <div className="max-w-4xl mx-auto">

        <div className="flex items-center justify-between mb-12 px-4">
          {[
            { id: 1, label: "Thông tin chung", icon: <Package size={18} /> },
            { id: 2, label: "Màu sắc & Ảnh", icon: <Palette size={18} /> },
            { id: 3, label: "Giá & Kho hàng", icon: <Layers size={18} /> }
          ].map((s) => (
            <div key={s.id} className="flex flex-1 items-center last:flex-none">
              <div className={`flex flex-col items-center gap-2 transition-all ${step >= s.id ? 'text-indigo-600' : 'text-slate-400'}`}>
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all shadow-sm ${step >= s.id ? 'bg-indigo-600 text-white' : 'bg-white border'}`}>
                  {step > s.id ? <CheckCircle2 size={28} /> : s.icon}
                </div>
                <span className="text-[11px] font-bold uppercase">{s.label}</span>
              </div>
              {s.id < 3 && <div className={`flex-1 h-[2px] mx-6 ${step > s.id ? 'bg-indigo-600' : 'bg-slate-200'}`} />}
            </div>
          ))}
        </div>

        <div className="bg-white rounded-[40px] shadow-2xl border border-slate-100 overflow-hidden">
          <div className="p-10">

            {step === 1 && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center gap-3 border-b pb-6 text-slate-800">
                  <h2 className="text-2xl font-black">Bước 1: Thông tin sản phẩm</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-medium">
                  <input type="text" placeholder="Tên sản phẩm *" className="w-full px-5 py-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500" value={productData.name} onChange={e => setProductData({ ...productData, name: e.target.value })} />
                  <input type="text" placeholder="Slug " className="w-full px-5 py-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500" value={productData.slug} onChange={e => setProductData({ ...productData, slug: e.target.value })} />
                  <select
                    className={`w-full px-5 py-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium ${!productData.brandId ? 'text-red-400' : 'text-slate-700'}`}
                    value={productData.brandId}
                    onChange={e => setProductData({ ...productData, brandId: e.target.value })}
                  >
                    <option value="">-- Chọn thương hiệu * --</option>
                    {brands.map((b) => (
                      <option key={b.brandId} value={b.brandId}>{b.name}</option>
                    ))}
                  </select>
                  <input type="text" placeholder="Chất liệu (VD: 100% Cotton, Linen, Kaki...)" className="w-full px-5 py-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500" value={productData.material} onChange={e => setProductData({ ...productData, material: e.target.value })} />
                  <select
                    className={`w-full px-5 py-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium ${!productData.fitId ? 'text-red-400' : 'text-slate-700'}`}
                    value={productData.fitId}
                    onChange={e => setProductData({ ...productData, fitId: e.target.value })}
                  >
                    <option value="">-- Chọn form dáng * --</option>
                    {fits.map((f) => (
                      <option key={f.fitId} value={f.fitId}>{f.name}</option>
                    ))}
                  </select>
                  <select className="w-full px-5 py-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold" value={productData.gender} onChange={e => setProductData({ ...productData, gender: e.target.value })}>
                    <option value="unisex">Dành cho: Unisex (Cả nam & nữ)</option>
                    <option value="men">Dành cho: Nam</option>
                    <option value="women">Dành cho: Nữ</option>
                  </select>
                </div>
                <select className="w-full px-5 py-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold" value={productData.categoryId} onChange={e => setProductData({ ...productData, categoryId: e.target.value })}>
                  <option value="">-- Chọn danh mục * --</option>
                  {categories.map((cat: any) => <option key={cat.categoryId} value={cat.categoryId}>{cat.parent?.name} › {cat.name}</option>)}
                </select>
                <textarea rows={4} placeholder="Mô tả sản phẩm" className="w-full px-5 py-4 bg-slate-50 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500" value={productData.description} onChange={e => setProductData({ ...productData, description: e.target.value })} />
                <button onClick={handleNext} className="w-full bg-indigo-600 text-white py-5 rounded-3xl font-black text-lg flex items-center justify-center gap-3 active:scale-95">TIẾP THEO <ArrowRight size={20} /></button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex justify-between items-end border-b pb-6 text-slate-800">
                  <h2 className="text-2xl font-black">Bước 2: Màu sắc & Ảnh</h2>
                  <button onClick={handleAddColor} className=" flex text-indigo-600 font-bold text-xs uppercase bg-indigo-50 px-5 py-2.5 rounded-xl transition-all"><Plus size={16} /> Thêm màu</button>
                </div>
                {colors.map((c, idx) => (
                  <div key={idx} className="p-8 border rounded-[32px] bg-slate-50/50 space-y-6 relative group">
                    <div className="absolute -left-3 top-6 bg-indigo-600 text-white text-[10px] font-black px-3 py-1 rounded-full shadow-lg">MÀU #{idx + 1}</div>
                    <button onClick={() => handleRemoveColor(idx)} className="absolute top-6 right-6 text-slate-300 hover:text-rose-500"><Trash2 size={20} /></button>
                    <div className="flex gap-6 pt-4">
                      <input type="text" placeholder="Tên màu (VD: Đen Titan) *" className="flex-1 px-5 py-3 bg-white rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 font-bold" value={c.color} onChange={e => { const nc = [...colors]; nc[idx].color = e.target.value; setColors(nc); }} />
                      <input type="color" className="w-12 h-12 bg-transparent cursor-pointer" value={c.hexCode} onChange={e => { const nc = [...colors]; nc[idx].hexCode = e.target.value; setColors(nc); }} />
                    </div>
                    <div className="flex flex-wrap gap-4">
                      <label className="w-24 h-24 border-2 border-dashed rounded-3xl flex items-center justify-center cursor-pointer hover:bg-white transition-all"><Plus size={24} className="text-slate-300" /><input type="file" multiple accept="image/*,image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={e => handleFileChange(idx, e)} /></label>
                      {c.previews.map((url: string, i: number) => (
                        <div key={i} className="relative w-24 h-24 group/img"><img src={url} className="w-full h-full object-cover rounded-3xl" alt="" /><button onClick={() => { const nc = [...colors]; nc[idx].previews.splice(i, 1); nc[idx].images.splice(i, 1); setColors(nc); }} className="absolute -top-2 -right-2 bg-rose-500 text-white rounded-full p-1 opacity-0 group-hover/img:opacity-100"><X size={12} /></button></div>
                      ))}
                    </div>
                  </div>
                ))}
                <div className="flex gap-4">
                  <button onClick={() => setStep(1)} className="flex-1 px-8 py-5 bg-slate-100 rounded-3xl font-black flex items-center justify-center gap-2"><ArrowLeft size={20} /> QUAY LẠI</button>
                  <button onClick={handleNext} className="flex-2 px-12 py-5 bg-indigo-600 text-white rounded-3xl font-black flex items-center justify-center gap-2 shadow-indigo-100 shadow-xl">TIẾP THEO <ArrowRight size={20} /></button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="border-b pb-6 text-slate-800"><h2 className="text-2xl font-black">Bước 3: Biến thể & Giá</h2></div>
                {colors.map((c, cIdx) => (
                  <div key={cIdx} className="overflow-hidden border rounded-[32px] bg-white shadow-sm">
                    <div className="bg-slate-50 px-8 py-4 flex justify-between items-center font-black">
                      <span className="text-indigo-600 uppercase text-xs">Màu: {c.color || `Màu ${cIdx + 1}`}</span>
                      <div className="w-5 h-5 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: c.hexCode }} />
                    </div>
                    <div className="p-8 space-y-6">
                      {c.variants.map((v: any, vIdx: number) => (
                        <div key={vIdx} className="relative flex flex-col md:flex-row gap-4 items-end bg-slate-50/50 p-6 rounded-2xl">
                          <div className="flex-1 space-y-1 w-full">
                            <label className="text-[10px] font-black text-slate-400 uppercase">Size *</label>
                            <input type="text" placeholder="S, M, L..." className="w-full px-5 py-3 bg-white rounded-xl focus:ring-2 focus:ring-indigo-500 font-bold outline-none" value={v.size} onChange={e => { const nc = [...colors]; nc[cIdx].variants[vIdx].size = e.target.value; setColors(nc); }} />
                          </div>
                          <div className="flex-1 space-y-1 w-full">
                            <label className="text-[10px] font-black text-slate-400 uppercase">Giá vốn *</label>
                            <input type="number" min={0} placeholder="VD: 100000" className="w-full px-5 py-3 bg-white rounded-xl focus:ring-2 focus:ring-indigo-500 font-bold outline-none text-slate-700" value={v.costPrice || ''} onChange={e => { const nc = [...colors]; nc[cIdx].variants[vIdx].costPrice = Number(e.target.value); setColors(nc); }} />
                          </div>
                          <div className="flex-1 space-y-1 w-full">
                            <label className="text-[10px] font-black text-slate-400 uppercase">Giá bán *</label>
                            <input type="number" min={0} placeholder="VD: 200000" className="w-full px-5 py-3 bg-white rounded-xl focus:ring-2 focus:ring-indigo-500 font-bold outline-none text-emerald-600" value={v.price || ''} onChange={e => { const nc = [...colors]; nc[cIdx].variants[vIdx].price = Number(e.target.value); setColors(nc); }} />
                          </div>
                          <div className="flex-1 space-y-1 w-full">
                            <label className="text-[10px] font-black text-slate-400 uppercase">Số lượng</label>
                            <input type="number" min={0} placeholder="0" className="w-full px-5 py-3 bg-white rounded-xl focus:ring-2 focus:ring-indigo-500 font-bold outline-none" value={v.stock} onChange={e => { const nc = [...colors]; nc[cIdx].variants[vIdx].stock = Number(e.target.value); setColors(nc); }} />
                          </div>
                          <button onClick={() => handleRemoveVariant(cIdx, vIdx)} className="p-3 text-rose-300 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all"><Trash2 size={20} /></button>
                        </div>
                      ))}
                      <button onClick={() => handleAddVariant(cIdx)} className="text-[10px] font-black text-indigo-500 uppercase flex items-center gap-2 transition-all"><Plus size={14} className="bg-indigo-50 rounded-full p-0.5" /> Thêm kích thước/giá</button>
                    </div>
                  </div>
                ))}
                <div className="bg-blue-50 p-6 rounded-3xl flex gap-4"><Info className="text-blue-500 mt-1" size={20} /><p className="text-sm text-blue-700 leading-relaxed">Vui lòng kiểm tra kỹ tất cả màu sắc ({colors.length}) và biến thể trước khi lưu.</p></div>
                <div className="flex gap-4">
                  <button onClick={() => setStep(2)} className="flex-1 px-8 py-5 bg-slate-100 rounded-3xl font-black flex justify-center items-center gap-2"><ArrowLeft size={20} /> QUAY LẠI</button>
                  <button onClick={handleSubmit} disabled={loading} className="flex-2 px-12 py-5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-3xl font-black shadow-emerald-100 shadow-xl active:scale-95 transition-all">{loading ? "ĐANG LƯU..." : "HOÀN TẤT"}</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div
            className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-5 animate-in zoom-in-95 duration-200 border border-neutral-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100 flex-shrink-0">
                <AlertCircle size={24} />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-black text-gray-900">{confirmModal.title}</h3>
                <p className="text-xs text-gray-600 leading-relaxed">{confirmModal.message}</p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 text-xs font-bold transition cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={confirmModal.action}
                disabled={loading}
                className={`px-5 py-2 text-white rounded-xl text-xs font-black shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 ${confirmModal.buttonColor} disabled:opacity-50`}
              >
                {loading ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    <span>Đang xử lý...</span>
                  </>
                ) : (
                  <span>{confirmModal.confirmText}</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddProductStepper;