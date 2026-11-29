import {
    Entity, PrimaryGeneratedColumn, Column,
    ManyToOne, OneToMany, CreateDateColumn
} from "typeorm";
import { User } from "./User";
import { OrderItem } from "./OrderItem";

@Entity("orders")
export class Order {
    @PrimaryGeneratedColumn()
    orderId!: number;

    @ManyToOne(() => User, u => u.orders)
    user!: User;

    @Column({
        type: "enum",
        enum: ["pending", "approved", "shipping", "completed", "cancelled", "returned", "delivery_failed"],
        default: "pending"
    })
    status!: string;

    @Column()
    receiverName!: string;

    @Column()
    phone!: string;

    @Column()
    address!: string;

    @Column("decimal")
    totalPrice!: number;

    @Column({
        type: "enum",
        enum: ["COD", "VNPAY", "MOMO", "BANK_TRANSFER"],
        default: "COD"
    })
    paymentMethod!: string; 

    @Column({
        type: "enum",
        enum: ["pending", "paid", "refunded", "failed"],
        default: "pending"
    })
    paymentStatus!: string; 

    @Column({ type: "text", nullable: true })
    note!: string;

    @Column({ type: "text", nullable: true })
    cancelReason!: string | null;

    @OneToMany(() => OrderItem, i => i.order)
    items!: OrderItem[];

    @CreateDateColumn()
    createdAt!: Date;
}
