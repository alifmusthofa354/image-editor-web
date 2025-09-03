"use client";
import {
  Dropzone,
  DropzoneContent,
  DropzoneEmptyState,
} from "@/components/ui/shadcn-io/dropzone";
import Image from "next/image";
import { useState, ChangeEvent } from "react";
import { saveAs } from "file-saver";
import JSZip from "jszip";
import { removeBackground } from "@imgly/background-removal"; // Tambahkan impor plugin

const DropDownRemoveBackgroundSprite = () => {
  const [files, setFiles] = useState<File[] | undefined>();
  const [imageWidth, setImageWidth] = useState<number>(64);
  const [imageHeight, setImageHeight] = useState<number>(64);
  const [exportFormat, setExportFormat] = useState<string>("image/png");
  const [isProcessing, setIsProcessing] = useState<boolean>(false); // State untuk menunjukkan proses sedang berjalan

  const processImage = async (file: File) => {
    return new Promise<{ fileName: string; blob: Blob } | null>(
      async (resolve) => {
        if (!file.type.startsWith("image/")) {
          resolve(null);
          return;
        }

        try {
          // Hapus latar belakang menggunakan @imgly/background-removal
          const blobWithNoBackground = await removeBackground(file);

          // Buat objek gambar dari blob yang sudah diproses
          const img = new window.Image();
          img.src = URL.createObjectURL(blobWithNoBackground);

          img.onload = async () => {
            const canvas = document.createElement("canvas");
            canvas.width = imageWidth;
            canvas.height = imageHeight;
            const ctx = canvas.getContext("2d");
            if (!ctx) {
              resolve(null);
              return;
            }

            ctx.drawImage(img, 0, 0, imageWidth, imageHeight);

            const blob = await new Promise<Blob | null>((blobResolve) =>
              canvas.toBlob(blobResolve, exportFormat)
            );

            if (blob) {
              const extension = exportFormat.split("/")[1];
              const fileNameWithoutExtension = file.name
                .split(".")
                .slice(0, -1)
                .join(".");
              resolve({
                fileName: `${fileNameWithoutExtension}_no_bg.${extension}`,
                blob,
              });
            } else {
              resolve(null);
            }
            URL.revokeObjectURL(img.src);
          };

          img.onerror = () => {
            URL.revokeObjectURL(img.src);
            resolve(null);
          };
        } catch (error) {
          console.error("Error removing background:", error);
          resolve(null);
        }
      }
    );
  };

  const handleDownload = async (file: File) => {
    if (isProcessing) return;
    setIsProcessing(true);
    const processedFile = await processImage(file);
    if (processedFile) {
      saveAs(processedFile.blob, processedFile.fileName);
    }
    setIsProcessing(false);
  };

  const handleDownloadAll = async () => {
    if (!files || files.length === 0 || isProcessing) {
      return;
    }
    setIsProcessing(true);
    const zip = new JSZip();

    const processedFiles = await Promise.all(
      files.map((file) => processImage(file))
    );

    files.forEach((file, index) => {
      const processedFile = processedFiles[index];
      if (processedFile) {
        zip.file(processedFile.fileName, processedFile.blob);
      } else {
        zip.file(file.name, file);
      }
    });

    try {
      const content = await zip.generateAsync({ type: "blob" });
      saveAs(content, "all_files_no_bg.zip");
    } catch (error) {
      console.error("Error generating or downloading ZIP file:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleWidthChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value > 0) {
      setImageWidth(value);
    }
  };

  const handleHeightChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    if (!isNaN(value) && value > 0) {
      setImageHeight(value);
    }
  };

  const handleFormatChange = (e: ChangeEvent<HTMLSelectElement>) => {
    setExportFormat(e.target.value);
  };

  const handleDrop = (files: File[]) => {
    setFiles(files);
  };

  return (
    <div className="flex flex-col items-center p-4 space-y-4">
      <Dropzone
        maxFiles={100}
        onDrop={handleDrop}
        onError={console.error}
        src={files}
      >
        <DropzoneEmptyState />
        <DropzoneContent />
      </Dropzone>

      {/* Bagian pengaturan ukuran dan format gambar */}
      <div className="w-full max-w-lg p-4 bg-white rounded-lg shadow-md flex flex-col sm:flex-row justify-around items-center space-y-4 sm:space-y-0 sm:space-x-4">
        <label htmlFor="image-width" className="font-medium">
          Lebar (px):
          <input
            id="image-width"
            type="number"
            value={imageWidth}
            onChange={handleWidthChange}
            min="1"
            className="ml-2 p-2 border border-gray-300 rounded-md w-20 text-center"
          />
        </label>
        <label htmlFor="image-height" className="font-medium">
          Tinggi (px):
          <input
            id="image-height"
            type="number"
            value={imageHeight}
            onChange={handleHeightChange}
            min="1"
            className="ml-2 p-2 border border-gray-300 rounded-md w-20 text-center"
          />
        </label>
        <label htmlFor="export-format" className="font-medium">
          Format:
          <select
            id="export-format"
            value={exportFormat}
            onChange={handleFormatChange}
            className="ml-2 p-2 border border-gray-300 rounded-md"
          >
            <option value="image/png">PNG</option>
            <option value="image/jpeg">JPG</option>
            <option value="image/webp">WebP</option>
          </select>
        </label>
      </div>

      {/* Menampilkan daftar file yang diunggah */}
      {files && files.length > 0 && (
        <div className="w-full max-w-lg p-4 bg-gray-100 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold mb-2">Files to Download:</h3>
          <ul className="space-y-2">
            {files.map((file, index) => (
              <li
                key={index}
                className="flex items-center justify-between p-2 border border-gray-300 rounded-md bg-white"
              >
                {file.type.startsWith("image/") ? (
                  <Image
                    src={URL.createObjectURL(file)}
                    alt={file.name}
                    width={64}
                    height={64}
                    priority={true}
                    className="object-cover rounded-md mr-4"
                  />
                ) : (
                  <span className="h-16 w-16 mr-4 flex items-center justify-center text-gray-500">
                    File
                  </span>
                )}
                <span className="truncate text-gray-800 font-medium flex-grow">
                  {file.name}
                </span>
                <button
                  onClick={() => handleDownload(file)}
                  disabled={isProcessing}
                  className={`px-4 py-2 ml-4 text-white rounded-md transition-colors duration-200 ${
                    isProcessing
                      ? "bg-gray-400 cursor-not-allowed"
                      : "bg-blue-600 hover:bg-blue-700"
                  }`}
                >
                  {isProcessing ? "Processing..." : "Download"}
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 text-center">
            <button
              onClick={handleDownloadAll}
              disabled={isProcessing}
              className={`px-6 py-3 font-semibold text-white rounded-md transition-colors duration-200 ${
                isProcessing
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-green-600 hover:bg-green-700"
              }`}
            >
              {isProcessing ? "Processing All..." : "Download All as ZIP"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DropDownRemoveBackgroundSprite;
