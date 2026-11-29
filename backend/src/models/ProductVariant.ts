import {
    Entity, PrimaryGeneratedColumn, Column,
    ManyToOne, Unique
} from "typeorm";
import { Product } from "./Product";
import { ProductColor } from "./ProductColor";

@Entity("product_variants")
@Unique(["product", "color", "size"]) 
export class ProductVariant {
    @PrimaryGeneratedColumn()
    productVariantId!: number;

    @ManyToOne(() => Product, p => p.variants, { onDelete: "CASCADE" })
    product!: Product;

    @ManyToOne(() => ProductColor, c => c.variants, { onDelete: "CASCADE" })
    color!: ProductColor;

    @Column()
    size!: string;

    @Column("decimal", { precision: 12, scale: 2 })
    price!: number;

    @Column("decimal", { precision: 12, scale: 2, default: 0 })
    costPrice!: number;

    @Column({ unique: true, nullable: true })
    sku!: string;

    @Column()
    stock!: number;

    @Column({ default: true })
    isActive!: boolean;
}