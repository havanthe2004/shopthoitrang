import { AppDataSource } from "../config/data-source";
import { Brand } from "../models/Brand";
import { Fit } from "../models/Fit";

export async function seedBrandAndFit() {
    try {
        const brandRepo = AppDataSource.getRepository(Brand);
        const fitRepo = AppDataSource.getRepository(Fit);

        const initialBrands = [
            { name: "Coolmate", slug: "coolmate" },
            { name: "Zara", slug: "zara" },
            { name: "Routine", slug: "routine" },
            { name: "Uniqlo", slug: "uniqlo" },
            { name: "MLB", slug: "mlb" },
            { name: "Nike", slug: "nike" },
            { name: "Adidas", slug: "adidas" },
        ];

        for (const item of initialBrands) {
            const exists = await brandRepo.findOne({ where: { slug: item.slug } });
            if (!exists) {
                await brandRepo.save(brandRepo.create(item));
            }
        }

        const initialFits = [
            { name: "Regular Fit", slug: "regular-fit" },
            { name: "Slim Fit", slug: "slim-fit" },
            { name: "Oversize", slug: "oversize" },
            { name: "Loose Fit", slug: "loose-fit" },
            { name: "Boxy Fit", slug: "boxy-fit" },
        ];

        for (const item of initialFits) {
            const exists = await fitRepo.findOne({ where: { slug: item.slug } });
            if (!exists) {
                await fitRepo.save(fitRepo.create(item));
            }
        }

        console.log("✅ Seed dữ liệu Brand & Fit thành công!");
    } catch (error) {
        console.error("❌ Lỗi khi seed Brand & Fit:", error);
    }
}

