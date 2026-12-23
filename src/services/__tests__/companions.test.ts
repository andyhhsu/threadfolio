import { describe, expect, it } from 'vitest';
import { MemoryThreadRepository } from '@/src/db/memoryRepository';
import { parseBackupJson, serializeBackupJson } from '@/src/services/backupFormatter';
import {
  awardCompanionPoints,
  COMPANION_CATALOG,
  COMPANION_DRAW_COST,
  createDefaultCompanionState,
  DRAWABLE_COMPANION_CATALOG,
  getIntimacyInfo,
  getUnlockedQuotes,
  performCompanionDraw,
  REVISIT_MIN_AGE_MS,
  SECRET_EASTER_EGG_COMPANION_ID,
  unlockSecretCompanion,
} from '@/src/services/companions';
import type { CompanionState } from '@/src/types/models';

describe('Paper-Craft Reading Companions engine', () => {
  it('defines 15 drawable companions (7 common, 5 rare, 3 legendary) plus 1 secret easter egg companion excluded from normal draws', () => {
    expect(DRAWABLE_COMPANION_CATALOG).toHaveLength(15);
    expect(COMPANION_CATALOG).toHaveLength(16);
    const ids = new Set(COMPANION_CATALOG.map((c) => c.id));
    expect(ids.size).toBe(16);
    expect(DRAWABLE_COMPANION_CATALOG.filter((c) => c.rarity === 'common')).toHaveLength(7);
    expect(DRAWABLE_COMPANION_CATALOG.filter((c) => c.rarity === 'rare')).toHaveLength(5);
    expect(DRAWABLE_COMPANION_CATALOG.filter((c) => c.rarity === 'legendary')).toHaveLength(3);

    const limited = DRAWABLE_COMPANION_CATALOG.filter((c) => c.limitedTag === '🎄 聖誕限定');
    expect(limited).toHaveLength(3);
    expect(limited.filter((c) => c.rarity === 'common')).toHaveLength(1);
    expect(limited.filter((c) => c.rarity === 'rare')).toHaveLength(1);
    expect(limited.filter((c) => c.rarity === 'legendary')).toHaveLength(1);

    // Normal legendary draws must NEVER yield the secret easter egg companion
    const richState: CompanionState = {
      ...createDefaultCompanionState(),
      points: COMPANION_DRAW_COST * 50,
    };
    let cursor = richState;
    for (let i = 0; i < 30; i++) {
      const res = performCompanionDraw(cursor, { rng: () => 0.99, now: 1000 + i });
      expect(res).not.toBeNull();
      expect(res!.companion.id).not.toBe(SECRET_EASTER_EGG_COMPANION_ID);
      cursor = res!.nextState;
    }

    // Unlocking secret companion directly grants it once and is idempotent
    const firstUnlock = unlockSecretCompanion(richState, SECRET_EASTER_EGG_COMPANION_ID, 5000);
    expect(firstUnlock).not.toBeNull();
    expect(firstUnlock!.alreadyUnlocked).toBe(false);
    expect(firstUnlock!.nextState.owned[SECRET_EASTER_EGG_COMPANION_ID]?.count).toBe(1);

    const secondUnlock = unlockSecretCompanion(
      firstUnlock!.nextState,
      SECRET_EASTER_EGG_COMPANION_ID,
      6000
    );
    expect(secondUnlock!.alreadyUnlocked).toBe(true);
    expect(secondUnlock!.nextState.owned[SECRET_EASTER_EGG_COMPANION_ID]?.count).toBe(1);
  });

  it('awards +1 on save_post, deduplicates tag_archive and write_note rewards per post, and caps revisit_old at 3/day', () => {
    const now = new Date('2026-12-16T12:00:00Z').getTime();
    let state = { ...createDefaultCompanionState(), points: 0, totalEarnedPoints: 0 };

    // Save post (+1 once per post)
    const r0 = awardCompanionPoints(state, 'save_post', { postId: 'p1', now });
    expect(r0.pointsAwarded).toBe(1);
    state = r0.nextState;
    expect(awardCompanionPoints(state, 'save_post', { postId: 'p1', now }).pointsAwarded).toBe(0);

    // Tag archive (+2 once per post)
    const r1 = awardCompanionPoints(state, 'tag_archive', { postId: 'p1', now });
    expect(r1.pointsAwarded).toBe(2);
    state = r1.nextState;
    const r1Dup = awardCompanionPoints(state, 'tag_archive', { postId: 'p1', now });
    expect(r1Dup.pointsAwarded).toBe(0);

    // Write note (+3 once per post)
    const r2 = awardCompanionPoints(state, 'write_note', { postId: 'p1', now });
    expect(r2.pointsAwarded).toBe(3);
    state = r2.nextState;
    expect(awardCompanionPoints(state, 'write_note', { postId: 'p1', now }).pointsAwarded).toBe(0);

    // Revisit too-recent post -> 0 points
    const recent = awardCompanionPoints(state, 'revisit_old', {
      postId: 'p2',
      postCreatedAt: now - 1000,
      now,
    });
    expect(recent.pointsAwarded).toBe(0);

    // Revisit 3 old posts (+2 each), 4th capped
    const oldCreated = now - REVISIT_MIN_AGE_MS - 1000;
    for (const pid of ['old1', 'old2', 'old3']) {
      const res = awardCompanionPoints(state, 'revisit_old', {
        postId: pid,
        postCreatedAt: oldCreated,
        now,
      });
      expect(res.pointsAwarded).toBe(2);
      state = res.nextState;
    }
    const capped = awardCompanionPoints(state, 'revisit_old', {
      postId: 'old4',
      postCreatedAt: oldCreated,
      now,
    });
    expect(capped.pointsAwarded).toBe(0);

    // Clear inbox once per day (+3)
    const clear1 = awardCompanionPoints(state, 'clear_inbox', { now });
    expect(clear1.pointsAwarded).toBe(3);
    state = clear1.nextState;
    expect(awardCompanionPoints(state, 'clear_inbox', { now }).pointsAwarded).toBe(0);
    expect(state.points).toBe(1 + 2 + 3 + 6 + 3);
  });

  it('triggers 5th-pull pity guarantee (new companion or rare+) and upgrades intimacy on duplicates', () => {
    const commonIds = COMPANION_CATALOG.filter((c) => c.rarity === 'common').map((c) => c.id);
    const firstCommon = commonIds[0];

    // Seed state owning 1 common companion, with 50 points and 0 pity
    let state: CompanionState = {
      ...createDefaultCompanionState(),
      points: COMPANION_DRAW_COST * 5,
      owned: {
        [firstCommon]: {
          companionId: firstCommon,
          count: 1,
          firstObtainedAt: 1000,
          lastObtainedAt: 1000,
        },
      },
      activeCompanionId: firstCommon,
    };

    // Force 4 duplicate common pulls (rng = 0 always hits common + index 0)
    for (let i = 0; i < 4; i++) {
      const outcome = performCompanionDraw(state, { rng: () => 0.001, now: 2000 + i });
      expect(outcome).not.toBeNull();
      expect(outcome!.isNew).toBe(false);
      expect(outcome!.wasPityGuaranteed).toBe(false);
      state = outcome!.nextState;
      expect(state.pityCounter).toBe(i + 1);
    }

    // Check intimacy grew (count = 5 => level 3 '摯友', 3 quotes unlocked)
    expect(state.owned[firstCommon].count).toBe(5);
    expect(getIntimacyInfo(5).level).toBe(3);
    expect(getUnlockedQuotes(firstCommon, 5)).toHaveLength(3);

    // 5th pull MUST trigger pity guarantee -> guaranteed unowned companion!
    const pityOutcome = performCompanionDraw(state, { rng: () => 0.001, now: 5000 });
    expect(pityOutcome).not.toBeNull();
    expect(pityOutcome!.wasPityGuaranteed).toBe(true);
    expect(pityOutcome!.isNew).toBe(true);
    expect(pityOutcome!.companion.id).not.toBe(firstCommon);
    expect(pityOutcome!.nextState.pityCounter).toBe(0);
  });

  it('preserves companion collection across JSON backup export and restore merge', async () => {
    const sourceRepo = new MemoryThreadRepository({ persistToLocalStorage: false });
    await sourceRepo.init();

    const initial = await sourceRepo.getCompanionState();
    const drawn = performCompanionDraw(initial, { rng: () => 0.99, now: 123456 });
    expect(drawn).not.toBeNull();
    expect(drawn!.companion.rarity).toBe('legendary');
    await sourceRepo.saveCompanionState(drawn!.nextState);

    const payload = await sourceRepo.exportBackupPayload();
    const roundTripped = parseBackupJson(serializeBackupJson(payload));
    expect(roundTripped.companionState?.owned[drawn!.companion.id]?.count).toBe(1);

    const targetRepo = new MemoryThreadRepository({ persistToLocalStorage: false });
    await targetRepo.init();
    await targetRepo.importBackupPayload(roundTripped);

    const restored = await targetRepo.getCompanionState();
    expect(restored.owned[drawn!.companion.id]?.count).toBe(1);
    expect(restored.activeCompanionId).toBe(drawn!.companion.id);
  });
});
