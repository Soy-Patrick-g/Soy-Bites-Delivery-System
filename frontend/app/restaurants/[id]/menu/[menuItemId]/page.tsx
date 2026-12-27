import { MenuItemDetailClient } from "@/components/MenuItemDetailClient";

type MenuItemPageProps = {
  params: Promise<{ id: string; menuItemId: string }>;
};

export default async function MenuItemPage({ params }: MenuItemPageProps) {
  const { id, menuItemId } = await params;
  return <MenuItemDetailClient restaurantId={id} menuItemId={menuItemId} />;
}
