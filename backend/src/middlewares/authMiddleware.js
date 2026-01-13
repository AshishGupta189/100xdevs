import jwt from 'jsonwebtoken'

const validatetoken = async(req,res,next)=>{
    try {
        if(!req.headers.authorization){
            return res.status(401).json({
            success:false,
            "error":"Authorization header missing"
        })
        }
        const token = req.headers.authorization?.split(" ")[1];
    if(!token){
        return res.status(401).json({
            success:false,
            "error":"Token missing after Bearer"
        })
    }
    const user=jwt.verify(token,process.env.JWT_SECRET);
    req.user=user;
    next();
    } catch (err) {
        res.status(401).json({ 
            success:false,
            error: err.message 
        });
    }
}

export default validatetoken;