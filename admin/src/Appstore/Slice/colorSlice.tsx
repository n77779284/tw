// src/Appstore/Slice/colorSlice.ts
import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

interface ColorState {
  primaryColor: string;
  secondaryColor: string;
}

const initialState: ColorState = {
  primaryColor: "",
  secondaryColor: "", 
};

const colorSlice = createSlice({
  name: "color",
  initialState,
  reducers: {
    setPrimaryColor: (state, action: PayloadAction<string>) => {
      state.primaryColor = action.payload;
    },
    setSecondaryColor: (state, action: PayloadAction<string>) => {
      state.secondaryColor = action.payload;
    },
    setColors: (
      state,
      action: PayloadAction<{ primary: string; secondary: string }>
    ) => {
      state.primaryColor = action.payload.primary;
      state.secondaryColor = action.payload.secondary;
    },
    resetColors: () => initialState,
  },
});

export const {
  setPrimaryColor,
  setSecondaryColor,
  setColors,
  resetColors,
} = colorSlice.actions;

export default colorSlice.reducer;
