import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { StarRating } from '@/components/ui/StarRating';
import type { Freelancer } from '@/types';
import { addProjectReview, freelancerReviews, reviewError, REVIEW_LIMIT } from '@/utils/projectReviews';
import type { PanelProps as Props } from './ProjectPanel';

import type { Project, Side } from '@/utils/projects';

type Review = NonNullable<NonNullable<Project['reviews']>[Side]>;

function ReviewRow({ title, review }: { title: string; review: Review }) {
  return (
    <View className="gap-1.5">
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Text className="font-bold text-slate-900 dark:text-white">{title}</Text>
        <Text className="text-xs text-slate-600 dark:text-slate-400">
          {new Date(review.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
        </Text>
      </View>
      <StarRating value={review.stars} showValue />
      {!!review.comment && <Text className="leading-5 text-slate-700 dark:text-slate-200">{review.comment}</Text>}
    </View>
  );
}

function ReviewForm({ project, side, onChange }: Props) {
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');
  const error = reviewError(stars, comment);
  return (
    <View className="gap-2">
      <Text className="text-base font-bold text-slate-900 dark:text-white">
        {side === 'employer' ? 'Nilai freelancer' : 'Nilai pemberi kerja'}
      </Text>
      <Text className="text-sm text-slate-600 dark:text-slate-300">
        {side === 'employer' && project.freelancerId ? 'Ulasan tampil di profil freelancer pada perangkat ini.' : 'Ulasan terlihat oleh kedua pihak di proyek ini.'}
        {' '}Hanya bisa dikirim sekali. Hindari data pribadi.
      </Text>
      <View className="flex-row flex-wrap justify-center">
        {[1, 2, 3, 4, 5].map(value => (
          <Pressable key={value} accessibilityRole="radio" accessibilityState={{ checked: stars === value }}
            accessibilityLabel={`${value} bintang`} onPress={() => setStars(value)}
            className="h-12 w-12 items-center justify-center">
            <Ionicons name={value <= stars ? 'star' : 'star-outline'} size={32} color="#F59E0B" />
          </Pressable>
        ))}
      </View>
      <Input label="Ulasan (opsional)" value={comment} onChangeText={setComment} multiline numberOfLines={3}
        placeholder="Bagaimana pengalaman kerja sama Anda?" />
      <View className="flex-row gap-2">
        <Text accessibilityLiveRegion="polite" className="flex-1 text-sm text-slate-600 dark:text-slate-300">
          {error || `${stars} dari 5 bintang`}
        </Text>
        <Text className="text-xs text-slate-600 dark:text-slate-400">{comment.length}/{REVIEW_LIMIT}</Text>
      </View>
      <Button title="Kirim ulasan" disabled={!!error}
        onPress={() => onChange(addProjectReview(project, side, stars, comment, Date.now()))} />
    </View>
  );
}

export function ProjectReviews({ project, side, onChange }: Props) {
  if (project.status !== 'completed') return null;
  const mine = project.reviews?.[side];
  const theirs = project.reviews?.[side === 'employer' ? 'worker' : 'employer'];
  return (
    <Card className="gap-4">
      {mine ? <ReviewRow title="Ulasan Anda" review={mine} /> : (
        <ReviewForm key={project.id + side} project={project} side={side} onChange={onChange} />
      )}
      {theirs && <ReviewRow title={side === 'employer' ? 'Ulasan freelancer' : 'Ulasan pemberi kerja'} review={theirs} />}
    </Card>
  );
}

export function PublicReviews({ person, projects }: { person: Freelancer; projects: Project[] }) {
  const reviews = freelancerReviews(person.id, projects);
  if (!reviews.length) return null;
  return (
    <View className="gap-3">
      <Text className="mt-2 text-lg font-black text-slate-900 dark:text-white">Ulasan proyek di perangkat ini</Text>
      {reviews.map(review => (
        <Card key={review.id}>
          <ReviewRow title="Pemberi kerja" review={review} />
        </Card>
      ))}
    </View>
  );
}
