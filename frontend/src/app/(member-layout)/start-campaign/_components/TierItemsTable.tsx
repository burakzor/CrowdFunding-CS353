import Badge from '@/components/ui/Badge';
import Table from '@/components/ui/Table';
import TableCell from '@/components/ui/TableCell';
import TableHeaderCell from '@/components/ui/TableHeaderCell';

import type { RewardItem } from '../_lib/types';
import { formatShipping } from '../_lib/utils';

interface TierItemsTableProps {
  items: RewardItem[];
}

/** Items in a reward tier with type, quantity, weight/link and per-region shipping. */
export default function TierItemsTable({ items }: TierItemsTableProps) {
  return (
    <div className="overflow-x-auto rounded-field border border-line">
      <Table className="min-w-160">
        <thead>
          <tr>
            <TableHeaderCell>Item</TableHeaderCell>
            <TableHeaderCell>Type</TableHeaderCell>
            <TableHeaderCell>Qty</TableHeaderCell>
            <TableHeaderCell>Weight / link</TableHeaderCell>
            <TableHeaderCell>Shipping (TR · EU · NA)</TableHeaderCell>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.name}>
              <TableCell className="font-semibold">{item.name}</TableCell>
              <TableCell>
                <Badge tone={item.type === 'Physical' ? 'info' : 'neutral-strong'} shape="tag">
                  {item.type}
                </Badge>
              </TableCell>
              <TableCell>{String(item.quantity)}</TableCell>
              <TableCell className="text-body">{item.spec}</TableCell>
              <TableCell className="text-body">{formatShipping(item.shipping)}</TableCell>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
