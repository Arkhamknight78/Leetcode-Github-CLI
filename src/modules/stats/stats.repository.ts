import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { LeetCodeStats } from './schemas/leetcode-stats.schema';
import { StatsDto } from './dto/stats.dto';

@Injectable()
export class StatsRepository {
  constructor(
    @InjectModel(LeetCodeStats.name)
    private readonly model: Model<LeetCodeStats>,
  ) {}

  async findByUsername(username: string): Promise<StatsDto | null> {
    const doc = await this.model.findById(username).lean().exec();
    return doc ? StatsRepository.toDto(doc) : null;
  }

  /**
   * Overwrite the stored stats so the collection only ever holds the latest
   * sync: replace this profile's document (insert it on first sync) and remove
   * documents for any other username. Both run in one ordered bulk write, and
   * the delete is skipped if the replace fails.
   */
  async replaceLatest(stats: StatsDto): Promise<void> {
    const { username, fetchedAt, ...rest } = stats;
    const replacement: LeetCodeStats = {
      _id: username,
      ...rest,
      fetchedAt: new Date(fetchedAt),
    };

    await this.model.bulkWrite(
      [
        {
          replaceOne: { filter: { _id: username }, replacement, upsert: true },
        },
        { deleteMany: { filter: { _id: { $ne: username } } } },
      ],
      { ordered: true },
    );
  }

  async count(): Promise<number> {
    return this.model.countDocuments().exec();
  }

  private static toDto(doc: LeetCodeStats): StatsDto {
    const { _id, fetchedAt, ...rest } = doc;
    return { username: _id, ...rest, fetchedAt: fetchedAt.toISOString() };
  }
}
