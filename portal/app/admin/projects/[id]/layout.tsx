import type { Metadata } from 'next';
import { ProjectFrame } from '@/components/workspace';
import { requireAdmin } from '@/lib/auth';
import { getProject } from '@/lib/data';
type P = { params: Promise<{ id: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: (await getProject((await params).id)).name }; }
export default async function Layout({ params, children }: P & { children: React.ReactNode }) { await requireAdmin(); return <ProjectFrame id={(await params).id} admin>{children}</ProjectFrame>; }
