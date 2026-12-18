import Button from '@/components/ui/Button';

/** "Load more" under the results. Visual only until the backend paginates campaigns. */
export default function LoadMoreButton() {
  return (
    <div className="flex justify-center pt-3">
      <Button variant="secondary" size="lg" className="px-6">
        Load more campaigns
      </Button>
    </div>
  );
}
