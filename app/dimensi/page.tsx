import DropZoneMultipleFile from "@/components/ui/customs/DropZoneMultipleFile";
import Navbar from "@/components/ui/customs/Navbar";
export default function Page() {
  return (
    <>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow flex flex-col items-center">
          {/* Judul Sizing Image */}
          <h1 className="text-3xl font-bold mt-8 mb-4">Sizing Image</h1>

          <DropZoneMultipleFile />
        </main>
        <p className="ml-auto p-4 text-gray-500 text-xs">power by schadn.io</p>
      </div>
    </>
  );
}
