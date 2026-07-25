import SignInForm from "@/components/auth/SignInForm";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Masuk Akun | SIMO Laskar Vokasi UGM",
    description: "Masuk ke platform SIMO Laskar Vokasi UGM menggunakan NIM Anda.",
};

export default function SignInPage() {
    return (
        <div className="flex min-h-screen bg-white dark:bg-gray-dark text-gray-800 dark:text-white font-outfit overflow-hidden w-full">
            <div className="flex flex-col flex-1 lg:w-[42%] w-full p-8 sm:p-12 justify-between bg-white dark:bg-gray-dark">
                <SignInForm />
                <div className="w-full max-w-md mx-auto text-center text-theme-xs text-gray-300 dark:text-gray-600 mt-8">
                    © {new Date().getFullYear()} Laskar Vokasi UGM. Hak Cipta Dilindungi.
                </div>
            </div>

            {/* Right side: Branding block (wider width to occupy more screen space) */}
            <div className="hidden lg:flex lg:w-[58%] bg-white dark:bg-gray-dark items-center justify-center p-12 relative overflow-hidden select-none">
                {/* Background Image with a smooth mask gradient blend on its left edge */}
                <img
                    src="/images/signin-bg.webp"
                    alt="Branding Background"
                    className="absolute inset-0 w-full h-full object-cover opacity-90 z-0"
                    style={{
                        WebkitMaskImage: 'linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 45%)',
                        maskImage: 'linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 45%)'
                    }}
                />

                {/* Dark overlay for text readability, masked to match the image fade on the left */}
                <div
                    className="absolute inset-0 bg-black/45 z-0"
                    style={{
                        WebkitMaskImage: 'linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 45%)',
                        maskImage: 'linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 45%)'
                    }}
                />

                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none z-10" />
                <div className="absolute -top-40 -right-40 w-96 h-96 bg-white/5 rounded-full filter blur-3xl z-10" />
            </div>
        </div>
    );
}
