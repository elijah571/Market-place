import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import CheckoutSteps from '../../components/checkout/CheckoutSteps';
import Spinner from '../../components/ui/Spinner';
import { useAddresses, useAddAddress } from '../../api/account';
import { useCreateOrder } from '../../api/orders';
import { useValidatePromo } from '../../api/promotions';
import {
  selectCartItems,
  selectCartSubtotal,
  selectPromoCode,
} from '../../features/cart/cartSlice';
import { formatCurrency } from '../../utils/formatters';

const emptyAddress = {
  label: 'Home',
  address: '',
  city: '',
  state: '',
  country: 'Nigeria',
  pinCode: '',
  phoneNo: '',
};

export default function CheckoutDelivery() {
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartSubtotal);
  const promoCode = useSelector(selectPromoCode);
  const addresses = useAddresses();
  const addAddress = useAddAddress();
  const createOrder = useCreateOrder();
  const validatePromo = useValidatePromo();

  const [selectedId, setSelectedId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyAddress);
  const [discount, setDiscount] = useState(0);

  const shipping = 0;
  const total = Math.max(0, subtotal - discount) + shipping;

  useEffect(() => {
    if (!items.length) navigate('/cart', { replace: true });
  }, [items.length, navigate]);

  useEffect(() => {
    const list = addresses.data || [];
    if (list.length && !selectedId) setSelectedId(list[0]._id);
    if (!addresses.isLoading && list.length === 0) setShowForm(true);
  }, [addresses.data, addresses.isLoading, selectedId]);

  useEffect(() => {
    if (!promoCode || subtotal <= 0) return;
    validatePromo.mutate(
      { promoCode, subtotal, shippingPrice: shipping },
      { onSuccess: (d) => setDiscount(d?.discountAmount || 0), onError: () => setDiscount(0) }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [promoCode, subtotal]);

  const selectedAddress = useMemo(
    () => (addresses.data || []).find((a) => a._id === selectedId),
    [addresses.data, selectedId]
  );

  const saveAddress = (e) => {
    e.preventDefault();
    addAddress.mutate(
      {
        ...form,
        pinCode: Number(form.pinCode) || 0,
        phoneNo: Number(String(form.phoneNo).replace(/\D/g, '')) || 0,
      },
      {
        onSuccess: (list) => {
          const created = list[list.length - 1];
          setSelectedId(created?._id);
          setShowForm(false);
          setForm(emptyAddress);
          toast.success('Address saved');
        },
        onError: (err) => toast.error(err.response?.data?.message || 'Could not save address.'),
      }
    );
  };

  const placeOrder = () => {
    if (!selectedAddress) {
      toast.error('Add a delivery address first.');
      return;
    }
    const shippingInfo = {
      country: selectedAddress.country,
      state: selectedAddress.state,
      city: selectedAddress.city,
      address: selectedAddress.address,
      pinCode: selectedAddress.pinCode,
      phoneNo: selectedAddress.phoneNo,
    };
    const orderItems = items.map((item) => ({
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      image: item.image,
      product: item.product,
      selectedColor: item.selectedColor || undefined,
      selectedSize: item.selectedSize || undefined,
      variantId: item.variantId || undefined,
    }));

    createOrder.mutate(
      {
        shippingInfo,
        orderItems,
        itemPrice: subtotal,
        taxPrice: 0,
        shippingPrice: shipping,
        discountPrice: discount,
        promoCode: promoCode || undefined,
        totalPrice: total,
      },
      {
        onSuccess: (order) => navigate(`/checkout/payment?orderId=${order._id}`),
        onError: (err) => toast.error(err.response?.data?.message || 'Could not place order.'),
      }
    );
  };

  return (
    <div>
      <CheckoutSteps current={0} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div>
          <h1 className="mb-4 text-2xl">Where should we deliver?</h1>

          {addresses.isLoading ? (
            <Spinner className="h-6 w-6 text-brand" />
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {(addresses.data || []).map((a) => (
                <button
                  key={a._id}
                  type="button"
                  onClick={() => setSelectedId(a._id)}
                  className={`card p-4 text-left ${
                    selectedId === a._id ? 'border-brand ring-2 ring-brand/30' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-ink">{a.label || 'Address'}</span>
                    {selectedId === a._id ? (
                      <span className="text-[12.5px] font-semibold text-brand">Selected</span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-[12.5px] text-ink/60">
                    {a.address}, {a.city}, {a.state}. {a.phoneNo}
                  </p>
                </button>
              ))}
            </div>
          )}

          {showForm ? (
            <form onSubmit={saveAddress} className="card mt-4 space-y-3 p-5">
              <h3 className="text-[15px]">Add a new address</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="field-label">Label</label>
                  <input className="field" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} />
                </div>
                <div>
                  <label className="field-label">Phone</label>
                  <input className="field" value={form.phoneNo} onChange={(e) => setForm({ ...form, phoneNo: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="field-label">Street</label>
                <input className="field" placeholder="House number and street" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="field-label">City</label>
                  <input className="field" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
                </div>
                <div>
                  <label className="field-label">State</label>
                  <input className="field" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} required />
                </div>
                <div>
                  <label className="field-label">Postal code</label>
                  <input className="field" value={form.pinCode} onChange={(e) => setForm({ ...form, pinCode: e.target.value })} />
                </div>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn-primary" disabled={addAddress.isPending}>
                  Save address
                </button>
                {(addresses.data || []).length ? (
                  <button type="button" className="btn-secondary" onClick={() => setShowForm(false)}>
                    Cancel
                  </button>
                ) : null}
              </div>
            </form>
          ) : (
            <button type="button" className="btn-secondary mt-4" onClick={() => setShowForm(true)}>
              Add a new address
            </button>
          )}
        </div>

        {/* Summary */}
        <aside className="card h-fit p-5 lg:sticky lg:top-20">
          <h2 className="text-lg">Order summary</h2>
          <dl className="mt-4 space-y-2 text-[14px]">
            <div className="flex justify-between">
              <dt className="text-ink/60">Subtotal ({items.length} items)</dt>
              <dd className="font-semibold">{formatCurrency(subtotal)}</dd>
            </div>
            {discount > 0 ? (
              <div className="flex justify-between text-leaf">
                <dt>Discount</dt>
                <dd className="font-semibold">−{formatCurrency(discount)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between">
              <dt className="text-ink/60">Delivery</dt>
              <dd className="font-semibold">{shipping ? formatCurrency(shipping) : 'Free'}</dd>
            </div>
          </dl>
          <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
            <span className="text-lg font-bold">Total</span>
            <span className="font-display text-xl font-bold text-brand">{formatCurrency(total)}</span>
          </div>
          <button type="button" className="btn-buy mt-4 w-full" onClick={placeOrder} disabled={createOrder.isPending}>
            {createOrder.isPending ? 'Placing order…' : 'Place order'}
          </button>
        </aside>
      </div>
    </div>
  );
}
