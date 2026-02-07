// src/components/ColorpickerPrimarycolor.tsx
import { Dialog, DialogPanel } from "@headlessui/react";
import ModalHeader from "./ModalHeader";
import { useAppDispatch, useAppSelector } from "../../Hooks/Hooks";
import { hideModal } from "../../Appstore/Slice/ModalSlice";

import { HexColorPicker } from "react-colorful";

import Apimethod from "../../Hooks/Apimethod";
import toast from "react-hot-toast";
import { setAppConfig } from "../../Appstore/Slice/appConfigSlice";
import { setPrimaryColor } from "../../Appstore/Slice/colorSlice";
import { reset, setTrue } from "../../Appstore/Slice/toggleSlice";

/** Convert RGBA/Short Hex to full HEX */
function toHex(color: string) {
  color = color.trim();

  if (/^#([A-Fa-f0-9]{6})$/.test(color)) return color;

  if (/^#([A-Fa-f0-9]{3})$/.test(color)) {
    const [r, g, b] = color.slice(1).split("");
    return `#${r}${r}${g}${g}${b}${b}`;
  }

  if (color.startsWith("rgba") || color.startsWith("rgb")) {
    const vals = color.match(/\d+/g);
    if (!vals || vals.length < 3) return "#000000";
    const [r, g, b] = vals.map(Number);
    return `#${((1 << 24) + (r << 16) + (g << 8) + b)
      .toString(16)
      .slice(1)}`;
  }

  return "#000000";
}

function ColorpickerPrimarycolor() {
  const modalOpen = useAppSelector(
    (state) => state.modals.ColorpickerPrimarycolor
  );
  const primaryColor = useAppSelector((state) => state.color.primaryColor);

  const dispatch = useAppDispatch();
  const { makeRequest } = Apimethod();

  const close = () => {
    dispatch(hideModal("ColorpickerPrimarycolor"));
  };

  const handleColorChange = (color: string) => {
    dispatch(setPrimaryColor(toHex(color)));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setPrimaryColor(toHex(e.target.value)));
  };

  const handleSubmit = async () => {
    try {
      dispatch(reset());
      const formData = new FormData();
      formData.append("app_primary_color", toHex(primaryColor));

      const response = await makeRequest(
        "/admin/update-project-conf",
        formData,
        "multipart/form-data",
        "PUT"
      );

      if (response?.status) {
        dispatch(setAppConfig(response?.data));
        toast.success("Primary color updated successfully!");
        close();
        dispatch(setTrue());
      } else {
        toast.error(response?.message || "Failed to update color.");
      }
    } catch (error) {
      console.error("Error updating primary color:", error);
      toast.error("Something went wrong.");
    }
  };

  return (
    <Dialog open={modalOpen} onClose={close}>
      <div className="fixed inset-0 z-10 bg-black/50 backdrop-blur-sm overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <DialogPanel className="w-[90%] max-w-md sm:max-w-lg border border-bordercolor bg-white rounded-2xl shadow-xl">
            
            <ModalHeader title="App Primary Color" onClose={close} />

            <div className="w-full flex flex-col gap-6 justify-center items-center p-6">

              {/* Color Picker */}
              <div className="w-full flex justify-center">
                <HexColorPicker
                  color={primaryColor}
                  onChange={handleColorChange}
                />
              </div>

              {/* Input Box */}
              <input
                type="text"
                value={primaryColor}
                onChange={handleInputChange}
                placeholder="#FFFFFF or rgb(255,255,255)"
                className="w-full px-4 py-2 text-center border rounded-xl border-bordercolor focus:outline-none focus:ring-2 focus:ring-blue-400"
              />

              {/* Submit Button */}
              <button
                onClick={handleSubmit}
                className="px-24 py-3 font-medium text-white rounded-xl bggradient cursor-pointer"
              >
                Submit
              </button>
            </div>
          </DialogPanel>
        </div>
      </div>
    </Dialog>
  );
}

export default ColorpickerPrimarycolor;
