import { useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import AddRounded from '@mui/icons-material/AddRounded';
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded';
import {
  useProduct,
  useCreateProduct,
  useUpdateProduct,
} from '../../api/products';
import { HttpState } from '../../components/ui/states';

const MAX_IMAGES = 6;
const MAX_VARIANT_IMAGES = 10;

const emptyVariant = () => ({ color: '', size: '', sku: '', stock: '' });

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const productQuery = useProduct(isEdit ? id : undefined);
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const busy = createProduct.isPending || updateProduct.isPending;

  const imageRef = useRef(null);
  const variantImageRef = useRef(null);

  const [form, setForm] = useState({
    name: '',
    description: '',
    category: '',
    brand: '',
    subcategory: '',
    price: '',
    compareAtPrice: '',
    stock: '',
    tags: '',
  });
  const [variants, setVariants] = useState([]);
  const [images, setImages] = useState([]);
  const [variantImages, setVariantImages] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const [seededId, setSeededId] = useState(null);
  const [errors, setErrors] = useState({});

  // Prefill once the product arrives in edit mode (adjust-state-during-render pattern).
  const prefill = productQuery.data;
  if (isEdit && prefill && prefill._id !== seededId) {
    setSeededId(prefill._id);
    setForm({
      name: prefill.name || '',
      description: prefill.description || '',
      category: prefill.category || '',
      brand: prefill.brand || '',
      subcategory: prefill.subcategory || '',
      price: prefill.price ?? '',
      compareAtPrice: prefill.compareAtPrice ?? '',
      stock: prefill.stock ?? '',
      tags: Array.isArray(prefill.tags) ? prefill.tags.join(', ') : '',
    });
    setVariants(
      (prefill.variants || []).map((v) => ({
        color: v.color || '',
        size: v.size || '',
        sku: v.sku || '',
        stock: v.stock ?? '',
      })),
    );
    setExistingImages(Array.isArray(prefill.image) ? prefill.image : []);
  }

  const setField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const setVariant = (idx, key, value) =>
    setVariants((rows) => rows.map((r, i) => (i === idx ? { ...r, [key]: value } : r)));

  const addVariant = () => setVariants((rows) => [...rows, emptyVariant()]);
  const removeVariant = (idx) => setVariants((rows) => rows.filter((_, i) => i !== idx));

  const onPickImages = (e) => {
    const files = Array.from(e.target.files || []).slice(0, MAX_IMAGES);
    setImages(files);
  };
  const onPickVariantImages = (e) => {
    const files = Array.from(e.target.files || []).slice(0, MAX_VARIANT_IMAGES);
    setVariantImages(files);
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Name is required.';
    if (!form.description.trim()) next.description = 'Description is required.';
    if (!form.category.trim()) next.category = 'Category is required.';
    if (form.price === '' || Number(form.price) < 0) next.price = 'A valid price is required.';
    if (form.stock === '' || Number(form.stock) < 0) next.stock = 'A valid stock count is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please fix the highlighted fields.');
      return;
    }

    const fd = new FormData();
    fd.append('name', form.name.trim());
    fd.append('description', form.description.trim());
    fd.append('price', String(form.price));
    fd.append('category', form.category.trim());
    if (form.brand.trim()) fd.append('brand', form.brand.trim());
    if (form.subcategory.trim()) fd.append('subcategory', form.subcategory.trim());
    fd.append('stock', String(form.stock));
    if (form.compareAtPrice !== '') fd.append('compareAtPrice', String(form.compareAtPrice));

    const tags = form.tags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    if (tags.length) fd.append('tags', tags.join(','));

    if (variants.length) {
      fd.append(
        'variants',
        JSON.stringify(
          variants.map((v) => ({
            color: v.color,
            size: v.size,
            sku: v.sku,
            stock: v.stock === '' ? 0 : Number(v.stock),
          })),
        ),
      );
    }

    images.forEach((file) => fd.append('images', file));
    variantImages.forEach((file) => fd.append('variantImages', file));

    try {
      if (isEdit) {
        await updateProduct.mutateAsync({ id, formData: fd });
        toast.success('Product updated');
      } else {
        await createProduct.mutateAsync(fd);
        toast.success('Product created');
      }
      navigate('/admin/products');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not save product.');
    }
  };

  if (isEdit && productQuery.isLoading) {
    return (
      <div>
        <h1 className="font-display text-2xl font-extrabold text-brand">Edit product</h1>
        <div className="card mt-6 h-96 animate-pulse" />
      </div>
    );
  }

  if (isEdit && productQuery.isError) {
    return (
      <div>
        <h1 className="font-display text-2xl font-extrabold text-brand">Edit product</h1>
        <div className="mt-6">
          <HttpState status={productQuery.error?.response?.status} onRetry={productQuery.refetch} />
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-extrabold text-brand">
          {isEdit ? 'Edit product' : 'Add product'}
        </h1>
        <div className="flex gap-3">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => navigate(-1)}
            disabled={busy}
          >
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? 'Saving…' : 'Save product'}
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="card p-6">
            <h2 className="font-display text-lg text-ink">Details</h2>
            <div className="mt-4 grid gap-4">
              <div>
                <label className="field-label" htmlFor="name">
                  Name
                </label>
                <input id="name" className="field" value={form.name} onChange={setField('name')} />
                {errors.name ? <p className="field-error-text">{errors.name}</p> : null}
              </div>
              <div>
                <label className="field-label" htmlFor="description">
                  Description
                </label>
                <textarea
                  id="description"
                  className="field min-h-28"
                  value={form.description}
                  onChange={setField('description')}
                />
                {errors.description ? (
                  <p className="field-error-text">{errors.description}</p>
                ) : null}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="field-label" htmlFor="category">
                    Category
                  </label>
                  <input
                    id="category"
                    className="field"
                    value={form.category}
                    onChange={setField('category')}
                  />
                  {errors.category ? <p className="field-error-text">{errors.category}</p> : null}
                </div>
                <div>
                  <label className="field-label" htmlFor="brand">
                    Brand
                  </label>
                  <input
                    id="brand"
                    className="field"
                    value={form.brand}
                    onChange={setField('brand')}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="price">
                    Price
                  </label>
                  <input
                    id="price"
                    type="number"
                    min="0"
                    step="0.01"
                    className="field"
                    value={form.price}
                    onChange={setField('price')}
                  />
                  {errors.price ? <p className="field-error-text">{errors.price}</p> : null}
                </div>
                <div>
                  <label className="field-label" htmlFor="compareAtPrice">
                    Compare-at price
                  </label>
                  <input
                    id="compareAtPrice"
                    type="number"
                    min="0"
                    step="0.01"
                    className="field"
                    value={form.compareAtPrice}
                    onChange={setField('compareAtPrice')}
                  />
                  <p className="field-hint">Optional. Shown struck through.</p>
                </div>
                <div>
                  <label className="field-label" htmlFor="stock">
                    Stock
                  </label>
                  <input
                    id="stock"
                    type="number"
                    min="0"
                    className="field"
                    value={form.stock}
                    onChange={setField('stock')}
                  />
                  {errors.stock ? <p className="field-error-text">{errors.stock}</p> : null}
                </div>
                <div>
                  <label className="field-label" htmlFor="tags">
                    Tags
                  </label>
                  <input
                    id="tags"
                    className="field"
                    value={form.tags}
                    onChange={setField('tags')}
                    placeholder="comma, separated"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg text-ink">Variants</h2>
              <button type="button" className="btn-secondary btn-sm" onClick={addVariant}>
                <AddRounded style={{ fontSize: 16 }} />
                Add variant
              </button>
            </div>
            {variants.length === 0 ? (
              <p className="mt-4 text-[12.5px] text-ink/50">No variants. Add one if needed.</p>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[520px] text-left">
                  <thead>
                    <tr className="text-[12.5px] font-semibold text-ink/50">
                      <th className="pb-2 pr-3 font-semibold">Colour</th>
                      <th className="pb-2 pr-3 font-semibold">Size</th>
                      <th className="pb-2 pr-3 font-semibold">SKU</th>
                      <th className="pb-2 pr-3 font-semibold">Stock</th>
                      <th className="pb-2" />
                    </tr>
                  </thead>
                  <tbody>
                    {variants.map((v, i) => (
                      <tr key={i} className="border-b border-line last:border-0">
                        <td className="py-2 pr-3">
                          <input
                            className="field"
                            value={v.color}
                            onChange={(e) => setVariant(i, 'color', e.target.value)}
                          />
                        </td>
                        <td className="py-2 pr-3">
                          <input
                            className="field"
                            value={v.size}
                            onChange={(e) => setVariant(i, 'size', e.target.value)}
                          />
                        </td>
                        <td className="py-2 pr-3">
                          <input
                            className="field"
                            value={v.sku}
                            onChange={(e) => setVariant(i, 'sku', e.target.value)}
                          />
                        </td>
                        <td className="py-2 pr-3">
                          <input
                            type="number"
                            min="0"
                            className="field"
                            value={v.stock}
                            onChange={(e) => setVariant(i, 'stock', e.target.value)}
                          />
                        </td>
                        <td className="py-2">
                          <button
                            type="button"
                            className="btn-ghost btn-sm"
                            onClick={() => removeVariant(i)}
                            aria-label="Remove variant"
                          >
                            <DeleteOutlineRounded style={{ fontSize: 18 }} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="card p-6">
            <h2 className="font-display text-lg text-ink">Product images</h2>
            <p className="field-hint mt-1">{images.length} of {MAX_IMAGES} used</p>
            {existingImages.length > 0 ? (
              <div className="mt-3">
                <p className="text-[12.5px] text-ink/50">Current</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {existingImages.map((img) => (
                    <img
                      key={img.public_id || img.url}
                      src={img.url}
                      alt=""
                      className="h-16 w-16 rounded-[8px] bg-mist object-cover"
                    />
                  ))}
                </div>
              </div>
            ) : null}
            <button
              type="button"
              className="btn-secondary btn-sm mt-3"
              onClick={() => imageRef.current?.click()}
            >
              Choose images
            </button>
            <input
              ref={imageRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={onPickImages}
            />
            {images.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {images.map((file, i) => (
                  <img
                    key={i}
                    src={URL.createObjectURL(file)}
                    alt=""
                    className="h-16 w-16 rounded-[8px] bg-mist object-cover"
                  />
                ))}
              </div>
            ) : null}
          </div>

          <div className="card p-6">
            <h2 className="font-display text-lg text-ink">Variant images</h2>
            <p className="field-hint mt-1">
              {variantImages.length} of {MAX_VARIANT_IMAGES} used
            </p>
            <button
              type="button"
              className="btn-secondary btn-sm mt-3"
              onClick={() => variantImageRef.current?.click()}
            >
              Choose images
            </button>
            <input
              ref={variantImageRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={onPickVariantImages}
            />
            {variantImages.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {variantImages.map((file, i) => (
                  <img
                    key={i}
                    src={URL.createObjectURL(file)}
                    alt=""
                    className="h-16 w-16 rounded-[8px] bg-mist object-cover"
                  />
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </form>
  );
}
