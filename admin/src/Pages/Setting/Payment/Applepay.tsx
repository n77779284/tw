import React, { useEffect, useMemo, useState, useCallback } from 'react';
import ToggleSwitchSettingLogin from '../../../Componets/ToggleSwitchSettingLogin';
import Apimethod from '../../../Hooks/Apimethod';
import { useAppDispatch, useAppSelector } from '../../../Hooks/Hooks';
import { setAppConfig } from '../../../Appstore/Slice/appConfigSlice';
import { toast } from 'react-hot-toast';
import Tooltip from '../../../Componets/Tooltip';

function Applepay() {

      const IS_DEMO = import.meta.env.VITE_IS_DEMO === 'true';

  const dispatch = useAppDispatch();
  const { makeRequest, loading } = Apimethod();
  const appConfig = useAppSelector((state) => state.appConfig.config);

  // Memoize initial form data from appConfig
  const initialFormData = useMemo(() => ({
    apple_pay_merch_id: appConfig?.apple_pay_merch_id || '',
    apple_pay_merch_name: appConfig?.apple_pay_merch_name || '',
    apple_pay_country_code: appConfig?.apple_pay_country_code || '',
    apple_pay_currency_code: appConfig?.apple_pay_currency_code || '',
    apple_pay: String(appConfig?.apple_pay ?? 'false'),
  }), [appConfig]);

  // Local state for form
  const [formData, setFormData] = useState(initialFormData);

  // Sync formData when appConfig changes
  useEffect(() => {
    setFormData(initialFormData);
  }, [initialFormData]);

  // Update only changed fields on submit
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

    if (changedFields.entries().next().done) {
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
        toast.success('apple_pay config updated successfully.');
      }
    } catch (error) {
      toast.error('Update failed. Please try again.');
    }
  }, [formData, initialFormData, makeRequest, dispatch]);

  // Toggle the apple_pay status separately
  const handleStatusToggle = useCallback(async () => {
     if (IS_DEMO) {
            toast.error("This action is disabled in the demo version.");
            return;
        }
    const newStatus = formData.apple_pay === 'true' ? 'false' : 'true';

    try {
      const response = await makeRequest(
        '/admin/update-project-conf',
        { apple_pay: newStatus },
        'application/json',
        'PUT'
      );

      if (response?.data) {
        setFormData((prev) => ({
          ...prev,
          apple_pay: newStatus,
        }));

        dispatch(setAppConfig(response.data));
        toast.success(`apple_pay status updated to ${newStatus} successfully!`);
      }
    } catch (error) {
      toast.error('Status update failed. Please try again.');
    }
  }, [formData.apple_pay, makeRequest, dispatch]);


const applePayInputs = [
  {
    label: "Apple Pay Merch Id",
    key: "apple_pay_merch_id",
    tooltip: "Your Apple Pay Merchant ID used to identify your business for Apple transactions.",
  },
  {
    label: "Apple Pay Merch Name",
    key: "apple_pay_merch_name",
    tooltip: "Your registered business/merchant name displayed in Apple Pay.",
  },
  {
    label: "Apple Pay Currency Code",
    key: "apple_pay_currency_code",
    tooltip: "Your transaction currency code (e.g., USD, INR).",
  },
  {
    label: "Apple Pay Country Code",
    key: "apple_pay_country_code",
    tooltip: "Your two-letter ISO country code (e.g., US, IN).",
  },
];



  return (
    <div className="p-4">
      {/* Toggle apple_pay status */}
      <div className="w-full flex items-end justify-end">
        <ToggleSwitchSettingLogin
          label="Enable Applepay Payment"
          enabled={formData.apple_pay === 'true'}
          loading={loading}
          onChange={handleStatusToggle}
                                  tooltip="Turn on to accept payments via Apple Pay."

          
        />
      </div>


      <div className="w-full bg-primary border border-bordercolor rounded-lg p-4 mt-4">
  <p className="text-textcolor font-poppins text-sm leading-relaxed">
    To use Apple Pay, create an Apple Developer account at{" "}
    <a
      href="https://developer.apple.com"
      target="_blank"
      className="text-header font-semibold underline hover:text-blue-600 transition"
    >
      developer.apple.com
    </a>
    {" "}and register a Merchant ID. Then configure Apple Pay in your Dashboard and copy your{" "}
    <span className="font-semibold">Merchant ID</span>,{" "}
    <span className="font-semibold">Merchant Name</span>,{" "}
    <span className="font-semibold">Currency Code</span>, and{" "}
    <span className="font-semibold">Country Code</span>{" "}
    into the fields above.
  </p>
</div>


      {/* Input Fields */}
     <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
  {applePayInputs.map(({ label, key, tooltip }) => (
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

export default Applepay;
