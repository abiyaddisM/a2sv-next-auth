import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { LoginResponse } from "@/types/types";

const API_BASE_URL = "https://akil-backend.onrender.com";

export const authOptions: NextAuthOptions = {
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.email || !credentials?.password) {
                    throw new Error("Email and password are required");
                }

                try {
                    const response = await fetch(`${API_BASE_URL}/login`, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify({
                            email: credentials.email,
                            password: credentials.password,
                        }),
                    });

                    const data: LoginResponse = await response.json();

                    if (!response.ok || !data.success) {
                        throw new Error(data.message || "Invalid credentials");
                    }

                    if (data.data) {
                        // Return user object with access token
                        return {
                            id: data.data.user.id,
                            name: data.data.user.name,
                            email: data.data.user.email,
                            role: data.data.user.role,
                            profileComplete: data.data.user.profileComplete,
                            profilePicUrl: data.data.user.profilePicUrl,
                            accessToken: data.data.accessToken,
                        };
                    }

                    return null;
                } catch (error) {
                    if (error instanceof Error) {
                        throw new Error(error.message);
                    }
                    throw new Error("Authentication failed");
                }
            },
        }),
    ],
    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60, // 30 days
    },
    callbacks: {
        async jwt({ token, user }) {
            if (user) {
                token.accessToken = (user as unknown as { accessToken: string }).accessToken;
                token.user = {
                    id: user.id as string,
                    name: user.name as string,
                    email: user.email as string,
                    role: (user as unknown as { role: string }).role,
                    profileComplete: (user as unknown as { profileComplete: boolean }).profileComplete,
                    profilePicUrl: (user as unknown as { profilePicUrl?: string }).profilePicUrl,
                };
            }
            return token;
        },
        async session({ session, token }) {
            if (token) {
                session.accessToken = token.accessToken as string;
                session.user = token.user as typeof session.user;
            }
            return session;
        },
    },
    pages: {
        signIn: "/signin",
        error: "/signin",
    },
    debug: process.env.NODE_ENV === "development",
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
