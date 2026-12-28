import { clientFor, uploadImage } from './media';
import type { TaskData } from '@/utils/taskSync';

export async function fetchTasks(account: string): Promise<TaskData> {
  const client = await clientFor(account);
  const [tasks, claims] = await Promise.all([
    client.rpc('task_feed'),
    client.from('task_claims').select('*').order('started', { ascending: false }),
  ]);
  if (tasks.error || claims.error) throw Error('Task refresh failed');
  return { tasks: tasks.data, claims: claims.data, payments: [] };
}

export type TaskOperation = 'post_task' | 'toggle_task' | 'claim_task' | 'submit_proof' | 'review_proof';
export async function writeTask(account: string, operation: TaskOperation, params: Record<string, unknown>, uri?: string) {
  const image = uri ? await uploadImage(account, uri, 'proof') : undefined;
  const client = await clientFor(account);
  const { error } = await client.rpc(operation, image ? { ...params, image_id: image.id } : params);
  if (error) throw error;
}
