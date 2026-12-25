import { createLimiter } from '@/lib/limiter';

export const allowQuestion = createLimiter({ perMinute: 6, perDay: 60 });
