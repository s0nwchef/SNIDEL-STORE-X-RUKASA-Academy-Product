import { Linking, Platform } from "react-native";
import type { PaymentSession } from "@/types/api";

export async function submitSepayCheckoutForm(session: PaymentSession): Promise<void> {
  if (!session.checkoutUrl) {
    throw new Error("Không tìm thấy đường dẫn cổng thanh toán SePay.");
  }

  if (Platform.OS === "web" && typeof document !== "undefined") {
    const form = document.createElement("form");
    form.method = "POST";
    form.action = session.checkoutUrl;
    form.target = "_blank";
    form.style.display = "none";

    const fields = session.formFields ?? {};
    for (const [key, value] of Object.entries(fields)) {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = key;
      input.value = value;
      form.appendChild(input);
    }

    document.body.appendChild(form);
    form.submit();
    document.body.removeChild(form);
    return;
  }

  const canOpen = await Linking.canOpenURL(session.checkoutUrl);
  if (!canOpen) {
    throw new Error("Không thể mở trình duyệt thanh toán SePay trên thiết bị này.");
  }
  await Linking.openURL(session.checkoutUrl);
}
