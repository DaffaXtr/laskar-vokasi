export default function FullWidthLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className="min-h-screen bg-white dark:bg-gray-900">
            {children}
        </div>
    );
}
