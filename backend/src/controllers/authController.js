import prisma from '../config/db.js';
import { comparePassword, hashPassword } from '../utils/authUtils.js';

export const test = async (req, res) => {
    const user = await prisma.user.findMany();
    res.send(user);
};

export const register = async (req, res) => {
    const {username, password, role} = req.body;
    if (!username || !password || !role) return res.status(400).json({error: "Missing fields !!!"});
    if (!['ADMIN', 'STAFF'].includes(role.toUpperCase())) return res.status(400).json({ error: 'Invalid role' });
    const checkUser = await prisma.user.findUnique({ where: {username} });
    if (checkUser) return res.status(409).json('Username already taken !!!');
    
    try {
        const hash = await hashPassword(password)
        
        const user = await prisma.user.create({ data: {username, password: hash, role: role.toUpperCase()} });
        res.status(200).json({message: 'Register success', userId: user.id});
    } catch (err) {
        return res.status(500).json({error: "Internal server error", err})
    };
};

export const login = async (req, res) => {
    const {username, password} = req.body;
    if (!username || !password) return res.status(400).json({error: "Missing fields !!!"});

    try {
        const user = await prisma.user.findUnique({ where: {username} });
        if (!user) return res.status(401).json({error: "Wrong credentials !!!"});
        const checkPassword = await comparePassword(password, user.password);
        if (!checkPassword) return res.status(401).json({ error: 'Invalid credentials' });

        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);

        await prisma.user.update({
            where: {id: user.id},
            data: {refreshToken}
        });

        res.json({accessToken});
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    };
};