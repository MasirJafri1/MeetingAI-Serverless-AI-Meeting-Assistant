"use client";

import axios from "axios";
import { useEffect, useState, use } from "react";

// 1. Define the structure of your API response data
interface MeetingData {
  summary: string;
  transcript: string;
}

// 2. Define the props interface for the Page component
interface ResultsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function ResultsPage({ params }: ResultsPageProps) {
  const { id } = use(params);
  const [loading, setLoading] = useState<boolean>(true);
  const [data, setData] = useState<MeetingData | null>(null);

  useEffect(() => {
    let isMounted = true;
    let timeoutId: NodeJS.Timeout;

    const fetchResults = async () => {
      try {
        const response = await axios.get<MeetingData>(
          `${process.env.NEXT_PUBLIC_API_URL}/results/${id}`,
        );

        if (isMounted) {
          setData(response.data);
          setLoading(false);
        }
      } catch (error) {
        // Only retry if the component hasn't unmounted to prevent memory leaks
        if (isMounted) {
          timeoutId = setTimeout(fetchResults, 3000);
        }
      }
    };

    fetchResults();

    // Clean up timeouts/effects on component unmount
    return () => {
      isMounted = false;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [id]);

  if (loading || !data) {
    return (
      <main className="p-10">
        <h1 className="text-3xl">Processing Meeting...</h1>
      </main>
    );
  }

  return (
    <main className="p-10">
      <h1 className="text-4xl mb-8">Meeting Summary</h1>

      <section className="mb-10">
        <h2 className="text-2xl mb-4">AI Summary</h2>
        <div className="border p-4 rounded-lg whitespace-pre-wrap">
          {data.summary}
        </div>
      </section>

      <section>
        <h2 className="text-2xl mb-4">Transcript</h2>
        <div className="border p-4 rounded-lg whitespace-pre-wrap">
          {data.transcript}
        </div>
      </section>
    </main>
  );
}
