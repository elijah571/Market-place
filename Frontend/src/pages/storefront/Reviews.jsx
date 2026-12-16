import { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import StarRounded from '@mui/icons-material/StarRounded';
import Rating from '../../components/product/Rating';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Spinner from '../../components/ui/Spinner';
import { HttpState } from '../../components/ui/states';
import { useProduct } from '../../api/products';
import { useReviews, useUpsertReview, useDeleteReview } from '../../api/reviews';
import { selectUser, selectIsAuthenticated } from '../../features/auth/authSlice';

function StarPicker({ value, onChange }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" onClick={() => onChange(n)} aria-label={`${n} stars`}>
          <StarRounded
            style={{ fontSize: 28 }}
            className={n <= value ? 'text-marigold' : 'text-ink/20'}
          />
        </button>
      ))}
    </div>
  );
}

export default function Reviews() {
  const { id } = useParams();
  const navigate = useNavigate();
  const product = useProduct(id);
  const reviews = useReviews(id);
  const upsert = useUpsertReview();
  const remove = useDeleteReview();
  const user = useSelector(selectUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const list = useMemo(() => reviews.data || [], [reviews.data]);
  const myReview = useMemo(
    () => list.find((r) => String(r.user) === String(user?._id)),
    [list, user]
  );

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Seed the editor from the user's existing review by adjusting state during
  // render (React-recommended over an effect) — keyed on the review id.
  const [seededId, setSeededId] = useState(null);
  if (myReview && myReview._id !== seededId) {
    setSeededId(myReview._id);
    setRating(myReview.rating);
    setComment(myReview.comment);
  }

  const distribution = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    list.forEach((r) => {
      counts[r.rating] = (counts[r.rating] || 0) + 1;
    });
    return counts;
  }, [list]);

  if (product.isLoading)
    return (
      <div className="grid min-h-[40vh] place-items-center text-brand">
        <Spinner className="h-8 w-8" />
      </div>
    );
  if (product.isError)
    return <HttpState status={product.error?.response?.status} onRetry={product.refetch} />;

  const total = list.length || product.data?.numOfReviews || 0;
  const avg = product.data?.rating || 0;

  const save = (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.info('Log in to leave a review.');
      navigate('/login');
      return;
    }
    if (comment.trim().length < 3) {
      toast.error('Please write a little more.');
      return;
    }
    upsert.mutate(
      { productId: id, rating, comment },
      {
        onSuccess: () => toast.success(myReview ? 'Review updated' : 'Review added'),
        onError: (err) => toast.error(err.response?.data?.message || 'Could not save review.'),
      }
    );
  };

  const doDelete = () => {
    remove.mutate(
      { productId: id, reviewId: myReview._id },
      {
        onSuccess: () => {
          toast.success('Review deleted');
          setComment('');
          setRating(5);
          setConfirmOpen(false);
        },
      }
    );
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl">Reviews for {product.data?.name}</h1>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr_320px]">
        {/* Summary */}
        <div>
          <p className="font-display text-5xl font-extrabold text-brand">{avg.toFixed(1)}</p>
          <Rating value={avg} showValue={false} size={20} />
          <p className="mt-1 text-[12.5px] text-ink/55">{total} reviews</p>
          <div className="mt-4 space-y-1.5">
            {[5, 4, 3, 2, 1].map((star) => {
              const pct = total ? Math.round((distribution[star] / total) * 100) : 0;
              return (
                <div key={star} className="flex items-center gap-2 text-[12.5px]">
                  <span className="w-8">{star} ★</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-mist">
                    <div className="h-full bg-marigold" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-8 text-right text-ink/50">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* List */}
        <div className="space-y-3">
          {reviews.isLoading ? (
            <Spinner className="h-6 w-6 text-brand" />
          ) : list.length === 0 ? (
            <p className="text-ink/50">No reviews yet. Be the first to review.</p>
          ) : (
            list.map((r) => {
              const mine = String(r.user) === String(user?._id);
              return (
                <div key={r._id} className="card p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-ink">
                        {r.name} {mine ? <span className="text-ink/40">(you)</span> : null}
                      </span>
                      <Rating value={r.rating} showValue={false} size={15} />
                    </div>
                    {mine ? (
                      <button
                        type="button"
                        className="text-[12.5px] font-semibold text-alert"
                        onClick={() => setConfirmOpen(true)}
                      >
                        Delete
                      </button>
                    ) : null}
                  </div>
                  <p className="mt-2 text-ink/70">{r.comment}</p>
                </div>
              );
            })
          )}
        </div>

        {/* Editor */}
        <div className="card h-fit p-5">
          <h3 className="text-[15px]">{myReview ? 'Edit your review' : 'Write a review'}</h3>
          <form onSubmit={save} className="mt-3 space-y-3">
            <div>
              <p className="field-label">Your rating</p>
              <StarPicker value={rating} onChange={setRating} />
            </div>
            <div>
              <label className="field-label">Comment</label>
              <textarea
                className="field min-h-24"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share how it fits, feels or performs."
              />
            </div>
            <button type="submit" className="btn-primary w-full" disabled={upsert.isPending}>
              {myReview ? 'Save review' : 'Submit review'}
            </button>
          </form>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete your review?"
        description="This cannot be undone."
        confirmLabel="Delete"
        busy={remove.isPending}
        onConfirm={doDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
