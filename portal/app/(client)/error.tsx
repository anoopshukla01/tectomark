'use client';
import { Trouble } from '@/components/trouble';
export default function Error({ reset }: { error: Error; reset: () => void }) { return <Trouble reset={reset} />; }
