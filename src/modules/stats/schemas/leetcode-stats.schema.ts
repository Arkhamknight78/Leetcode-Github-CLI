import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

const NamedCountSchema = new MongooseSchema(
  {
    name: { type: String, required: true },
    solved: { type: Number, required: true },
  },
  { _id: false },
);

const DifficultyCountsSchema = new MongooseSchema(
  {
    all: { type: Number, required: true },
    easy: { type: Number, required: true },
    medium: { type: Number, required: true },
    hard: { type: Number, required: true },
  },
  { _id: false },
);

/**
 * One document per LeetCode profile, keyed by username.
 * Using the username as `_id` lets MongoDB itself guarantee there is never
 * more than one stats document for a profile.
 */
@Schema({ collection: 'leetcode_stats', versionKey: false, minimize: false })
export class LeetCodeStats {
  @Prop({ type: String, required: true })
  _id: string;

  @Prop({ type: DifficultyCountsSchema, required: true })
  solved: { all: number; easy: number; medium: number; hard: number };

  @Prop({ type: DifficultyCountsSchema, required: true })
  total: { all: number; easy: number; medium: number; hard: number };

  @Prop({ required: true })
  ranking: number;

  @Prop({ required: true })
  streak: number;

  @Prop({ required: true })
  activeDays: number;

  /** unix-seconds (as string) -> submissions that day */
  @Prop({ type: MongooseSchema.Types.Mixed, required: true })
  calendar: Record<string, number>;

  @Prop({ type: [NamedCountSchema], required: true })
  languages: { name: string; solved: number }[];

  @Prop({ type: [NamedCountSchema], required: true })
  topTags: { name: string; solved: number }[];

  @Prop({ required: true })
  fetchedAt: Date;
}

export type LeetCodeStatsDocument = HydratedDocument<LeetCodeStats>;
export const LeetCodeStatsSchema = SchemaFactory.createForClass(LeetCodeStats);
