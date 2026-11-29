import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { Product } from "./Product";

@Entity("fits")
export class Fit {
    @PrimaryGeneratedColumn()
    fitId!: number;

    @Column({ unique: true })
    name!: string;

    @Column({ unique: true })
    slug!: string;

    @Column({ default: true })
    isActive!: boolean;

    @OneToMany(() => Product, (product) => product.fit)
    products!: Product[];
}

