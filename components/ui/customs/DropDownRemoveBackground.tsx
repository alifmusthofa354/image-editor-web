"use client";
import {
  Dropzone,
  DropzoneContent,
  DropzoneEmptyState,
} from "@/components/ui/shadcn-io/dropzone";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { saveAs } from "file-saver";
import { removeBackground } from "@imgly/background-removal";
import ReactCrop, { Crop, PixelCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";

// Define an explicit type for processed files
type ProcessedFile = {
  file: File;
  processedBlob: Blob;
  fileName: string;
  previewUrl: string;
};

const DropDownRemoveBackground = () => {
  const [files, setFiles] = useState<File[] | undefined>();
  const [processedFiles, setProcessedFiles] = useState<ProcessedFile[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isCropping, setIsCropping] = useState<boolean>(false);
  const [currentCrop, setCurrentCrop] = useState<Crop>();
  const [currentFileIndex, setCurrentFileIndex] = useState<number | null>(null);
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const imgRef = useRef<HTMLImageElement>(null);

  // Gunakan useRef untuk menyimpan referensi processedFiles yang terbaru
  const processedFilesRef = useRef<ProcessedFile[]>([]);
  processedFilesRef.current = processedFiles;

  useEffect(() => {
    const processAllFiles = async (uploadedFiles: File[]) => {
      setIsProcessing(true);

      const newProcessedFiles: ProcessedFile[] = [];

      // Proses file yang baru diunggah
      for (const file of uploadedFiles) {
        if (!file.type.startsWith("image/")) {
          newProcessedFiles.push({
            file,
            processedBlob: file,
            fileName: file.name,
            previewUrl: URL.createObjectURL(file),
          });
          continue;
        }

        try {
          const blobWithNoBackground = await removeBackground(file);
          const fileNameWithoutExtension = file.name
            .split(".")
            .slice(0, -1)
            .join("");
          const originalExtension = file.name.split(".").pop();
          newProcessedFiles.push({
            file,
            processedBlob: blobWithNoBackground,
            fileName: `${fileNameWithoutExtension}_no_bg.${originalExtension}`,
            previewUrl: URL.createObjectURL(blobWithNoBackground),
          });
        } catch (error) {
          console.error(`Error processing file ${file.name}:`, error);
          newProcessedFiles.push({
            file,
            processedBlob: file,
            fileName: file.name,
            previewUrl: URL.createObjectURL(file),
          });
        }
      }

      setProcessedFiles(newProcessedFiles);
      setIsProcessing(false);
    };

    if (files && files.length > 0) {
      processAllFiles(files);
    } else {
      // Pastikan URL lama dicabut saat state files kosong
      processedFilesRef.current.forEach((item) =>
        URL.revokeObjectURL(item.previewUrl)
      );
      setProcessedFiles([]);
    }

    // Cleanup function untuk mencabut URL saat komponen dilepas atau files berubah
    return () => {
      processedFilesRef.current.forEach((item) =>
        URL.revokeObjectURL(item.previewUrl)
      );
    };
  }, [files]); // Dependency hanya 'files' untuk mencegah loop tak terbatas

  const handleDownload = (processedFile: ProcessedFile) => {
    saveAs(processedFile.processedBlob, processedFile.fileName);
  };

  const handleDrop = (uploadedFiles: File[]) => {
    setFiles(uploadedFiles);
  };

  const startCrop = (index: number) => {
    setIsCropping(true);
    setCurrentFileIndex(index);
    setCurrentCrop(undefined);
  };

  const applyCrop = async () => {
    if (!completedCrop || !imgRef.current || currentFileIndex === null) {
      setIsCropping(false);
      return;
    }

    const image = imgRef.current;
    const canvas = document.createElement("canvas");
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    canvas.width = completedCrop.width * scaleX;
    canvas.height = completedCrop.height * scaleY;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(
      image,
      completedCrop.x * scaleX,
      completedCrop.y * scaleY,
      completedCrop.width * scaleX,
      completedCrop.height * scaleY,
      0,
      0,
      canvas.width,
      canvas.height
    );

    const croppedBlob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png")
    );

    if (croppedBlob) {
      const updatedFiles = [...processedFiles];
      const originalFile = updatedFiles[currentFileIndex];
      const fileName = originalFile.fileName.split(".").slice(0, -1).join(".");
      const newFileName = `${fileName}_cropped.png`;

      URL.revokeObjectURL(originalFile.previewUrl);
      const newPreviewUrl = URL.createObjectURL(croppedBlob);

      updatedFiles[currentFileIndex] = {
        ...originalFile,
        processedBlob: croppedBlob,
        fileName: newFileName,
        previewUrl: newPreviewUrl,
      };
      setProcessedFiles(updatedFiles);
    }

    setIsCropping(false);
    setCurrentFileIndex(null);
  };

  const cancelCrop = () => {
    setIsCropping(false);
    setCurrentFileIndex(null);
  };

  return (
    <div className="flex flex-col items-center p-4 space-y-4">
      {isProcessing && (
        <div className="w-full max-w-lg p-4 text-center bg-yellow-100 rounded-lg shadow-md">
          <p className="font-semibold text-yellow-800">
            Processing images... please wait.
          </p>
        </div>
      )}

      {isCropping && currentFileIndex !== null && (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex flex-col items-center justify-center p-4">
          <div className="bg-white p-4 rounded-lg shadow-xl max-w-3xl max-h-full overflow-auto">
            <h3 className="text-xl font-semibold mb-4 text-center">
              Crop Image
            </h3>
            <ReactCrop
              crop={currentCrop}
              onChange={(c) => setCurrentCrop(c)}
              onComplete={(c) => setCompletedCrop(c)}
              aspect={undefined}
            >
              <Image
                ref={imgRef}
                src={processedFiles[currentFileIndex].previewUrl}
                alt="Image to crop"
                width={700}
                height={700}
                className="max-w-full max-h-[70vh] object-contain"
              />
            </ReactCrop>
            <div className="mt-4 flex justify-end space-x-2">
              <button
                onClick={cancelCrop}
                className="px-4 py-2 text-white bg-gray-500 rounded-md hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={applyCrop}
                className="px-4 py-2 text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
              >
                Apply Crop
              </button>
            </div>
          </div>
        </div>
      )}

      {processedFiles.length > 0 && (
        <div className="w-full max-w-lg p-4 bg-gray-100 rounded-lg shadow-md">
          <h3 className="text-xl font-semibold mb-4 text-center">
            Files to Download:
          </h3>
          <ul className="space-y-4">
            {processedFiles.map((item, index) => (
              <li
                key={index}
                className="flex flex-col items-center p-4 border border-gray-300 rounded-md bg-white space-y-4"
              >
                {item.file.type.startsWith("image/") ? (
                  <>
                    <Image
                      src={item.previewUrl}
                      alt={item.fileName}
                      width={200}
                      height={200}
                      priority={true}
                      className="object-contain rounded-md shadow-sm"
                    />
                    <span className="truncate text-gray-800 font-medium text-center w-full">
                      {item.fileName}
                    </span>
                    <div className="flex space-x-2 w-full">
                      <button
                        onClick={() => startCrop(index)}
                        className="px-6 py-2 text-white rounded-md transition-colors duration-200 w-full bg-green-600 hover:bg-green-700"
                      >
                        Crop
                      </button>
                      <button
                        onClick={() => handleDownload(item)}
                        className="px-6 py-2 text-white rounded-md transition-colors duration-200 w-full bg-blue-600 hover:bg-blue-700"
                      >
                        Download
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="h-48 w-full flex items-center justify-center text-gray-500 border border-dashed rounded-md bg-gray-50">
                    <span className="text-center">
                      {item.fileName} (File Non-Gambar)
                    </span>
                    <button
                      onClick={() => handleDownload(item)}
                      className="px-6 py-2 text-white rounded-md transition-colors duration-200 w-full bg-blue-600 hover:bg-blue-700 mt-4"
                    >
                      Download
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <Dropzone onDrop={handleDrop} onError={console.error}>
        <DropzoneEmptyState />
        <DropzoneContent />
      </Dropzone>
    </div>
  );
};

export default DropDownRemoveBackground;
