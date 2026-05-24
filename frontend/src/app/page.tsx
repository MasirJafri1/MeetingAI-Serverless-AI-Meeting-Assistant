"use client";

import { useState, ChangeEvent } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";

interface UploadResponse {
  success: boolean;
  meetingId?: string;
  message?: string;
}

export default function Home() {
  const router = useRouter();

  const [file, setFile] = useState<File | null>(null);

  const [loading, setLoading] = useState<boolean>(false);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const uploadFile = async (): Promise<void> => {
    if (!file) {
      alert("Please select a file");
      return;
    }

    try {
      setLoading(true);

      const reader = new FileReader();

      reader.readAsDataURL(file);

      reader.onload = async () => {
        try {
          const result = reader.result as string;

          const base64 = result.split(",")[1];

          const response = await axios.post<UploadResponse>(
            `${process.env.NEXT_PUBLIC_API_URL}/upload`,
            {
              file: base64,
              fileName: file.name,
            },
          );

          console.log(response.data);

          if (response.data.success && response.data.meetingId) {
            router.push(`/results/${response.data.meetingId}`);
          } else {
            alert(response.data.message || "Upload failed");
          }
        } catch (error) {
          console.error(error);

          alert("Something went wrong while uploading");
        } finally {
          setLoading(false);
        }
      };

      reader.onerror = () => {
        setLoading(false);

        alert("Failed to read file");
      };
    } catch (error) {
      console.error(error);

      setLoading(false);

      alert("Unexpected error occurred");
    }
  };

  return (
    <main className="p-10 flex flex-col gap-4">
      <h1 className="text-2xl font-bold">Meeting AI Upload</h1>

      <input type="file" onChange={handleFileChange} />

      <button
        onClick={uploadFile}
        disabled={loading}
        className="bg-black text-white px-4 py-2 rounded disabled:opacity-50"
      >
        {loading ? "Uploading..." : "Upload"}
      </button>
    </main>
  );
}
