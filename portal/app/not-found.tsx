import Link from 'next/link';
import { Word } from '@/components/word';
export default function NotFound() { return <main className="shell py-16"><Word text="LOST" share={0.5} className="h-[clamp(110px,20vw,240px)]" /><h1 className="mt-8">There is nothing here</h1><p className="mt-3 mb-6 max-w-[50ch]">The page may have moved, or it belongs to another account.</p><Link href="/" className="btn">Go to my dashboard</Link></main>; }
