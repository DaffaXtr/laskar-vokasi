import SignInForm from "@/components/auth/SignInForm";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Masuk Akun | SIMO Laskar Vokasi UGM",
    description: "Masuk ke platform SIMO Laskar Vokasi UGM menggunakan NIM Anda.",
};

export default function SignInPage() {
    return (
        <div className="flex min-h-screen bg-white dark:bg-gray-dark text-gray-800 dark:text-white font-outfit overflow-hidden w-full">
            {/* Left side: Sign In Form */}
            <div className="flex flex-col flex-1 lg:w-1/2 w-full p-8 sm:p-12 justify-between bg-white dark:bg-gray-dark">
                <SignInForm />
                <div className="w-full max-w-md mx-auto text-center lg:text-left text-theme-xs text-gray-300 dark:text-gray-600 mt-8">
                    © {new Date().getFullYear()} Laskar Vokasi UGM. Hak Cipta Dilindungi.
                </div>
            </div>

            {/* Right side: Branding block */}
            <div className="hidden lg:flex lg:w-1/2 bg-brand-500 items-center justify-center p-12 relative overflow-hidden select-none">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
                <div className="absolute -top-40 -right-40 w-96 h-96 bg-white/5 rounded-full filter blur-3xl" />
                <div className="text-center max-w-xs space-y-4 relative z-10">
                    <div className="h-16 w-16 bg-white/10 rounded-2xl mx-auto flex items-center justify-center mb-6 border border-white/20">
                        <span className="text-2xl font-bold text-white font-mono">LV</span>
                    </div>
                    <div>
                        <h2 className="text-theme-xl font-semibold tracking-widest text-white uppercase">SIMO Laskar Vokasi</h2>
                        <p className="text-theme-xs uppercase tracking-widest text-brand-200 font-medium mt-1">KREATIF · UNGGUL · KOMPETEN</p>
                    </div>
                    <p className="text-theme-sm text-brand-100 leading-relaxed">
                        Platform Sistem Informasi Manajemen Ospek Fakultas Vokasi UGM.
                    </p>
                </div>
            </div>
        </div>
    );
}
