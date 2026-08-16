// SM-2 Spaced Repetition Algorithm
// quality: 0-5 (0-1 = again, 2 = hard, 3 = good, 4 = easy, 5 = perfect)

export interface SM2Card {
    ease: number;
    interval: number;
    repetitions: number;
}

export function sm2(card: SM2Card, quality: number): SM2Card {
    let { ease, interval, repetitions } = card;

    if (quality < 3) {
        // Failed — reset
        repetitions = 0;
        interval = 1;
    } else {
        if (repetitions === 0) {
            interval = 1;
        } else if (repetitions === 1) {
            interval = 6;
        } else {
            interval = Math.round(interval * ease);
        }
        repetitions += 1;
    }

    // Update ease factor (minimum 1.3)
    ease = Math.max(1.3, ease + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));

    const nextReview = new Date();
    nextReview.setDate(nextReview.getDate() + interval);

    return { ease, interval, repetitions };
}

export function getNextReviewDate(card: SM2Card, quality: number): Date {
    const updated = sm2(card, quality);
    const next = new Date();
    next.setDate(next.getDate() + updated.interval);
    return next;
}
