import type { NextApiRequest, NextApiResponse } from 'next';
import { getInventoryPayload } from '../../controllers/inventory-controller';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  res.status(200).json(getInventoryPayload(req.query));
}
