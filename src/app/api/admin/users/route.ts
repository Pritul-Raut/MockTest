import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
// @ts-ignore
import User from '@/models/Users';
// import User from '../../models/Users';
import bcrypt from 'bcryptjs';

const MONGODB_URI = process.env.MONGODB_URI;

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { userName, userEmail, password } = body;

        if (!userName || !userEmail || !password) {
            return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
        }

        if (mongoose.connection.readyState !== 1) {
            if (MONGODB_URI) {
                await mongoose.connect(MONGODB_URI);
            } else {
                return NextResponse.json({ error: 'Database connection failed' }, { status: 500 });
            }
        }

        const existingUser = await User.findOne({ userEmail: userEmail.toLowerCase() });
        if (existingUser) {
            return NextResponse.json({ error: 'User with this email already exists' }, { status: 400 });
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        const newUser = await User.create({
            userName,
            userEmail: userEmail.toLowerCase(),
            password: passwordHash,
            role: 'admin',
        });

        return NextResponse.json({ success: true, user: { userName: newUser.userName, userEmail: newUser.userEmail } }, { status: 201 });
    } catch (error) {
        console.error('Error creating user:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
