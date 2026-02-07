import toast from "react-hot-toast";
import { showModal } from "../../Appstore/Slice/ModalSlice";
import { useAppDispatch } from "../../Hooks/Hooks";

function PurchaseCode() {
    const IS_DEMO = import.meta.env.VITE_IS_DEMO === 'true';



    const dispatch = useAppDispatch()


    const handlopne = () => {
         if (IS_DEMO) {
            toast.error("This action is disabled in the demo version.");
            return;
        }
        dispatch(showModal("DeletePurchasecode"))

    }

    return (
        <div className="border border-bordercolor rounded-lg  px-2 md:px-8 py-6 mt-5 md:mt-0">

<div className="w-full bg-primary border border-bordercolor rounded-lg p-4 mb-4 mt-4">
  <p className="text-textcolor font-poppins text-sm leading-relaxed">
    You can find your Envato purchase code by logging into{" "}
    <a
      href="https://codecanyon.net/"
      target="_blank"
      className="text-header font-semibold underline hover:text-blue-600 transition"
    >
      codecanyon.net
    </a>
    {" "}→ <span className="font-semibold">Downloads</span> → click{" "}
    <span className="font-semibold">Download</span> next to your purchased item → select{" "}
    <span className="font-semibold">License Certificate & Purchase Code</span>.
    Copy the purchase code and paste it here to activate your license.
    <br />
    Your Envato purchase code is used to verify your license and activate updates.
  </p>
</div>


            <p className="text-textcolor font-semibold text-base pb-2">Purchase Code</p>
            <input
                type="text"
                value="*************"
                readOnly
                className="border border-bordercolor font-poppins text-textcolor bg-transparent rounded-md w-full py-3 my-1 px-4 placeholder:font-gilroy_regular placeholder:text-sm placeholder:text-textcolor placeholder:opacity-50 focus:outline-none focus:ring-1 focus:ring-maincolor"
            />

            <div className="flex justify-center pt-14 items-center">
                <button

                    className="px-24 py-3 font-medium text-white cursor-pointer rounded-xl bg-[#FF3838] disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={handlopne}
                >
                    Deactivate
                </button>
            </div>
        </div>
    );
}

export default PurchaseCode;
