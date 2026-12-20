import Button from '@/components/ui/Button';

interface LoadMoreButtonProps {
  loading?: boolean;
  onLoadMore: () => void;
}

/** "Load more" under the results; requests the next page from `GET /api/campaigns`. */
export default function LoadMoreButton({ loading, onLoadMore }: LoadMoreButtonProps) {
  return (
    <div className="flex justify-center pt-3">
      <Button variant="secondary" size="lg" className="px-6" disabled={loading} onClick={onLoadMore}>
        {loading ? 'Loading more…' : 'Load more campaigns'}
      </Button>
    </div>
  );
}
