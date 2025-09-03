import DropDownRemoveBackgroundSprite from "@/components/ui/customs/DropDownRemoveBackgroundSprite";
import Navbar from "@/components/ui/customs/Navbar";
export default function Page() {
  return (
    <>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow flex flex-col items-center">
          <h1 className="text-3xl font-bold mt-8 mb-4">
            Remove Background Sprite
          </h1>
          <DropDownRemoveBackgroundSprite />
        </main>
        <p className="ml-auto p-4 text-gray-500 text-xs">power by schadn.io</p>
      </div>
    </>
  );
}
