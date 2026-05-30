"use client";

import React, { useRef, useState } from "react";
import {
  Image,
  Video,
  ImageKitProvider,
  upload,
  ImageKitAbortError,
  ImageKitInvalidRequestError,
  ImageKitServerError,
  ImageKitUploadNetworkError,
} from "@imagekit/next";
import config from "@/lib/config";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import NextImage from "next/image";

const {
  env: {
    imagekit: { publicKey, urlEndpoint },
  },
} = config;

const authenticator = async () => {
  try {
    const response = await fetch(`${config.env.apiEndpoint}/api/auth/imagekit`);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(
        `Request failed with status ${response.status}: ${errorText}`,
      );
    }

    const data = await response.json();
    const { signature, expire, token } = data;
    return { token, expire, signature };
  } catch (error: any) {
    throw new Error(`Authentication request failed: ${error.message}`);
  }
};

interface Props {
  type: "image" | "video";
  accept: string;
  placeholder: string;
  folder: string;
  variant: "dark" | "light";
  onFileChange: (filePath: string) => void;
  value?: string;
}

const FileUpload = ({
  type,
  accept,
  placeholder,
  folder,
  variant,
  onFileChange,
  value,
}: Props) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const [file, setFile] = useState<{ filePath: string | null }>({
    filePath: value ?? null,
  });
  const [progress, setProgress] = useState(0);

  const styles = {
    button:
      variant === "dark"
        ? "bg-dark-300"
        : "bg-light-600 border-gray-100 border",
    placeholder: variant === "dark" ? "text-light-100" : "text-slate-500",
    text: variant === "dark" ? "text-light-100" : "text-dark-400",
  };

  const onValidate = (selectedFile: File) => {
    const maxSize = type === "image" ? 20 : 50;
    if (selectedFile.size > maxSize * 1024 * 1024) {
      toast.error(`File too large. Max size is ${maxSize}MB.`, {
        position: "top-center",
      });
      return false;
    }
    return true;
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile || !onValidate(selectedFile)) return;

    abortControllerRef.current = new AbortController();
    setProgress(0);

    try {
      const authParams = await authenticator();

      const response = await upload({
        file: selectedFile,
        fileName: selectedFile.name,
        folder,
        publicKey, // ✅ from config, not from auth
        token: authParams.token,
        signature: authParams.signature,
        expire: authParams.expire,
        onProgress: (event) => {
          // ✅ correct prop name
          setProgress(Math.round((event.loaded / event.total) * 100));
        },
        abortSignal: abortControllerRef.current.signal,
      });

      setFile({ filePath: response.filePath as string });
      onFileChange(response.filePath as string);
      toast.success(`${type} uploaded successfully!`, {
        position: "top-center",
      });
    } catch (error) {
      if (error instanceof ImageKitAbortError) {
        toast.error("Upload cancelled.", { position: "top-center" });
      } else if (error instanceof ImageKitInvalidRequestError) {
        toast.error("Invalid upload request.", { position: "top-center" });
      } else if (error instanceof ImageKitUploadNetworkError) {
        toast.error("Network error during upload.", { position: "top-center" });
      } else if (error instanceof ImageKitServerError) {
        toast.error("Server error during upload.", { position: "top-center" });
      } else {
        toast.error(`${type} upload failed.`, { position: "top-center" });
      }
    }
  };

  return (
    <ImageKitProvider urlEndpoint={urlEndpoint}>
      {" "}
      {/* ✅ no publicKey here */}
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={handleUpload}
      />
      <button
        className={cn("upload-btn", styles.button)}
        onClick={(e) => {
          e.preventDefault();
          fileInputRef.current?.click();
        }}
      >
        <NextImage
          src="/icons/upload.svg"
          alt="upload-icon"
          width={20}
          height={20}
          className="object-contain"
        />
        <p className={cn("text-base", styles.placeholder)}>{placeholder}</p>
        {file.filePath && (
          <p className={cn("upload-filename", styles.text)}>{file.filePath}</p>
        )}
      </button>
      {progress > 0 && progress < 100 && (
        <div className="w-full rounded-full bg-green-200">
          <div className="progress" style={{ width: `${progress}%` }}>
            {progress}%
          </div>
        </div>
      )}
      {file.filePath &&
        (type === "image" ? (
          <Image
            alt={file.filePath}
            src={file.filePath}
            urlEndpoint={urlEndpoint} // 👈 add this
            width={500}
            height={300}
          />
        ) : (
          <Video
            src={file.filePath}
            urlEndpoint={urlEndpoint} // 👈 add this
            controls={true}
            className="h-96 w-full rounded-xl"
          />
        ))}
    </ImageKitProvider>
  );
};

export default FileUpload;
