import { ProjectCard } from '@/components/project-card';
import { Empty, Title } from '@/components/ui';
import { requireClient } from '@/lib/auth';
import { listProjects, nextUpdates, openMilestones } from '@/lib/data';
import { first } from '@/lib/format';
export default async function Home() {
  const me = await requireClient(), [projects, next, ms] = await Promise.all([listProjects(), nextUpdates(), openMilestones()]);
  const live = projects.filter((p) => p.status !== 'completed'), show = live.length ? live : projects;
  return (<><Title>Welcome back, {first(me.full_name)}</Title>
    {show.length ? show.map((p) => <ProjectCard key={p.id} p={p} next={next.get(p.id)} ms={ms.filter((m) => m.project_id === p.id)} />) : <Empty title="Your project is being set up">It will show here as soon as the team adds it.</Empty>}</>);
}
