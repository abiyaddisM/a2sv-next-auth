"use client";

import { useState, FormEvent, ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { FormErrors, LoginFormData } from "@/types/types";

export default function SigninPage() {
    const router = useRouter();
    const [formData, setFormData] = useState<LoginFormData>({
        email: "",
        password: "",
    });
    const [errors, setErrors] = useState<FormErrors>({});
    const [isLoading, setIsLoading] = useState(false);
    const [apiError, setApiError] = useState("");

    const validateForm = (): boolean => {
        const newErrors: FormErrors = {};

        // Email validation
        if (!formData.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = "Please enter a valid email address";
        }

        // Password validation
        if (!formData.password) {
            newErrors.password = "Password is required";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        // Clear error when user starts typing
        if (errors[name]) {
            setErrors((prev) => ({ ...prev, [name]: "" }));
        }
        if (apiError) {
            setApiError("");
        }
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setApiError("");

        if (!validateForm()) {
            return;
        }

        setIsLoading(true);

        try {
            const result = await signIn("credentials", {
                email: formData.email,
                password: formData.password,
                redirect: false,
            });

            if (result?.error) {
                setApiError(result.error || "Invalid credentials. Please try again.");
                return;
            }

            if (result?.ok) {
                router.push("/");
                router.refresh();
            }
        } catch {
            setApiError("Network error. Please check your connection and try again.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex">
            {/* Left Side - Decorative */}
            <div className="hidden lg:flex lg:w-1/2 bg-white items-center justify-center">
                {/* Decorative gradient circles */}
                <div className="relative">
                    <div className="absolute -top-40 -left-40 w-80 h-80 bg-gradient-to-br from-[#4640DE]/10 to-transparent rounded-full blur-3xl"></div>
                    <div className="absolute -bottom-40 -right-40 w-80 h-80 bg-gradient-to-br from-[#4640DE]/5 to-transparent rounded-full blur-3xl"></div>
                </div>
            </div>

            {/* Right Side - Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center px-4 py-8 bg-white">
                <div className="w-full max-w-md">
                    {/* Header */}
                    <h1 className="text-3xl md:text-4xl font-black text-[#25324B] text-center mb-8 font-['Epilogue',sans-serif] italic">
                        Welcome Back,
                    </h1>

                    {/* Decorative lines */}
                    <div className="flex items-center justify-center gap-4 mb-8">
                        <div className="w-16 h-0.5 bg-[#4640DE]"></div>
                        <div className="w-16 h-0.5 bg-[#D6DDEB]"></div>
                    </div>

                    {/* API Error */}
                    {apiError && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-600 text-sm">
                            {apiError}
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Email */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-semibold text-[#25324B] mb-2">
                                Email Address
                            </label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="Enter email address"
                                className={`w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#4640DE] focus:border-transparent transition-all ${errors.email ? "border-red-400" : "border-gray-300"
                                    }`}
                            />
                            {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
                        </div>

                        {/* Password */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-semibold text-[#25324B] mb-2">
                                Password
                            </label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="Enter password"
                                className={`w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#4640DE] focus:border-transparent transition-all ${errors.password ? "border-red-400" : "border-gray-300"
                                    }`}
                            />
                            {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password}</p>}
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3 bg-[#4640DE] text-white font-semibold rounded-full hover:bg-[#3530c9] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? "Logging in..." : "Login"}
                        </button>
                    </form>

                    {/* Signup Link */}
                    <p className="text-center text-gray-600 mt-6">
                        Don't have an account?{" "}
                        <Link href="/signup" className="text-[#4640DE] font-semibold hover:underline">
                            Sign Up
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
