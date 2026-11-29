import fs from 'fs';
import path from 'path';
import { Request, Response } from "express";
import { AppDataSource } from "../config/data-source";
import { Product } from "../models/Product";
import { ProductColor } from "../models/ProductColor";
import { ProductVariant } from "../models/ProductVariant";
import { ProductImage } from "../models/ProductImage";
import { AdminLog } from "../models/AdminLog";
import { OrderItem } from "../models/OrderItem";

const generateSku = (productId: number, colorName: string, size: string): string => {
  const cleanColor = (colorName || "COLOR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase();
  const cleanSize = (size || "FREE")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]/g, "")
    .toUpperCase();
  return `SP${productId}-${cleanColor || "CL"}-${cleanSize || "SZ"}`;
};

export class AdminProductController {


  private static async logAction(adminId: number, action: string) {
    const logRepo = AppDataSource.getRepository(AdminLog);
    await logRepo.save(logRepo.create({ admin: { adminId }, action }));
  }

  static async getProducts(req: Request, res: Response) {
    try {
      const page = parseInt(req.query.page as string);
      const limit = parseInt(req.query.limit as string);
      const search = (req.query.search as string);
      const categoryId = req.query.categoryId && req.query.categoryId !== ""
        ? Number(req.query.categoryId)
        : undefined;
      const isActiveParam = req.query.isActive;
      const isActive = isActiveParam === 'false' ? false : true;

      const skip = (page - 1) * limit;
      const productRepo = AppDataSource.getRepository(Product);

      const qb = productRepo.createQueryBuilder("product")
        .select("product.productId", "productId")
        .where("product.name LIKE :search", { search: `%${search}%` })
        .andWhere("product.isActive = :isActive", { isActive });

      if (categoryId !== undefined) {
        qb.andWhere("product.category = :categoryId", { categoryId });
      }

      const total = await qb.getCount();
      const idsRaw = await qb.orderBy("product.productId", "DESC").skip(skip).take(limit).getRawMany();
      const ids = idsRaw.map(i => i.productId);

      if (ids.length === 0) {
        return res.json({ items: [], meta: { totalItems: 0, totalPages: 0, currentPage: page } });
      }

      const products = await productRepo.createQueryBuilder("product")
        .leftJoinAndSelect("product.category", "category")
        .leftJoinAndSelect("product.brand", "brand")
        .leftJoinAndSelect("product.fit", "fit")
        .leftJoinAndSelect("product.colors", "color")
        .leftJoinAndSelect("color.images", "image")
        .leftJoinAndSelect("product.variants", "variant", "variant.isActive = true")
        .whereInIds(ids)
        .orderBy("product.productId", "DESC")
        .getMany();

      return res.json({
        items: products,
        meta: {
          totalItems: total,
          itemCount: products.length,
          itemsPerPage: limit,
          totalPages: Math.ceil(total / limit),
          currentPage: page,
        },
      });
    } catch (err) {
      console.error(err);
      return res.status(500).json({ message: "Lỗi lấy danh sách sản phẩm" });
    }
  }

  static async getDetail(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const product = await AppDataSource.getRepository(Product).findOne({
        where: { productId: Number(id) },
        relations: ["category", "brand", "fit", "colors", "colors.images", "variants", "variants.color"],
      });

      if (!product) return res.status(404).json({ message: "Không tìm thấy sản phẩm" });

      return res.json(product);
    } catch (err) {
      return res.status(500).json({ message: "Lỗi hệ thống khi lấy chi tiết" });
    }
  }


  static async createProduct(req: Request, res: Response) {
    const queryRunner = AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      if (!req.body.data) throw new Error("Thiếu dữ liệu!");
      const { productData, colorsData } = JSON.parse(req.body.data);
      const files = req.files as Express.Multer.File[];
      const adminId = (req as any).admin.adminId;

      if (!productData.name?.trim()) throw new Error("Tên sản phẩm không được để trống!");
      if (!productData.categoryId) throw new Error("Vui lòng chọn danh mục sản phẩm!");
      if (!productData.brandId) throw new Error("Vui lòng chọn thương hiệu sản phẩm!");
      if (!productData.fitId) throw new Error("Vui lòng chọn form dáng sản phẩm!");

      if (!colorsData || colorsData.length === 0) throw new Error("Vui lòng thêm ít nhất một màu sắc!");
      for (const colorItem of colorsData) {
        if (!colorItem.imageIndices || colorItem.imageIndices.length === 0) {
          throw new Error(`Màu [${colorItem.color || 'này'}] phải có ít nhất 1 hình ảnh! Không được để trống ảnh.`);
        }
        if (!colorItem.variants || colorItem.variants.length === 0) {
          throw new Error(`Màu [${colorItem.color}] phải có ít nhất 1 biến thể`);
        }
        for (const v of colorItem.variants) {
          if (!v.size?.trim()) throw new Error(`Vui lòng nhập Size cho màu [${colorItem.color}]`);
          if (v.price === undefined || Number(v.price) <= 0) {
            throw new Error(`Giá bán của màu [${colorItem.color}] - size [${v.size}] phải lớn hơn 0`);
          }
          if (v.costPrice === undefined || Number(v.costPrice) <= 0) {
            throw new Error(`Giá vốn của màu [${colorItem.color}] - size [${v.size}] phải lớn hơn 0`);
          }
        }
      }

      const savedProduct = await queryRunner.manager.save(Product, {
        ...productData,
        category: { categoryId: productData.categoryId },
        brand: productData.brandId ? ({ brandId: Number(productData.brandId) } as any) : null,
        fit: productData.fitId ? ({ fitId: Number(productData.fitId) } as any) : null,
        isActive: true
      });


      for (const colorItem of colorsData) {
        const savedColor = await queryRunner.manager.save(ProductColor, {
          color: colorItem.color,
          hexCode: colorItem.hexCode,
          product: savedProduct,
        });

        for (const v of colorItem.variants) {
          const skuCode = v.sku?.trim() || generateSku(savedProduct.productId, colorItem.color, v.size);
          await queryRunner.manager.save(ProductVariant, {
            ...v,
            product: savedProduct,
            color: savedColor,
            sku: skuCode,
            costPrice: Number(v.costPrice) || 0,
            isActive: true
          });
        }

        for (const idx of colorItem.imageIndices) {
          await queryRunner.manager.save(ProductImage, {
            url: `uploads/products/${files[idx].filename}`,
            color: savedColor,
          });
        }
      }

      await AdminProductController.logAction(adminId, `Tạo sản phẩm mới: ${savedProduct.name}`);
      await queryRunner.commitTransaction();
      return res.status(201).json({ message: "Thêm sản phẩm thành công", productId: savedProduct.productId });

    } catch (err: any) {
      await queryRunner.rollbackTransaction();
      return res.status(400).json({ message: err.message });
    } finally {
      await queryRunner.release();
    }
  }


  static async updateProduct(req: Request, res: Response) {
    const { id } = req.params;
    const queryRunner = AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      if (!req.body.data) throw new Error("Dữ liệu không hợp lệ!");
      const { productData, colorsData } = JSON.parse(req.body.data);
      const files = req.files as Express.Multer.File[];
      const adminId = (req as any).admin.adminId;

      if (!productData.name?.trim()) throw new Error("Tên sản phẩm không được để trống!");
      if (!productData.categoryId) throw new Error("Vui lòng chọn danh mục sản phẩm!");
      if (!productData.brandId) throw new Error("Vui lòng chọn thương hiệu sản phẩm!");
      if (!productData.fitId) throw new Error("Vui lòng chọn form dáng sản phẩm!");

      if (!colorsData || colorsData.length === 0) throw new Error("Vui lòng thêm ít nhất một màu sắc!");
      const activeColors = colorsData.filter((c: any) => c.isActive !== false);
      if (activeColors.length === 0) throw new Error("Sản phẩm phải có ít nhất 1 nhóm màu đang hoạt động!");

      for (const colorItem of colorsData) {
        const oldImgsCount = colorItem.oldImages?.length || 0;
        const newImgsCount = colorItem.newImageIndices?.length || 0;
        if (oldImgsCount + newImgsCount === 0) {
          throw new Error(`Màu [${colorItem.color || 'này'}] phải có ít nhất 1 hình ảnh! Không được xóa hết toàn bộ ảnh.`);
        }
        if (!colorItem.variants || colorItem.variants.length === 0) {
          throw new Error(`Màu [${colorItem.color}] phải có ít nhất 1 biến thể`);
        }
        if (colorItem.isActive !== false) {
          const activeVariants = colorItem.variants.filter((v: any) => v.isActive !== false);
          if (activeVariants.length === 0) {
            throw new Error(`Màu [${colorItem.color}] phải có ít nhất 1 biến thể đang hoạt động!`);
          }
        }
        for (const v of colorItem.variants) {
          if (!v.size?.trim()) throw new Error(`Vui lòng nhập Size cho màu [${colorItem.color}]`);
          if (v.price === undefined || Number(v.price) <= 0) {
            throw new Error(`Giá bán của màu [${colorItem.color}] - size [${v.size}] phải lớn hơn 0`);
          }
          if (v.costPrice === undefined || Number(v.costPrice) <= 0) {
            throw new Error(`Giá vốn của màu [${colorItem.color}] - size [${v.size}] phải lớn hơn 0`);
          }
        }
      }

      const productRepo = queryRunner.manager.getRepository(Product);
      const colorRepo = queryRunner.manager.getRepository(ProductColor);
      const variantRepo = queryRunner.manager.getRepository(ProductVariant);
      const imageRepo = queryRunner.manager.getRepository(ProductImage);


      const product = await productRepo.findOne({ where: { productId: Number(id) } });
      if (!product) throw new Error("Sản phẩm không tồn tại");

      Object.assign(product, productData);
      if (productData.categoryId) product.category = { categoryId: Number(productData.categoryId) } as any;
      if (productData.brandId !== undefined) {
        product.brand = productData.brandId ? ({ brandId: Number(productData.brandId) } as any) : null;
      }
      if (productData.fitId !== undefined) {
        product.fit = productData.fitId ? ({ fitId: Number(productData.fitId) } as any) : null;
      }
      await productRepo.save(product);

      // XÓA MỀM các nhóm màu bị quản trị viên gỡ bỏ khỏi sản phẩm
      const dbColors = await colorRepo.find({ where: { product: { productId: Number(id) } } });
      const incomingColorIds = colorsData.map((c: any) => c.productColorId).filter(Boolean);
      for (const dbC of dbColors) {
        if (!incomingColorIds.includes(dbC.productColorId)) {
          await colorRepo.update(dbC.productColorId, { isActive: false });
          await variantRepo.update({ color: { productColorId: dbC.productColorId } }, { isActive: false });
        }
      }

      for (const colorItem of colorsData) {
        let colorEntity: ProductColor;

        if (colorItem.productColorId) {

          colorEntity = await colorRepo.findOneOrFail({ where: { productColorId: colorItem.productColorId } });
          colorEntity.color = colorItem.color;
          colorEntity.hexCode = colorItem.hexCode;
          colorEntity.isActive = colorItem.isActive ?? true;
          await colorRepo.save(colorEntity);


          const dbImages = await imageRepo.find({ where: { color: { productColorId: colorEntity.productColorId } } });
          const remainingImageIds = (colorItem.oldImages || []).map((img: any) => img.productImageId);

          for (const dbImg of dbImages) {
            if (!remainingImageIds.includes(dbImg.productImageId)) {

              const filePath = path.join(__dirname, '../../', dbImg.url);
              if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

              await imageRepo.remove(dbImg);
            }
          }
        } else {

          colorEntity = await colorRepo.save(colorRepo.create({
            color: colorItem.color,
            hexCode: colorItem.hexCode,
            product: product,
            isActive: true
          }));
        }

        if (colorItem.newImageIndices && colorItem.newImageIndices.length > 0) {
          for (const idx of colorItem.newImageIndices) {
            if (files[idx]) {
              await imageRepo.save(imageRepo.create({
                url: `uploads/products/${files[idx].filename}`,
                color: colorEntity
              }));
            }
          }
        }


        if (colorItem.variants) {
          if (colorEntity.productColorId) {
            const dbVariants = await variantRepo.find({
              where: { color: { productColorId: colorEntity.productColorId } }
            });
            const incomingVariantIds = colorItem.variants
              .map((v: any) => v.productVariantId)
              .filter(Boolean);

            for (const dbV of dbVariants) {
              if (!incomingVariantIds.includes(dbV.productVariantId)) {
                await variantRepo.update(dbV.productVariantId, { isActive: false });
              }
            }
          }

          for (const v of colorItem.variants) {
            const skuCode = v.sku?.trim() || generateSku(product.productId, colorItem.color, v.size);
            if (v.productVariantId) {
              await variantRepo.save({
                productVariantId: v.productVariantId,
                product: product,
                color: colorEntity,
                size: v.size,
                price: Number(v.price),
                costPrice: v.costPrice !== undefined ? Number(v.costPrice) : 0,
                stock: Number(v.stock),
                sku: skuCode,
                isActive: v.isActive !== undefined ? Boolean(v.isActive) : true
              });
            } else {
              await variantRepo.save(variantRepo.create({
                ...v,
                product: product,
                color: colorEntity,
                sku: skuCode,
                costPrice: Number(v.costPrice) || 0,
                isActive: true
              }));
            }
          }
        }
      }

      await AdminProductController.logAction(adminId, `Cập nhật sản phẩm: ${product.name} (ID: ${id})`);
      await queryRunner.commitTransaction();
      return res.json({ success: true, message: "Cập nhật sản phẩm thành công" });

    } catch (err: any) {
      await queryRunner.rollbackTransaction();
      console.error("UPDATE PRODUCT ERROR:", err);
      return res.status(400).json({ message: err.message });
    } finally {
      await queryRunner.release();
    }
  }


  static async toggleProduct(req: Request, res: Response) {
    try {
      const { productId } = req.params;
      const adminId = (req as any).admin.adminId;
      const repo = AppDataSource.getRepository(Product);

      const product = await repo.findOneBy({ productId: Number(productId) });
      if (!product) return res.status(404).json({ message: "Không tìm thấy sản phẩm" });

      product.isActive = !product.isActive;
      await repo.save(product);

      await AdminProductController.logAction(adminId, `Đổi trạng thái sản phẩm ID=${productId} sang ${product.isActive}`);
      return res.json({ success: true, isActive: product.isActive });
    } catch (err) {
      return res.status(500).json({ message: "Lỗi khi đổi trạng thái" });
    }
  }


  static async toggleVariant(req: Request, res: Response) {
    try {
      const { variantId } = req.params;
      const adminId = (req as any).admin.adminId;
      const variantRepo = AppDataSource.getRepository(ProductVariant);

      const variant = await variantRepo.findOneBy({ productVariantId: Number(variantId) });
      if (!variant) return res.status(404).json({ message: "Không tìm thấy biến thể" });

      variant.isActive = !variant.isActive;
      await variantRepo.save(variant);

      const action = `Đổi trạng thái biến thể ID=${variantId} sang ${variant.isActive}`;
      const logRepo = AppDataSource.getRepository(AdminLog);
      await logRepo.save(logRepo.create({ admin: { adminId }, action }));

      return res.json({ success: true, isActive: variant.isActive });
    } catch (err) {
      return res.status(500).json({ message: "Lỗi hệ thống khi toggle biến thể" });
    }
  }
}