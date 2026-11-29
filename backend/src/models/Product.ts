import {
    Entity, PrimaryGeneratedColumn, Column,
    ManyToOne, OneToMany, JoinColumn
} from "typeorm";
import { Category } from "./Category";
import { ProductVariant } from "./ProductVariant";
import { ProductColor } from "./ProductColor";
import { Brand } from "./Brand";
import { Fit } from "./Fit";

@Entity("products")
export class Product {
    @PrimaryGeneratedColumn()
    productId!: number;

    @Column()
    name!: string;

    @Column({ unique: true })
    slug!: string;

    @ManyToOne(() => Brand, (brand) => brand.products, { nullable: true, onDelete: "SET NULL" })
    @JoinColumn({ name: "brandId" })
    brand!: Brand | null;

    @Column({ nullable: true })
    material!: string; 

    @ManyToOne(() => Fit, (fit) => fit.products, { nullable: true, onDelete: "SET NULL" })
    @JoinColumn({ name: "fitId" })
    fit!: Fit | null;

    @Column({
        type: "enum",
        enum: ["men", "women", "unisex"],
        default: "unisex"
    })
    gender!: string; 

    @Column("text")
    description!: string;

    @Column({ default: 0 })
    sold!: number;

    @ManyToOne(() => Category, c => c.products)
    category!: Category;

    @OneToMany(() => ProductVariant, v => v.product)
    variants!: ProductVariant[];

    @OneToMany(() => ProductColor, c => c.product)
    colors!: ProductColor[];

    @Column({ default: true })
    isActive!: boolean;
}
