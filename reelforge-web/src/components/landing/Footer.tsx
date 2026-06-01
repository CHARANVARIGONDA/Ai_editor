import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-white border-t border-gray-100 py-12">
      <div className="container mx-auto px-4 max-w-7xl flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <Link href="/" className="text-2xl font-bold text-purple-600">ReelForge</Link>
          <p className="text-gray-500 mt-2">© {new Date().getFullYear()} ReelForge. All rights reserved.</p>
        </div>
        <nav className="flex gap-6">
          <Link href="#" className="text-gray-500 hover:text-gray-900 transition-colors">Terms</Link>
          <Link href="#" className="text-gray-500 hover:text-gray-900 transition-colors">Privacy</Link>
          <Link href="#" className="text-gray-500 hover:text-gray-900 transition-colors">Contact</Link>
        </nav>
      </div>
    </footer>
  );
}
