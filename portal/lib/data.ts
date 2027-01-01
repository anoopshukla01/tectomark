import 'server-only';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import { db, rows } from './supabase';
import type { Activity, Deliverable, Feedback, FileRef, Milestone, NextUpdate, Notice, Project, Update } from './types';

export const isId = (v: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(v);

export const getProject = cache(async (id: string) => {
  if (!isId(id)) notFound();
  return (await rows<Project | null>((await db()).from('projects').select('*, clients(name)').eq('id', id).maybeSingle())) ?? notFound();
});
export const listProjects = async (archived = false) => {
  const q = (await db()).from('projects').select('*, clients(name)').order('created_at', { ascending: false });
  return rows<Project[]>(archived ? q.not('archived_at', 'is', null) : q.is('archived_at', null));
};
export const nextUpdates = cache(async () => new Map((await rows<NextUpdate[]>((await db()).from('project_next_update').select('*'))).map((u) => [u.project_id, u])));
export const getMilestones = cache(async (id: string) => {
  const list = await rows<Milestone[]>((await db()).from('milestones').select('*, tasks(*)').eq('project_id', id).order('position').order('created_at'));
  list.forEach((m) => m.tasks.sort((a, b) => a.position - b.position));
  return list;
});
export const openMilestones = async () => rows<Milestone[]>((await db()).from('milestones').select('*, tasks(*)').neq('status', 'completed').order('position'));
export const getDeliverables = cache(async (id: string) => {
  const list = await rows<Deliverable[]>((await db()).from('deliverables').select('*, deliverable_versions(*)').eq('project_id', id).order('created_at', { ascending: false }));
  list.forEach((d) => d.deliverable_versions.sort((a, b) => b.version - a.version));
  return list;
});
const FEEDBACK = '*, feedback_comments(*), deliverable_versions(version, deliverable_id, deliverables(title)), projects(name)';
export async function listFeedback(f: { project?: string; version?: string; status?: string }) {
  let q = (await db()).from('feedback').select(FEEDBACK).order('created_at', { ascending: false }).limit(200);
  if (f.project) q = q.eq('project_id', f.project);
  if (f.version) q = q.eq('version_id', f.version);
  if (f.status) q = q.eq('status', f.status);
  const list = await rows<Feedback[]>(q);
  list.forEach((x) => x.feedback_comments.sort((a, b) => a.created_at.localeCompare(b.created_at)));
  await signFiles(list.flatMap((x) => [x.attachments, ...x.feedback_comments.map((c) => c.attachments)]).flat());
  return list;
}
export const getUpdates = cache(async (id: string) => rows<Update[]>((await db()).from('scheduled_updates').select('*, update_views(profile_id, seen_at)').eq('project_id', id).order('scheduled_for', { ascending: false }).order('created_at', { ascending: false })));
export const listActivity = async (project?: string, limit = 30) => {
  const q = (await db()).from('project_activities').select('*, projects(name)').order('created_at', { ascending: false }).limit(limit);
  return rows<Activity[]>(project ? q.eq('project_id', project) : q);
};
export const listNotices = async (limit = 60) => rows<Notice[]>((await db()).from('notifications').select('*').order('created_at', { ascending: false }).limit(limit));
export const people = cache(async () => new Map((await rows<{ id: string; full_name: string; role: string }[]>((await db()).rpc('people'))).map((p) => [p.id, p])));
export const unread = cache(async () => new Map((await rows<{ project_id: string; unread: number }[]>((await db()).rpc('unread_messages'))).map((r) => [r.project_id, r.unread])));
export const unreadNotices = cache(async () => (await (await db()).from('notifications').select('id', { count: 'exact', head: true }).is('read_at', null)).count ?? 0);

/** Adds a link that works for one hour to each file the signed-in person may open. */
export async function signFiles(files: (FileRef | null)[]) {
  const list = files.filter((f): f is FileRef => !!f);
  if (!list.length) return;
  const { data } = await (await db()).storage.from('project-files').createSignedUrls(list.map((f) => f.path), 3600);
  const urls = new Map(data?.map((d) => [d.path, d.signedUrl]));
  list.forEach((f) => { f.url = urls.get(f.path) ?? undefined; });
}
