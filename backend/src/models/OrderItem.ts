import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { Order } from "./Order";
import { ProductVariant } from "./ProductVariant";

@Entity("order_items")
export class OrderItem {
  @PrimaryGeneratedColumn()
  orderItemId!: number;

  @ManyToOne(() => Order, o => o.items)
  order!: Order;

  @ManyToOne(() => ProductVariant, { nullable: true, onDelete: "SET NULL" })
  variant!: ProductVariant | null;

  @Column()
  quantity!: number;

  @Column("decimal")
  price!: number;

  @Column({ nullable: true })
  productName!: string;

  @Column({ nullable: true })
  colorName!: string;

  @Column({ nullable: true })
  size!: string;

  @Column({ nullable: true })
  image!: string;
}
