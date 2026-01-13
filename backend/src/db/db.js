import pkg from 'pg';
import dotenv from 'dotenv'
dotenv.config()
const { Pool } = pkg;

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT, 
});


export const createTables = async()=>{
    const createUserTableQuery = `
        create table if not exists users(
            id serial primary key,
            username varchar(100) not null unique,
            password TEXT not null,
            created_at timestamp not null default current_timestamp
        );
    `
    const createBookingsTableQuery = `
        create table if not exists bookings(
            id serial primary key,
            user_id int not null,
            foreign key (user_id) references users(id) ON DELETE CASCADE,
            car_name varchar(100) not null,
            days int not null,
            rent_per_day int not null,
            status TEXT CHECK(status IN ('booked','completed','cancelled')),
            created_at timestamp not null default current_timestamp
        );
    `

    await pool.query(createUserTableQuery);
    await pool.query(createBookingsTableQuery);
} 
export default pool;