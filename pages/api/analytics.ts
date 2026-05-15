import type { NextApiRequest, NextApiResponse } from 'next';
import { getAnalyticsPayload } from '../../controllers/analytics-controller';

export default function handler(_req: NextApiRequest, res: NextApiResponse) {
  res.status(200).json(getAnalyticsPayload());
}
