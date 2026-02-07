import React, { useEffect, useMemo, useState, useCallback } from 'react';
import ToggleSwitchSettingLogin from '../../../Componets/ToggleSwitchSettingLogin';
import Apimethod from '../../../Hooks/Apimethod';
import { useAppDispatch, useAppSelector } from '../../../Hooks/Hooks';
import { setAppConfig } from '../../../Appstore/Slice/appConfigSlice';
import { toast } from 'react-hot-toast';
import Tooltip from '../../../Componets/Tooltip';

function Stripe() {
  const dispatch = useAppDispatch();

      const IS_DEMO = import.meta.env.VITE_IS_DEMO === 'true';

  const { makeRequest, loading } = Apimethod();
  const appConfig = useAppSelector((state) => state.appConfig.config);

  const initialFormData = useMemo(() => ({
    stripe_public_key: appConfig?.stripe_public_key || '',
    stripe_secret_key: appConfig?.stripe_secret_key || '',
    stripe: appConfig?.stripe === true || appConfig?.stripe === 'true' ? 'true' : 'false',
  }), [appConfig]);

  const [formData, setFormData] = useState(initialFormData);

  useEffect(() => {
    setFormData(initialFormData);
  }, [initialFormData]);

  const handleSubmit = useCallback(async () => {

     if (IS_DEMO) {
            toast.error("This action is disabled in the demo version.");
            return;
        }
    const changedFields = new FormData();

    Object.entries(formData).forEach(([key, value]) => {
      if (value !== initialFormData[key as keyof typeof formData]) {
        changedFields.append(key, value);
      }
    });

    if (!Array.from(changedFields.keys()).length) {
      toast.info('No changes to update.');
      return;
    }

    try {
      const response = await makeRequest(
        '/admin/update-project-conf',
        changedFields,
        'multipart/form-data',
        'PUT'
      );

      if (response?.data) {
        dispatch(setAppConfig(response.data));
        toast.success('Stripe config updated successfully.');
      }
    } catch (error) {
      toast.error('Update failed. Please try again.');
    }
  }, [formData, initialFormData, makeRequest, dispatch]);

  const handleStatusToggle = useCallback(async () => {
     if (IS_DEMO) {
            toast.error("This action is disabled in the demo version.");
            return;
        }
    const newStatus = formData.stripe === 'true' ? 'false' : 'true';

    try {
      const response = await makeRequest(
        '/admin/update-project-conf',
        { stripe: newStatus },
        'application/json',
        'PUT'
      );

      if (response?.data) {
        setFormData((prev) => ({ ...prev, stripe: newStatus }));
        dispatch(setAppConfig(response.data));
        toast.success(`Stripe status updated to ${newStatus} successfully!`);
      }
    } catch (error) {
      toast.error('Status update failed. Please try again.');
    }
  }, [formData.stripe, makeRequest, dispatch]);




const stripeInputs = [
  {
    label: "Stripe Public Key",
    key: "stripe_public_key",
    tooltip: "Your Stripe Publishable Key used on the client side for payment processing.",
  },
  {
    label: "Stripe Secret Key",
    key: "stripe_secret_key",
    tooltip: "Your Stripe Secret Key used on the server to securely create and verify payments.",
  },
];



  return (
    <div className="p-4">
      {/* Stripe Toggle */}
      <div className="w-full flex items-end justify-end">
        <ToggleSwitchSettingLogin
          label="Enable Stripe Payment"
          enabled={formData.stripe === 'true'}
          loading={loading}
          onChange={handleStatusToggle}
                        tooltip="Turn on to accept payments through Stripe."

        />
      </div>
      <div className="w-full bg-primary border border-bordercolor rounded-lg p-4 mt-4">
  <p className="text-textcolor font-poppins text-sm leading-relaxed">
    To use Stripe payments, create an account at{" "}
    <a
      href="https://stripe.com"
      target="_blank"
      className="text-header font-semibold underline hover:text-blue-600 transition"
    >
      stripe.com
    </a>{" "}
    and set up your project in the Dashboard. Then copy your{" "}
    <span className="font-semibold">Publishable Key</span> and{" "}
    <span className="font-semibold">Secret Key</span> into the fields above.
  </p>
</div>


      {/* Input Fields */}
     <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
  {stripeInputs.map(({ label, key, tooltip }) => (
    <div key={key}>
      <label className="text-textcolor font-poppins font-semibold text-sm flex items-center gap-1">
        {label}
        {tooltip && (
          <Tooltip text={tooltip}>
            <span className=" cursor-pointer text-lg">ℹ️</span>
          </Tooltip>
        )}
      </label>
      <input
        type="password"
        placeholder={`Enter ${label}`}
        className="border border-bordercolor text-textcolor rounded-md w-full py-3 my-1 px-4 dark:bg-transparent bg-primary placeholder:font-gilroy_regular placeholder:text-sm placeholder:text-placeholdercolor placeholder:opacity-50 focus:outline-none focus:ring-1 focus:ring-header"
        value={formData[key as keyof typeof formData]}
        onChange={(e) =>
          setFormData((prev) => ({ ...prev, [key]: e.target.value }))
        }
      />
    </div>
  ))}
</div>

      {/* Submit Button */}
      <div className="flex justify-center pt-20 pb-4">
        <button
          className={`px-24 py-3 text-lg font-medium text-white rounded-xl bggradient ${
            loading ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'
          }`}
          disabled={loading}
          onClick={handleSubmit}
        >
          {loading ? 'Submitting...' : 'Submit'}
        </button>
      </div>
    </div>
  );
}

export default Stripe;
