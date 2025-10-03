import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export const hashPassword = async (password) => {
    return await bcrypt.hash(password, 10);
};

export const comparePassword = async (password, hashPassword) => {
    return await bcrypt.compare(password, hashPassword);
};

export const generateAccessToken = (user) => {
    return jwt.sign({id: user.id, role: user.role}, process.env.JWT_SECRET, {expiresIn: '15m'});
};

export const generateRefreshToken = (user) => {
    return jwt.sign({id: user.id, role: user.role}, process.env.JWT_REFRESH_SECRET, {expiresIn: '7d'});
};