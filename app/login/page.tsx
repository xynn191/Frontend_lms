import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col justify-center bg-[#F8FAFC] py-12 sm:px-6 lg:px-8">
      <div className="absolute top-4 left-4 sm:top-8 sm:left-8">
        <Link
          href="/"
          className="inline-flex items-center text-sm font-medium text-[#475569] hover:text-[#006ADB]"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Kembali ke Beranda
        </Link>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex justify-center">
          <Image src="/logo.png" alt="Veyora Logo" width={64} height={64} className="h-16 w-16 rounded-2xl object-contain" priority />
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold tracking-tight text-[#00264F]">
          Veyora
        </h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-xl sm:rounded-2xl sm:px-10 border border-[#E2E8F0]">
          <LoginForm />
        </div>

        <p className="mt-8 text-center text-sm text-[#475569]">
          Bukan bagian dari sekolah ini?{" "}
          <Link href="/#kontak" className="font-medium text-[#006ADB] hover:text-[#0058B6]">
            Hubungi Administrator
          </Link>
        </p>
      </div>
    </div>
  );
}
