"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function VerifyPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get("email");
  const [code, setCode] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [resendDisabled, setResendDisabled] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);

  useEffect(() => {
    if (resendCountdown > 0) {
      const timer = setTimeout(() => {
        setResendCountdown(resendCountdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      setResendDisabled(false);
    }
  }, [resendCountdown]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !code) return;

    setIsVerifying(true);
    try {
      const response = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Email verified successfully!");
        router.push("/dashboard");
      } else {
        toast.error(data.message || "Verification failed. Please try again.");
      }
    } catch (error) {
      toast.error("An error occurred. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendCode = async () => {
    if (!email || resendDisabled) return;

    setResendDisabled(true);
    setResendCountdown(60); // 60 second cooldown

    try {
      const response = await fetch("/api/auth/resend-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (data.success) {
        toast.success("Verification code resent!");
      } else {
        toast.error(data.message || "Failed to resend code. Please try again.");
        setResendDisabled(false);
        setResendCountdown(0);
      }
    } catch (error) {
      toast.error("An error occurred. Please try again.");
      setResendDisabled(false);
      setResendCountdown(0);
    }
  };

  if (!email) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
          <h1 className="text-2xl font-bold text-center mb-6">Invalid Request</h1>
          <p className="text-gray-600 text-center mb-4">
            No email address provided for verification.
          </p>
          <Button
            className="w-full"
            onClick={() => router.push("/login")}
          >
            Return to Login
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h1 className="text-2xl font-bold text-center mb-6">Verify Your Email</h1>
        <p className="text-gray-600 text-center mb-6">
          We've sent a verification code to <strong>{email}</strong>. Please enter it below.
        </p>

        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <Input
              type="text"
              placeholder="Enter verification code"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="w-full text-center text-2xl tracking-[0.5em] font-mono"
              maxLength={6}
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={isVerifying || !code}
          >
            {isVerifying ? "Verifying..." : "Verify Email"}
          </Button>
        </form>

        <div className="mt-4 text-center">
          <button
            onClick={handleResendCode}
            disabled={resendDisabled}
            className={`text-blue-600 hover:text-blue-700 text-sm ${
              resendDisabled ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {resendDisabled
              ? `Resend code in ${resendCountdown}s`
              : "Didn't receive the code? Send again"}
          </button>
        </div>

        <div className="mt-6 text-center">
          <button
            onClick={() => router.push("/login")}
            className="text-gray-600 hover:text-gray-700 text-sm"
          >
            Return to Login
          </button>
        </div>
      </div>
    </div>
  );
} 