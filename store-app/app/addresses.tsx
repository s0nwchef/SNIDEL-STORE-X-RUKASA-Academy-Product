import React, { useState } from "react";
import { Pressable, ScrollView, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Badge, Button, LabeledInput, StateView, TopBar } from "@/components/ui";
import {
  mapFirebaseAuthError,
  useAddressesQuery,
  useAuthStore,
  useCreateAddressMutation,
  useDeleteAddressMutation,
  useUpdateAddressMutation,
} from "@/features/auth";
import type { Address } from "@/types/api";
import { isApiError } from "@/types/problemDetail";
import { colors } from "@/theme";

export default function AddressesScreen() {
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);
  const addressesQuery = useAddressesQuery(Boolean(profile));
  const createMutation = useCreateAddressMutation();
  const updateMutation = useUpdateAddressMutation();
  const deleteMutation = useDeleteAddressMutation();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [recipientName, setRecipientName] = useState(profile?.fullName ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [ward, setWard] = useState("");
  const [streetLine, setStreetLine] = useState("");
  const [isDefault, setIsDefault] = useState(false);

  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const resetForm = () => {
    setEditingId(null);
    setRecipientName(profile?.fullName ?? "");
    setPhone(profile?.phone ?? "");
    setProvince("");
    setDistrict("");
    setWard("");
    setStreetLine("");
    setIsDefault(false);
    setFormError(null);
    setFieldErrors({});
  };

  const startEdit = (addr: Address) => {
    setEditingId(addr.id);
    setRecipientName(addr.recipientName);
    setPhone(addr.phone);
    setProvince(addr.province);
    setDistrict(addr.district ?? "");
    setWard(addr.ward);
    setStreetLine(addr.streetLine);
    setIsDefault(addr.isDefault);
    setFormError(null);
    setFieldErrors({});
  };

  const applyApiError = (error: unknown) => {
    if (isApiError(error)) {
      setFormError(error.detail);
      const nextFields: Record<string, string> = {};
      if (error.field) {
        nextFields[error.field] = error.detail;
      }
      if (error.errors) {
        Object.assign(nextFields, error.errors);
      }
      setFieldErrors(nextFields);
      return;
    }
    setFormError(mapFirebaseAuthError(error));
  };

  const handleSave = async () => {
    setFormError(null);
    setFieldErrors({});

    const clientErrors: Record<string, string> = {};
    if (!recipientName.trim()) clientErrors.recipientName = "Vui lòng nhập tên người nhận.";
    if (phone.trim().length < 8) clientErrors.phone = "Số điện thoại tối thiểu 8 ký tự.";
    if (!province.trim()) clientErrors.province = "Vui lòng nhập Tỉnh / Thành phố.";
    if (!ward.trim()) clientErrors.ward = "Vui lòng nhập Phường / Xã.";
    if (!streetLine.trim()) clientErrors.streetLine = "Vui lòng nhập số nhà, tên đường.";
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    const payload = {
      recipientName: recipientName.trim(),
      phone: phone.trim(),
      province: province.trim(),
      district: district.trim() || null,
      ward: ward.trim(),
      streetLine: streetLine.trim(),
      isDefault,
    };

    try {
      if (editingId !== null) {
        await updateMutation.mutateAsync({ addressId: editingId, body: payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      resetForm();
    } catch (error) {
      applyApiError(error);
    }
  };

  const handleSetDefault = async (addr: Address) => {
    setFormError(null);
    try {
      await updateMutation.mutateAsync({
        addressId: addr.id,
        body: {
          recipientName: addr.recipientName,
          phone: addr.phone,
          province: addr.province,
          district: addr.district ?? null,
          ward: addr.ward,
          streetLine: addr.streetLine,
          isDefault: true,
        },
      });
    } catch (error) {
      applyApiError(error);
    }
  };

  const handleDelete = async (addressId: number) => {
    setFormError(null);
    try {
      await deleteMutation.mutateAsync(addressId);
      if (editingId === addressId) {
        resetForm();
      }
    } catch (error) {
      applyApiError(error);
    }
  };

  const saving = createMutation.isPending || updateMutation.isPending;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <TopBar
        title="Sổ địa chỉ"
        leftMode="back"
        rightSlot={
          editingId !== null ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Hủy chỉnh sửa địa chỉ"
              onPress={resetForm}
              style={{ minHeight: 36, justifyContent: "center" }}
            >
              <Badge label="Hủy sửa" tone="cream" />
            </Pressable>
          ) : undefined
        }
      />

      {!profile ? (
        <View style={{ flex: 1, justifyContent: "center", padding: 16 }}>
          <StateView
            kind="empty"
            title="Vui lòng đăng nhập"
            message="Đăng nhập tài khoản thành viên để xem và quản lý sổ địa chỉ giao hàng."
            actionLabel="Đăng nhập"
            onAction={() => router.push("/auth")}
          />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 16, paddingBottom: 32, gap: 14 }}
        >
          {addressesQuery.isLoading ? (
            <StateView kind="loading" title="Đang tải sổ địa chỉ..." />
          ) : addressesQuery.isError ? (
            <StateView
              kind="error"
              title="Không lấy được sổ địa chỉ"
              message={
                isApiError(addressesQuery.error)
                  ? addressesQuery.error.detail
                  : "Vui lòng kiểm tra kết nối và thử lại."
              }
              actionLabel="Thử lại"
              onAction={() => void addressesQuery.refetch()}
            />
          ) : (addressesQuery.data?.length ?? 0) === 0 ? (
            <StateView
              kind="empty"
              title="Chưa có địa chỉ nào"
              message="Hãy thêm địa chỉ nhận hàng bên dưới để thanh toán nhanh hơn."
            />
          ) : (
            addressesQuery.data?.map((addr) => (
              <View
                key={addr.id}
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 24,
                  borderWidth: addr.isDefault ? 1.5 : 1,
                  borderColor: addr.isDefault ? colors.charcoal : colors.border,
                  padding: 16,
                  gap: 8,
                }}
              >
                <View className="flex-row items-center justify-between gap-2">
                  <Text className="flex-1 font-sans text-sm text-charcoal">
                    {addr.recipientName} · {addr.phone}
                  </Text>
                  {addr.isDefault ? <Badge label="Mặc định" tone="mint" /> : null}
                </View>
                <Text className="font-sans text-xs leading-5 text-mocha">
                  {addr.streetLine}, {addr.ward}
                  {addr.district ? `, ${addr.district}` : ""}, {addr.province}
                </Text>
                <View className="flex-row gap-4 pt-1">
                  {!addr.isDefault ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Đặt làm mặc định"
                      onPress={() => void handleSetDefault(addr)}
                      style={{ minHeight: 36, justifyContent: "center" }}
                    >
                      <Text className="font-sans text-xs text-charcoal underline">
                        Đặt mặc định
                      </Text>
                    </Pressable>
                  ) : null}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Sửa địa chỉ ${addr.streetLine}`}
                    onPress={() => startEdit(addr)}
                    style={{ minHeight: 36, justifyContent: "center" }}
                  >
                    <Text className="font-sans text-xs text-mocha">Sửa</Text>
                  </Pressable>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Xóa địa chỉ ${addr.streetLine}`}
                    disabled={deleteMutation.isPending}
                    onPress={() => void handleDelete(addr.id)}
                    style={{ minHeight: 36, justifyContent: "center" }}
                  >
                    <Text className="font-sans text-xs text-danger">Xóa</Text>
                  </Pressable>
                </View>
              </View>
            ))
          )}

          <View
            style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 24,
              borderWidth: 1,
              borderColor: colors.border,
              padding: 16,
              gap: 12,
            }}
          >
            <Text className="font-display text-lg text-charcoal">
              {editingId !== null ? "Cập nhật địa chỉ" : "Thêm địa chỉ mới"}
            </Text>

            {formError ? (
              <View
                style={{
                  borderRadius: 12,
                  backgroundColor: "#FDF2F3",
                  borderWidth: 1,
                  borderColor: colors.error,
                  padding: 10,
                }}
              >
                <Text className="font-sans text-xs text-danger">{formError}</Text>
              </View>
            ) : null}

            <LabeledInput
              label="Tên người nhận *"
              value={recipientName}
              onChangeText={setRecipientName}
              error={fieldErrors.recipientName}
            />
            <LabeledInput
              label="Số điện thoại *"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              error={fieldErrors.phone}
            />
            <LabeledInput
              label="Tỉnh / Thành phố *"
              value={province}
              onChangeText={setProvince}
              error={fieldErrors.province}
            />
            <View className="flex-row gap-3">
              <View style={{ flex: 1 }}>
                <LabeledInput
                  label="Quận / Huyện"
                  value={district}
                  onChangeText={setDistrict}
                  error={fieldErrors.district}
                />
              </View>
              <View style={{ flex: 1 }}>
                <LabeledInput
                  label="Phường / Xã *"
                  value={ward}
                  onChangeText={setWard}
                  error={fieldErrors.ward}
                />
              </View>
            </View>
            <LabeledInput
              label="Số nhà, tên đường *"
              value={streetLine}
              onChangeText={setStreetLine}
              error={fieldErrors.streetLine}
            />

            <View className="flex-row items-center justify-between py-1">
              <Text className="font-sans text-sm text-charcoal">
                Đặt làm địa chỉ mặc định
              </Text>
              <Switch
                value={isDefault}
                onValueChange={setIsDefault}
                trackColor={{ false: colors.greige, true: colors.charcoal }}
                thumbColor={colors.ivory}
              />
            </View>

            <Button
              label={editingId !== null ? "Cập nhật địa chỉ" : "Lưu địa chỉ"}
              fullWidth
              loading={saving}
              onPress={() => void handleSave()}
            />
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
