import React from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";

jest.mock("lucide-react-native", () => {
  const Icon = () => null;
  return new Proxy({}, { get: () => Icon });
});

jest.mock("expo-image", () => ({
  Image: require("react-native").Image,
}));

jest.mock("expo-router", () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    canGoBack: () => true,
  }),
}));

import { BottomScrim } from "./BottomScrim";
import { LabeledInput } from "./LabeledInput";
import { ProductCard } from "./ProductCard";
import { QuantityStepper } from "./QuantityStepper";
import { TopBar } from "./TopBar";

describe("Core UI components", () => {
  it("renders ProductCard with Vietnamese price and triggers press & quick-add", async () => {
    const onPress = jest.fn();
    const onQuickAdd = jest.fn();

    await render(
      <ProductCard
        name="Ribbon Tweed Mini Dress"
        price={2890000}
        onPress={onPress}
        onQuickAdd={onQuickAdd}
      />,
    );

    expect(screen.getByText("Ribbon Tweed Mini Dress")).toBeOnTheScreen();
    expect(screen.getByText(/2\.890\.000/)).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Xem sản phẩm Ribbon Tweed Mini Dress" }));
    expect(onPress).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByRole("button", { name: "Thêm nhanh Ribbon Tweed Mini Dress vào giỏ" }));
    expect(onQuickAdd).toHaveBeenCalledTimes(1);
  });

  it("renders ProductCard with imageSource via expo-image", async () => {
    await render(
      <ProductCard
        name="Napoleon Gobelin Duo"
        price={3490000}
        imageSource={{ uri: "https://example.com/napoleon.webp" }}
      />,
    );

    expect(screen.getByText("Napoleon Gobelin Duo")).toBeOnTheScreen();
    expect(screen.getByTestId("garment-artwork-image")).toBeOnTheScreen();
  });

  it("increments and decrements QuantityStepper respecting bounds", async () => {
    const onChange = jest.fn();

    await render(<QuantityStepper value={2} min={1} max={5} onChange={onChange} />);

    await fireEvent.press(screen.getByRole("button", { name: "Tăng số lượng" }));
    expect(onChange).toHaveBeenCalledWith(3);

    await fireEvent.press(screen.getByRole("button", { name: "Giảm số lượng" }));
    expect(onChange).toHaveBeenCalledWith(1);
  });

  it("renders LabeledInput visible label and field validation error", async () => {
    await render(
      <LabeledInput
        label="Email *"
        value="bad-email"
        error="Email không đúng định dạng"
      />,
    );

    expect(screen.getByText("Email *")).toBeOnTheScreen();
    expect(screen.getByText("Email không đúng định dạng")).toBeOnTheScreen();
  });

  it("renders TopBar title and bag badge count", async () => {
    await render(<TopBar title="SNIDEL" bagCount={3} />);

    expect(screen.getByText("SNIDEL")).toBeOnTheScreen();
    expect(screen.getByText("3")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Quay lại" })).toBeOnTheScreen();
  });

  it("renders BottomScrim without crashing", async () => {
    const view = await render(<BottomScrim height="48%" />);
    expect(view.toJSON()).toBeTruthy();
  });
});
