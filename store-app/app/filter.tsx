import React, { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Button, Chip, LabeledInput, TopBar } from "@/components/ui";
import {
  useCategoriesQuery,
  useFilterStore,
  type CatalogSortOption,
} from "@/features/catalog";
import type { EditLabel } from "@/types/api";
import { colors } from "@/theme";

export default function FilterSheetScreen() {
  const router = useRouter();
  const filterStore = useFilterStore();
  const categoriesQuery = useCategoriesQuery();

  const [sort, setSort] = useState<CatalogSortOption>(filterStore.sort);
  const [edition, setEdition] = useState<"1023" | "1201" | undefined>(
    filterStore.editionCode,
  );
  const [editLabel, setEditLabel] = useState<EditLabel | undefined>(
    filterStore.editLabel,
  );
  const [categorySlug, setCategorySlug] = useState<string | undefined>(
    filterStore.categorySlug,
  );
  const [minPrice, setMinPrice] = useState(
    filterStore.minPrice !== undefined ? String(filterStore.minPrice) : "",
  );
  const [maxPrice, setMaxPrice] = useState(
    filterStore.maxPrice !== undefined ? String(filterStore.maxPrice) : "",
  );

  const handleReset = () => {
    setSort("createdAt,desc");
    setEdition(undefined);
    setEditLabel(undefined);
    setCategorySlug(undefined);
    setMinPrice("");
    setMaxPrice("");
    filterStore.resetFilters();
  };

  const handleApply = () => {
    const parsedMin = minPrice.trim() ? Number.parseInt(minPrice.trim(), 10) : undefined;
    const parsedMax = maxPrice.trim() ? Number.parseInt(maxPrice.trim(), 10) : undefined;

    filterStore.setFilter({
      sort,
      editionCode: edition,
      editLabel,
      categorySlug,
      minPrice: Number.isFinite(parsedMin) ? parsedMin : undefined,
      maxPrice: Number.isFinite(parsedMax) ? parsedMax : undefined,
    });
    router.back();
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={["top"]}>
      <TopBar title="Bộ lọc & Sắp xếp" leftMode="back" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ padding: 16, paddingBottom: 110, gap: 20 }}
      >
        <View style={{ gap: 10 }}>
          <Text className="font-display text-base text-charcoal">Sắp xếp theo</Text>
          <View className="flex-row flex-wrap gap-2">
            {[
              { key: "createdAt,desc" as const, label: "Mới nhất" },
              { key: "price,asc" as const, label: "Giá tăng dần" },
              { key: "price,desc" as const, label: "Giá giảm dần" },
            ].map((item) => (
              <Chip
                key={item.key}
                label={item.label}
                active={sort === item.key}
                onPress={() => setSort(item.key)}
              />
            ))}
          </View>
        </View>

        <View style={{ gap: 10 }}>
          <Text className="font-display text-base text-charcoal">Bộ sưu tập</Text>
          <View className="flex-row flex-wrap gap-2">
            <Chip
              label="1023 · MY SELECT"
              active={edition === "1023"}
              onPress={() => setEdition((prev) => (prev === "1023" ? undefined : "1023"))}
            />
            <Chip
              label="1201 · HOLIDAY"
              active={edition === "1201"}
              onPress={() => setEdition((prev) => (prev === "1201" ? undefined : "1201"))}
            />
          </View>
        </View>

        <View style={{ gap: 10 }}>
          <Text className="font-display text-base text-charcoal">Chủ đề Edit</Text>
          <View className="flex-row flex-wrap gap-2">
            <Chip
              label="ASA EDIT"
              dotColor={colors.blush}
              active={editLabel === "ASA_EDIT"}
              onPress={() =>
                setEditLabel((prev) => (prev === "ASA_EDIT" ? undefined : "ASA_EDIT"))
              }
            />
            <Chip
              label="RUKA EDIT"
              dotColor={colors.lavender}
              active={editLabel === "RUKA_EDIT"}
              onPress={() =>
                setEditLabel((prev) => (prev === "RUKA_EDIT" ? undefined : "RUKA_EDIT"))
              }
            />
            <Chip
              label="DUO EDIT"
              dotColor={colors.sky}
              active={editLabel === "DUO_EDIT"}
              onPress={() =>
                setEditLabel((prev) => (prev === "DUO_EDIT" ? undefined : "DUO_EDIT"))
              }
            />
          </View>
        </View>

        <View style={{ gap: 10 }}>
          <Text className="font-display text-base text-charcoal">Danh mục</Text>
          <View className="flex-row flex-wrap gap-2">
            <Chip
              label="Tất cả"
              active={!categorySlug}
              onPress={() => setCategorySlug(undefined)}
            />
            {categoriesQuery.data?.map((c) => (
              <Chip
                key={c.id}
                label={c.name}
                active={categorySlug === c.slug}
                onPress={() =>
                  setCategorySlug((prev) => (prev === c.slug ? undefined : c.slug))
                }
              />
            ))}
          </View>
        </View>

        <View style={{ gap: 10 }}>
          <Text className="font-display text-base text-charcoal">Khoảng giá (VND)</Text>
          <View className="flex-row gap-3">
            <View style={{ flex: 1 }}>
              <LabeledInput
                label="Từ"
                value={minPrice}
                onChangeText={setMinPrice}
                keyboardType="numeric"
                placeholder="1500000"
              />
            </View>
            <View style={{ flex: 1 }}>
              <LabeledInput
                label="Đến"
                value={maxPrice}
                onChangeText={setMaxPrice}
                keyboardType="numeric"
                placeholder="4000000"
              />
            </View>
          </View>
          <View className="flex-row flex-wrap gap-2">
            <Chip
              label="Dưới 2 triệu"
              onPress={() => {
                setMinPrice("0");
                setMaxPrice("2000000");
              }}
            />
            <Chip
              label="2 – 3 triệu"
              onPress={() => {
                setMinPrice("2000000");
                setMaxPrice("3000000");
              }}
            />
            <Chip
              label="Trên 3 triệu"
              onPress={() => {
                setMinPrice("3000000");
                setMaxPrice("");
              }}
            />
          </View>
        </View>
      </ScrollView>

      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: colors.cream,
          borderTopWidth: 1,
          borderColor: colors.border,
          padding: 16,
          flexDirection: "row",
          gap: 12,
        }}
      >
        <View style={{ flex: 1 }}>
          <Button label="Đặt lại" variant="secondary" fullWidth onPress={handleReset} />
        </View>
        <View style={{ flex: 2 }}>
          <Button label="Áp dụng bộ lọc" fullWidth onPress={handleApply} />
        </View>
      </View>
    </SafeAreaView>
  );
}
