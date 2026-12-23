import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productService } from '../services/adminProductService';
import { adminCategoryService } from '../services/adminCategoryService';
import { getBrandsAPI, getFitsAPI, type Brand, type Fit } from '../../services/productService';
import { toast } from 'react-toastify';
import {
  Save, ArrowLeft, Plus, Trash2, Upload,
  Package, Palette, Layers, ChevronDown, X, Loader2, Info, EyeOff, AlertCircle, RotateCcw
} from 'lucide-react';

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [fits, setFits] = useState<Fit[]>([]);

  const [productData, setProductData] = useState({
    name: "", slug: "", brandId: "", material: "", fitId: "", gender: "unisex", description: "", categoryId: "", isActive: true
  });

  const [colors, setColors] = useState<any[]>([]);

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

  useEffect(() => {
    const initData = async () => {
      try {
        const [prodRes, catRes, brandList, fitList] = await Promise.all([
          productService.getDetail(id!),
          adminCategoryService.getLevel2Categories(),
          getBrandsAPI(),
          getFitsAPI()
        ]);

        setBrands(brandList);
        setFits(fitList);

        if (prodRes.data) {
          const p = prodRes.data;
          setProductData({
            name: p.name, slug: p.slug, brandId: p.brand?.brandId?.toString() || "",
            material: p.material || "", fitId: p.fit?.fitId?.toString() || "", gender: p.gender || "unisex",
            description: p.description,
            categoryId: p.category?.categoryId || "", isActive: p.isActive
          });

          const mappedColors = (p.colors || []).map((c: any) => ({
            productColorId: c.productColorId,
            color: c.color,
            hexCode: c.hexCode,
            isActive: c.isActive !== false,
            variants: (p.variants || [])
              .filter((v: any) => v.color?.productColorId === c.productColorId)
              .map((v: any) => ({
                ...v,
                isActive: v.isActive !== false
              })),
            oldImages: c.images || [],
            newImages: [],
            newPreviews: []
          }));
          setColors(mappedColors);
        }
        if (catRes.success) setCategories(catRes.data);
      } catch (err) {
        alert("Không thể tải thông tin sản phẩm.");
      } finally { setLoading(false); }
    };
    initData();
  }, [id]);

  const handleAddColor = () => {
    setColors([...colors, {
      color: "",
      hexCode: "#000000",
      isActive: true,
      variants: [{ size: "", costPrice: 0, price: 0, stock: 0, isActive: true }],
      oldImages: [],
      newImages: [],
      newPreviews: []
    }]);
  };

  const handleAddVariant = (cIdx: number) => {
    const newColors = [...colors];
    newColors[cIdx].variants.push({ size: "", costPrice: 0, price: 0, stock: 0, isActive: true });
    setColors(newColors);
  };

  const handleFileChange = (cIdx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const rawFiles = Array.from(e.target.files);
      const validFiles = rawFiles.filter(f => f.type.startsWith('image/'));

      if (validFiles.length < rawFiles.length) {
        alert("Chỉ được phép chọn tệp hình ảnh (JPG, PNG, WEBP, GIF,...)! Các tệp khác đã bị loại bỏ.");
      }

      if (validFiles.length === 0) {
        e.target.value = '';
        return;
      }

      const newColors = [...colors];
      newColors[cIdx].newImages = [...newColors[cIdx].newImages, ...validFiles];
      newColors[cIdx].newPreviews = [...newColors[cIdx].newPreviews, ...validFiles.map(f => URL.createObjectURL(f))];
      setColors(newColors);
      e.target.value = '';
    }
  };

  const validateForm = () => {
    if (!productData.name.trim()) {
      toast.warn("Tên sản phẩm không được để trống");
      return false;
    }

    if (!productData.slug.trim()) {
      toast.warn("Slug không được để trống");
      return false;
    }

    if (!productData.categoryId) {
      toast.warn("Vui lòng chọn danh mục");
      return false;
    }

    if (!productData.brandId) {
      toast.warn("Vui lòng chọn thương hiệu");
      return false;
    }

    if (!productData.fitId) {
      toast.warn("Vui lòng chọn form dáng");
      return false;
    }

    if (colors.length === 0) {
      toast.warn("Phải có ít nhất 1 màu");
      return false;
    }

    const activeColors = colors.filter(c => c.isActive);
    if (activeColors.length === 0) {
      toast.warn("Sản phẩm phải có ít nhất 1 nhóm màu đang hoạt động!");
      return false;
    }

    for (let i = 0; i < colors.length; i++) {
      const c = colors[i];

      if (!c.color.trim()) {
        toast.warn(`Màu thứ ${i + 1} chưa nhập tên`);
        return false;
      }

      if (!c.hexCode) {
        toast.warn(`Màu ${c.color || i + 1} chưa có mã màu`);
        return false;
      }

      const totalImages = (c.oldImages?.length || 0) + (c.newImages?.length || 0);
      if (totalImages === 0) {
        toast.warn(`Màu [${c.color || `Màu thứ ${i + 1}`}] chưa có hình ảnh. Mỗi màu phải có ít nhất 1 hình ảnh!`);
        return false;
      }

      if (!c.variants || c.variants.length === 0) {
        toast.warn(`Màu ${c.color} phải có ít nhất 1 biến thể`);
        return false;
      }

      if (c.isActive) {
        const activeVariants = c.variants.filter((v: any) => v.isActive);
        if (activeVariants.length === 0) {
          toast.warn(`Màu [${c.color}] phải có ít nhất 1 biến thể đang hoạt động!`);
          return false;
        }
      }

      for (let j = 0; j < c.variants.length; j++) {
        const v = c.variants[j];

        if (!v.size.trim()) {
          toast.warn(`Màu ${c.color} - biến thể ${j + 1} chưa có size`);
          return false;
        }

        if (v.isActive) {
          if (Number(v.costPrice) <= 0) {
            toast.warn(`Màu ${c.color} - size ${v.size} phải có giá vốn > 0`);
            return false;
          }

          if (v.price <= 0) {
            toast.warn(`Màu ${c.color} - size ${v.size} phải có giá bán > 0`);
            return false;
          }
        }

        if (v.stock < 0) {
          toast.warn(`Màu ${c.color} - size ${v.size} tồn kho không hợp lệ`);
          return false;
        }
      }
    }
    return true;
  };

  const triggerUpdate = () => {
    if (!validateForm()) return;

    setConfirmModal({
      isOpen: true,
      title: "Xác nhận cập nhật sản phẩm",
      message: `Bạn có chắc chắn muốn lưu các thay đổi cho sản phẩm "${productData.name}"? Dữ liệu mới sẽ được áp dụng trên toàn hệ thống.`,
      confirmText: "Lưu thay đổi",
      buttonColor: "bg-indigo-600 hover:bg-indigo-700",
      action: executeUpdate
    });
  };

  const executeUpdate = async () => {
    setSaving(true);
    setConfirmModal(prev => ({ ...prev, isOpen: false }));
    try {
      const formData = new FormData();
      let allNewFiles: File[] = [];

      const colorsDataBE = colors.map((c) => {
        const startIndex = allNewFiles.length;
        allNewFiles = [...allNewFiles, ...c.newImages];

        return {
          productColorId: c.productColorId,
          color: c.color,
          hexCode: c.hexCode,
          isActive: c.isActive,
          variants: c.variants,
          oldImages: c.oldImages,
          newImageIndices: c.newImages.map((_: any, i: number) => startIndex + i)
        };
      });

      formData.append("data", JSON.stringify({ productData, colorsData: colorsDataBE }));
      allNewFiles.forEach(f => formData.append("files", f));

      await productService.updateFullProduct(id!, formData);
      toast.success("Cập nhật sản phẩm thành công!");
      navigate("/admin/products");
    } catch (err: any) {
      toast.error("Lỗi: " + (err.response?.data?.message || "Lỗi hệ thống khi cập nhật"));
    } finally {
      setSaving(false);
    }
  };

  const triggerDeleteColor = (cIdx: number) => {
    // Nếu chỉ có 1 màu sắc duy nhất -> Không cho xóa / ngừng kinh doanh!
    if (colors.length <= 1) {
      toast.warn("Sản phẩm phải có ít nhất 1 màu sắc! Bạn không thể xóa hoặc ngừng kinh doanh màu duy nhất.");
      return;
    }

    // Nếu chỉ còn 1 nhóm màu đang hoạt động -> Không cho ngừng kinh doanh màu hoạt động duy nhất!
    const activeColors = colors.filter(cl => cl.isActive);
    if (activeColors.length <= 1 && colors[cIdx].isActive) {
      toast.warn("Sản phẩm phải có ít nhất 1 nhóm màu đang hoạt động! Bạn không thể ngừng kinh doanh màu hoạt động duy nhất.");
      return;
    }

    const colorName = colors[cIdx]?.color || `Màu #${cIdx + 1}`;

    // Nếu là màu mới thêm chưa lưu vào CSDL
    if (!colors[cIdx].productColorId) {
      const nc = colors.filter((_, i) => i !== cIdx);
      setColors(nc);
      toast.info(`Đã gỡ nhóm màu "${colorName}" chưa lưu`);
      return;
    }

    // Nếu là màu đã có trong CSDL: Xóa mềm
    setConfirmModal({
      isOpen: true,
      title: "Xác nhận ngừng kinh doanh nhóm màu",
      message: `Bạn có chắc muốn ngừng kinh doanh nhóm màu "${colorName}"? Nhóm màu và toàn bộ biến thể của nó sẽ được làm mờ trên trang quản trị và ẩn khỏi khách hàng. Bạn có thể khôi phục lại bất kỳ lúc nào.`,
      confirmText: "Ngừng kinh doanh",
      buttonColor: "bg-rose-600 hover:bg-rose-700",
      action: () => {
        const nc = [...colors];
        nc[cIdx].isActive = false;
        nc[cIdx].variants = nc[cIdx].variants.map((v: any) => ({ ...v, isActive: false }));
        setColors(nc);
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        toast.info(`Đã chuyển nhóm màu "${colorName}" sang ngừng kinh doanh`);
      }
    });
  };

  const triggerDeleteVariant = (cIdx: number, vIdx: number, size: string) => {
    // Nếu màu này chỉ có 1 biến thể duy nhất -> Không cho xóa!
    if (colors[cIdx].variants.length <= 1) {
      toast.warn("Mỗi màu sắc phải có ít nhất 1 biến thể! Bạn không thể xóa biến thể duy nhất còn lại.");
      return;
    }

    // Nếu màu này chỉ còn 1 biến thể đang hoạt động -> Không cho ngừng kinh doanh biến thể duy nhất!
    const activeVariants = colors[cIdx].variants.filter((v: any) => v.isActive);
    if (activeVariants.length <= 1 && colors[cIdx].variants[vIdx].isActive) {
      toast.warn("Mỗi màu sắc phải có ít nhất 1 biến thể đang hoạt động! Bạn không thể ẩn biến thể hoạt động duy nhất.");
      return;
    }

    // Nếu là biến thể mới tạo chưa lưu DB, gỡ khỏi mảng
    if (!colors[cIdx].variants[vIdx].productVariantId) {
      const nc = [...colors];
      nc[cIdx].variants.splice(vIdx, 1);
      setColors(nc);
      toast.info("Đã gỡ biến thể chưa lưu");
      return;
    }

    // Biến thể đã có trong DB: Xóa mềm (chuyển isActive = false, làm mờ đi và có nút khôi phục)
    setConfirmModal({
      isOpen: true,
      title: "Xác nhận xóa mềm biến thể",
      message: `Bạn có chắc muốn xóa mềm (ngừng kinh doanh) biến thể size "${size || 'này'}"? Biến thể sẽ được làm mờ trên trang quản trị và ẩn khỏi khách hàng. Bạn có thể khôi phục lại bất kỳ lúc nào.`,
      confirmText: "Ngừng kinh doanh",
      buttonColor: "bg-rose-600 hover:bg-rose-700",
      action: () => {
        const nc = [...colors];
        nc[cIdx].variants[vIdx].isActive = false;
        setColors(nc);
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        toast.info(`Đã làm mờ và chuyển size "${size}" sang ngừng kinh doanh`);
      }
    });
  };

  const triggerDeleteOldImage = (cIdx: number, imgIdx: number) => {
    const totalOld = colors[cIdx].oldImages?.length || 0;
    const totalNew = colors[cIdx].newImages?.length || 0;
    if (totalOld <= 1 && totalNew === 0) {
      toast.warn("Mỗi màu sắc phải có ít nhất 1 hình ảnh! Bạn không thể xóa hết ảnh của màu này (vui lòng tải ảnh mới lên trước khi xóa ảnh cũ).");
      return;
    }

    setConfirmModal({
      isOpen: true,
      title: "Xác nhận xóa ảnh",
      message: "Bạn có chắc chắn muốn xóa hình ảnh này của sản phẩm không?",
      confirmText: "Xóa ảnh",
      buttonColor: "bg-rose-600 hover:bg-rose-700",
      action: () => {
        const nc = [...colors];
        nc[cIdx].oldImages.splice(imgIdx, 1);
        setColors(nc);
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        toast.info("Đã xóa ảnh");
      }
    });
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <Loader2 className="animate-spin text-indigo-600" size={40} />
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F1F5F9] py-10 px-4 text-slate-700">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 font-medium transition-colors">
            <ArrowLeft size={18} /> Danh sách
          </button>
          <div className="flex gap-3">
            <button
              onClick={handleAddColor}
              className="flex items-center gap-2 bg-white border border-slate-200 text-slate-600 px-6 py-2.5 rounded-xl font-semibold hover:bg-slate-50 transition-all active:scale-95"
            >
              <Palette size={18} /> Thêm màu sắc
            </button>
            <button
              onClick={triggerUpdate}
              disabled={saving}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-xl font-semibold shadow-sm disabled:opacity-50 transition-all active:scale-95"
            >
              {saving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
              Lưu thay đổi
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
              <h2 className="text-lg font-semibold mb-6 flex items-center gap-2 text-slate-800">
                <Package size={20} className="text-indigo-500" /> Thông tin chính
              </h2>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Tên sản phẩm</label>
                    <input type="text" className="w-full px-4 py-3 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 border-none font-medium" value={productData.name} onChange={e => setProductData({ ...productData, name: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Đường dẫn (Slug)</label>
                    <input type="text" className="w-full px-4 py-3 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 border-none font-medium" value={productData.slug} onChange={e => setProductData({ ...productData, slug: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Thương hiệu</label>
                    <select
                      className="w-full px-4 py-3 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 border-none font-medium"
                      value={productData.brandId}
                      onChange={e => setProductData({ ...productData, brandId: e.target.value })}
                    >
                      <option value="">-- Chọn thương hiệu --</option>
                      {brands.map((b) => (
                        <option key={b.brandId} value={b.brandId}>{b.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Chất liệu</label>
                    <input type="text" placeholder="VD: 100% Cotton, Linen..." className="w-full px-4 py-3 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 border-none font-medium" value={productData.material} onChange={e => setProductData({ ...productData, material: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Form dáng</label>
                    <select
                      className="w-full px-4 py-3 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 border-none font-medium"
                      value={productData.fitId}
                      onChange={e => setProductData({ ...productData, fitId: e.target.value })}
                    >
                      <option value="">-- Chọn form dáng --</option>
                      {fits.map((f) => (
                        <option key={f.fitId} value={f.fitId}>{f.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Giới tính</label>
                    <select className="w-full px-4 py-3 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 border-none font-medium" value={productData.gender} onChange={e => setProductData({ ...productData, gender: e.target.value })}>
                      <option value="unisex">Unisex (Cả nam & nữ)</option>
                      <option value="men">Nam</option>
                      <option value="women">Nữ</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Mô tả sản phẩm</label>
                  <textarea rows={4} className="w-full px-4 py-3 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 border-none" value={productData.description} onChange={e => setProductData({ ...productData, description: e.target.value })} />
                </div>
              </div>
            </section>

            <div className="space-y-6">
              {colors.map((c, cIdx) => (
                <section key={cIdx} className={`bg-white rounded-2xl shadow-sm border transition-all ${!c.isActive ? 'opacity-75 bg-slate-50/80 border-dashed border-amber-300' : 'border-slate-200'}`}>
                  <div className={`px-6 py-4 flex items-center justify-between border-b ${!c.isActive ? 'bg-amber-50/60 border-amber-200' : 'bg-slate-50 border-slate-100'}`}>
                    <div className="flex items-center gap-4 flex-1">
                      <input
                        type="color"
                        className="w-8 h-8 rounded-lg cursor-pointer border-none bg-transparent"
                        value={c.hexCode}
                        onChange={(e) => {
                          const nc = [...colors];
                          nc[cIdx].hexCode = e.target.value;
                          setColors(nc);
                        }}
                      />
                      <input
                        type="text"
                        placeholder="Tên màu (VD: Đen nhám)"
                        className="bg-transparent border-none font-bold text-slate-700 outline-none focus:ring-0 p-0 w-full"
                        value={c.color}
                        onChange={(e) => {
                          const nc = [...colors];
                          nc[cIdx].color = e.target.value;
                          setColors(nc);
                        }}
                      />
                      {!c.isActive && (
                        <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800 border border-amber-300 shrink-0">
                          Đã ngừng kinh doanh
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {!c.isActive ? (
                        <button
                          type="button"
                          onClick={() => {
                            const nc = [...colors];
                            nc[cIdx].isActive = true;
                            setColors(nc);
                            toast.success(`Đã khôi phục nhóm màu "${c.color || 'này'}"`);
                          }}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-colors shadow-sm"
                          title="Khôi phục nhóm màu hoạt động trở lại"
                        >
                          <RotateCcw size={14} /> Khôi phục màu
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => triggerDeleteColor(cIdx)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-amber-700 hover:bg-amber-50 border border-slate-200 hover:border-amber-200 transition-colors"
                          title="Ngừng kinh doanh nhóm màu này"
                        >
                          <EyeOff size={14} /> Ngừng kinh doanh
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => triggerDeleteColor(cIdx)}
                        className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title={c.productColorId ? "Ngừng kinh doanh nhóm màu này" : "Xóa nhóm màu chưa lưu"}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  <div className="p-6 space-y-8">
                    <div className="space-y-3">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Hình ảnh phiên bản</p>
                      <div className="flex flex-wrap gap-4">
                        {c.oldImages.map((img: any, i: number) => (
                          <div key={`old-${i}`} className="relative w-24 h-24 group shadow-sm">
                            <img src={`http://localhost:3000/${img.url}`} className="w-full h-full object-cover rounded-xl border border-slate-100" />
                            <button
                              type="button"
                              onClick={() => triggerDeleteOldImage(cIdx, i)}
                              className="absolute -top-2 -right-2 bg-rose-500 text-white rounded-full p-1 shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                              title="Xóa ảnh này"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                        {c.newPreviews.map((url: string, i: number) => (
                          <div key={`new-${i}`} className="relative w-24 h-24 group shadow-sm">
                            <img src={url} className="w-full h-full object-cover rounded-xl border-2 border-indigo-200" />
                            <div className="absolute top-1 left-1 bg-indigo-600 text-[8px] text-white px-1.5 py-0.5 rounded font-bold uppercase">Mới</div>
                            <button
                              type="button"
                              onClick={() => {
                                const totalOld = colors[cIdx].oldImages?.length || 0;
                                const totalNew = colors[cIdx].newImages?.length || 0;
                                if (totalOld === 0 && totalNew <= 1) {
                                  toast.warn("Mỗi màu sắc phải có ít nhất 1 hình ảnh! Bạn không thể xóa hết ảnh của màu này.");
                                  return;
                                }
                                const nc = [...colors];
                                nc[cIdx].newImages.splice(i, 1);
                                nc[cIdx].newPreviews.splice(i, 1);
                                setColors(nc);
                              }}
                              className="absolute -top-2 -right-2 bg-slate-800 text-white rounded-full p-1 shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ))}
                        <label className="w-24 h-24 border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 hover:border-indigo-300 transition-all text-slate-400 gap-1">
                          <Upload size={20} />
                          <span className="text-[9px] font-bold uppercase">Thêm ảnh</span>
                          <input type="file" multiple accept="image/*,image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={e => handleFileChange(cIdx, e)} />
                        </label>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Kích thước & Kho hàng</p>
                      <div className="space-y-3">
                        {c.variants.map((v: any, vIdx: number) => (
                          <div key={vIdx} className={`flex items-end gap-3 p-4 rounded-xl border transition-all ${!v.isActive ? 'opacity-65 bg-amber-50/40 border-dashed border-amber-300' : 'bg-slate-50 border-slate-100'}`}>
                            <div className="flex-1">
                              <div className="flex items-center gap-1.5 mb-1.5 ml-1">
                                <p className="text-[10px] font-bold text-slate-400 uppercase">Size</p>
                                {!v.isActive && (
                                  <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                    Ngừng bán
                                  </span>
                                )}
                              </div>
                              <input
                                placeholder="XL, 42..."
                                className="w-full px-3 py-2.5 rounded-lg border-none ring-1 ring-slate-200 outline-none text-sm font-bold bg-white focus:ring-2 focus:ring-indigo-500 shadow-sm"
                                value={v.size}
                                onChange={e => { const nc = [...colors]; nc[cIdx].variants[vIdx].size = e.target.value; setColors(nc); }}
                              />
                            </div>
                            <div className="flex-1">
                              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 ml-1">Giá vốn</p>
                              <input
                                type="number"
                                min={0}
                                placeholder="VD: 100000"
                                className="w-full px-3 py-2.5 rounded-lg border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold text-slate-700 bg-white shadow-sm"
                                value={v.costPrice || ''}
                                onChange={e => { const nc = [...colors]; nc[cIdx].variants[vIdx].costPrice = Number(e.target.value); setColors(nc); }}
                              />
                            </div>
                            <div className="flex-1">
                              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 ml-1">Giá bán</p>
                              <input type="number" className="w-full px-3 py-2.5 rounded-lg border-none ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-bold text-emerald-600 bg-white shadow-sm" value={v.price} onChange={e => { const nc = [...colors]; nc[cIdx].variants[vIdx].price = Number(e.target.value); setColors(nc); }} />
                            </div>
                            <div className="flex-1">
                              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1.5 ml-1">Số lượng</p>
                              <input
                                type="number"
                                disabled={Boolean(v.productVariantId)}
                                title={v.productVariantId ? "Điều chỉnh số lượng tại mục Quản lý tồn kho" : "Nhập số lượng ban đầu"}
                                className={`w-full px-3 py-2.5 rounded-lg border-none ring-1 ring-slate-200 outline-none text-sm font-bold shadow-sm ${
                                  v.productVariantId
                                    ? "bg-slate-100 text-slate-500 cursor-not-allowed"
                                    : "bg-white focus:ring-2 focus:ring-indigo-500"
                                }`}
                                value={v.stock}
                                onChange={e => {
                                  if (v.productVariantId) return;
                                  const nc = [...colors];
                                  nc[cIdx].variants[vIdx].stock = Number(e.target.value);
                                  setColors(nc);
                                }}
                              />
                            </div>

                            <div className="flex gap-1.5 items-center">
                              {!v.isActive ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const nc = [...colors];
                                    nc[cIdx].variants[vIdx].isActive = true;
                                    setColors(nc);
                                    toast.success(`Đã khôi phục biến thể size "${v.size || ''}" hoạt động trở lại`);
                                  }}
                                  className="flex items-center gap-1.5 px-3 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold transition-all shadow-sm cursor-pointer whitespace-nowrap"
                                  title="Khôi phục biến thể hoạt động trở lại"
                                >
                                  <RotateCcw size={14} /> Khôi phục
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => triggerDeleteVariant(cIdx, vIdx, v.size)}
                                  className="flex items-center gap-1 px-3 py-2.5 text-slate-500 hover:text-amber-700 hover:bg-amber-50 rounded-lg text-xs font-medium border border-slate-200 hover:border-amber-200 transition-colors cursor-pointer"
                                  title="Ngừng kinh doanh biến thể này (xóa mềm)"
                                >
                                  <EyeOff size={15} /> <span className="hidden sm:inline">Ẩn</span>
                                </button>
                              )}

                              {!v.productVariantId && (
                                <button
                                  type="button"
                                  onClick={() => triggerDeleteVariant(cIdx, vIdx, v.size)}
                                  className="p-2.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                                  title="Xóa biến thể nháp"
                                >
                                  <Trash2 size={16} />
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                        <button onClick={() => handleAddVariant(cIdx)} className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 transition-colors px-2 py-1">
                          <Plus size={14} /> Thêm biến thể mới
                        </button>
                      </div>
                    </div>
                  </div>
                </section>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <section className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
              <h3 className="font-semibold mb-4 flex items-center gap-2 text-slate-800"><Layers size={18} className="text-indigo-500" /> Phân loại</h3>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Danh mục cấp 2</label>
                  <div className="relative">
                    <select
                      className="w-full px-4 py-3 bg-slate-50 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 border-none font-medium appearance-none cursor-pointer"
                      value={productData.categoryId}
                      onChange={e => setProductData({ ...productData, categoryId: e.target.value })}
                    >
                      {categories.map(cat => <option key={cat.categoryId} value={cat.categoryId}>{cat.parent?.name} › {cat.name}</option>)}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-slate-700">Đang kinh doanh</p>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tight">Trạng thái toàn cục</p>
                </div>
                <button
                  onClick={() => setProductData({ ...productData, isActive: !productData.isActive })}
                  className={`w-12 h-6.5 rounded-full transition-all relative ${productData.isActive ? 'bg-indigo-600 shadow-inner' : 'bg-slate-300'}`}
                >
                  <div className={`absolute top-1 w-4.5 h-4.5 bg-white rounded-full shadow-md transition-all ${productData.isActive ? 'left-6.5' : 'left-1'}`} />
                </button>
              </div>
            </section>

            <div className="bg-amber-50 p-6 rounded-2xl border border-amber-100 flex gap-3 shadow-sm">
              <Info className="text-amber-500 shrink-0" size={20} />
              <div className="space-y-1">
                <p className="text-xs text-amber-800 font-bold uppercase tracking-tight">Lưu ý quan trọng</p>
                <p className="text-[11px] text-amber-700 leading-relaxed font-medium">
                  Các biến thể đã có lịch sử giao dịch sẽ <span className="font-bold underline">bị khóa ô nhập Size</span> để bảo vệ tính nhất quán của đơn hàng. Bạn chỉ có thể sửa Giá, Kho hoặc Ẩn chúng.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-50 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 max-w-md w-full overflow-hidden p-6 space-y-5 animate-in zoom-in-95 duration-200">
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
                disabled={saving}
                className={`px-5 py-2 text-white rounded-xl text-xs font-black shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 ${confirmModal.buttonColor} disabled:opacity-50`}
              >
                {saving ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    <span>Đang lưu...</span>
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

export default EditProduct;