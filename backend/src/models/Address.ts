import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { User } from "./User";

@Entity("addresses")
export class Address {
    @PrimaryGeneratedColumn()
    addressId!: number;

    @Column()
    receiverName!: string; 

    @Column()
    phone!: string; 

    @Column()
    province!: string; 

    @Column()
    district!: string; 

    @Column()
    ward!: string; 

    @Column()
    detailAddress!: string; 

    @Column({ default: false })
    isDefault!: boolean; 

    @ManyToOne(() => User, user => user.addresses, { onDelete: 'CASCADE' })
    user!: User;
}