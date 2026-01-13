import jwt from 'jsonwebtoken';
import pool from '../db/db.js';
import bcrypt from 'bcryptjs';

export const signupController = async (req, res) => {
    try {
        const { username, password } = req.body;
       if (!username?.trim() || !password?.trim()) {
        return res.status(400).json({
            success: false,
            error: "Invalid input"
        });
}
        const searchQuery = `select * from users where username =($1)`;
        const userExists = await pool.query(searchQuery,[username]);
        if(userExists.rowCount>0){
            return res.status(409).json({
                success:false,
                error:"Username already exists!"
            })
        }
        const hashPassword = await bcrypt.hash(password, 10);

        const query = `
            INSERT INTO users (username, password)
            VALUES ($1, $2)
            RETURNING id, username
        `;

        const result = await pool.query(query, [username, hashPassword]);
        res.status(201).json({
        success:true,
        data:{
            "message":"User created successfully",
            "userId":result.rows[0].id
        }
        });

    } catch (err) {
        res.status(401).json({ 
            success:false,
            error: err.message });
    }
};

export const loginConroller = async(req,res)=>{
    try {
        const {username,password} = req.body;
        if (!username?.trim() || !password?.trim()) {
        return res.status(400).json({
            success: false,
            error: "Invalid input"
        });
        }
        const searchQuery = `select * from users where username =($1)`;
        const result = await pool.query(searchQuery,[username]);
        if(result.rowCount===0){
            return res.status(401).json(
                {
                    success:false,
                    error:"user does not exist"
                }
            )
        }
        const user = result.rows[0];
        const isPasswordValid = await bcrypt.compare(password,user.password);
        if(!isPasswordValid){
            return res.status(401).json({
                success:false,
                error:"Incorrect Password"
            })
        }
        const token = jwt.sign({"id":user.id,"username":user.username},process.env.JWT_SECRET,{ expiresIn: "1h" });
        return res.status(200).json({
            success:true,
            "data":{
                "message":"Login Successful",
                "token":token
            }
        })
    } catch (err) {
        res.status(401).json({ 
            success:false,
            error: err.message });
    }
}