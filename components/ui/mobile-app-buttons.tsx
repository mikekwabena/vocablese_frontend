import {
  AppStoreButton,
  GalaxyStoreButton,
  GooglePlayButton,
} from "@/components/base/buttons/app-store-buttons";

export const AppStoreButtonDefault = () => {
  return (
    <div className="flex flex-row items-center gap-3 md:flex-row">
      <GooglePlayButton size="md" />
      <AppStoreButton size="md" />
      {/* <GalaxyStoreButton size="md" /> */}
    </div>
  );
};
