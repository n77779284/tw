// src/components/ColorpickerSecondarycolor.tsx
import { Dialog, DialogPanel } from "@headlessui/react";
import ModalHeader from "./ModalHeader";
import { useAppDispatch, useAppSelector } from "../../Hooks/Hooks";
import { hideModal } from "../../Appstore/Slice/ModalSlice";

import { HexColorPicker } from "react-colorful";

import Apimethod from "../../Hooks/Apimethod";
import toast from "react-hot-toast";
import { setAppConfig } from "../../Appstore/Slice/appConfigSlice";
import { setSecondaryColor } from "../../Appstore/Slice/colorSlice";
import { reset, setTrue } from "../../Appstore/Slice/toggleSlice";

/** Convert RGB(A)/Short HEX to full 6-digit HEX */
const toHex = (color: string) => {
  color = color.trim();

  if (/^#([A-Fa-f0-9]{6})$/.test(color)) return color;

  if (/^#([A-Fa-f0-9]{3})$/.test(color)) {
    const [r, g, b] = color.slice(1).split("");
    return `#${r}${r}${g}${g}${b}${b}`;
  }

  const rgbMatch = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (rgbMatch) {
    const [_, r, g, b] = rgbMatch;
    return (
      "#" +
      (+r).toString(16).padStart(2, "0") +
      (+g).toString(16).padStart(2, "0") +
      (+b).toString(16).padStart(2, "0")
    );
  }

  return "#000000";
};

function ColorpickerSecondarycolor() {
  const modalOpen = useAppSelector(
    (state) => state.modals.ColorpickerSecondarycolor
  );
  const secondaryColor = useAppSelector(
    (state) => state.color.secondaryColor
  );

  const dispatch = useAppDispatch();
  const { makeRequest } = Apimethod();

  /** Close modal */
  const close = () => dispatch(hideModal("ColorpickerSecondarycolor"));

  /** Handle color change from picker */
  const handleColorChange = (color: string) => {
    dispatch(setSecondaryColor(toHex(color)));
  };

  /** Handle color input change */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    dispatch(setSecondaryColor(toHex(e.target.value)));
  };

  /** Submit updated color */
  const handleSubmit = async () => {
    try {
      dispatch(reset());

      const formData = new FormData();
      formData.append("app_secondary_color", secondaryColor);

      const response = await makeRequest(
        "/admin/update-project-conf",
        formData,
        "multipart/form-data",
        "PUT"
      );

      if (response?.status) {
        dispatch(setAppConfig(response.data));
        toast.success("Secondary color updated successfully!");
        close();
        dispatch(setTrue());
      } else {
        toast.error(response?.message || "Failed to update color.");
      }
    } catch (error) {
      console.error("Error updating secondary color:", error);
      toast.error("Something went wrong.");
    }
  };

  return (
    <Dialog open={modalOpen} onClose={close}>
      <div className="fixed inset-0 z-10 bg-black/50 backdrop-blur-sm overflow-y-auto">
        <div className="flex min-h-full items-center justify-center p-4">
          <DialogPanel className="w-[90%] max-w-md sm:max-w-lg border border-bordercolor bg-white rounded-2xl shadow-xl">

            <ModalHeader title="App Secondary Color" onClose={close} />

            <div className="w-full flex flex-col gap-6 justify-center items-center p-6">

              {/* Color Picker */}
              <div className="w-full flex justify-center">
                <HexColorPicker
                  color={secondaryColor}
                  onChange={handleColorChange}
                />
              </div>

              {/* Input Box */}
              <input
                type="text"
                value={secondaryColor}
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

export default ColorpickerSecondarycolor;
