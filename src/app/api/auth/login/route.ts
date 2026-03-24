import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
// @ts-ignore
import User from '@/models/Users';
import bcrypt from 'bcryptjs';
import { signToken } from '@/lib/auth';

const MONGODB_URI = process.env.MONGODB_URI;

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { email, password } = body;

        if (!email || !password) {
            return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
        }

        if (mongoose.connection.readyState !== 1) {
            if (MONGODB_URI) {
                await mongoose.connect(MONGODB_URI);
            } else {
                return NextResponse.json({ error: 'Database connection failed' }, { status: 500 });
            }
        }

        const user = await User.findOne({ userEmail: email.toLowerCase() });
        if (!user) {
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        if (user.role !== 'admin') {
            return NextResponse.json({ error: 'Access denied: Admin role required' }, { status: 403 });
        }

        const token = await signToken({ userId: user._id, role: user.role, email: user.userEmail });

        const response = NextResponse.json({ success: true, message: 'Logged in successfully' }, { status: 200 });

        // Set HTTP-only cookie
        response.cookies.set({
            name: 'admin_token',
            value: token,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60 * 24 // 1 day in seconds
        });

        return response;
    } catch (error) {
        console.error('Login error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
