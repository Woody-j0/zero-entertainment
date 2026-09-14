import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function AdminSidebar() {
  const router = useRouter();
  const links = [
    { name: 'Dashboard', href: '/admin' },
    { name: 'Artists', href: '/admin/artists' },
    { name: 'Songs', href: '/admin/songs' },
    { name: 'Rankings', href: '/admin/rankings' },
    { name: 'Commercial', href: '/admin/commercial' },
    { name: 'Posts', href: '/admin/posts' },
  ];

  return (
    <nav className="flex flex-col w-64 h-full bg-gray-900 text-white p-4">
      <h2 className="text-2xl font-bold mb-6">Zero Admin</h2>
      <ul className="space-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="block px-3 py-2 rounded hover:bg-gray-700 transition">
              {link.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
