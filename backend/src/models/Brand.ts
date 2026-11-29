import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Product } from "./Product";

@Entity("brands")
export class Brand {
    @PrimaryGeneratedColumn()
    brandId!: number;

    @Column({ unique: true })
    name!: string;

    @Column({ unique: true })
    slug!: string;

    @Column({ default: true })
    isActive!: boolean;

    @OneToMany(() => Product, (product) => product.brand)
    products!: Product[];
}

