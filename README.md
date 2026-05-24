# Meeting.AI: Serverless AI Meeting Assistant

An end-to-end, event-driven serverless application that automates meeting transcription and summary generation. It features a modern **Next.js** frontend and a completely serverless AWS backend utilizing **API Gateway, AWS Lambda, and S3** event notifications.

---

## 🏗️ Architecture & Data Flow

The system uses an asynchronous, event-driven architectural pattern to process large audio/video files efficiently.

```mermaid
sequenceDiagram
    autonumber
    actor User as Client (Next.js)
    participant API as API Gateway (meeting-ai-api)
    participant UL as Upload Lambda
    participant BucketU as S3 (meeting-ai-uploads)
    participant TL as Transcription Lambda
    participant BucketT as S3 (meeting-ai-transcripts)
    participant SL as Summary Lambda
    participant BucketS as S3 (meeting-ai-summaries)
    participant RL as Results Lambda

    User->>API: POST /upload (Get Presigned URL / Upload file)
    API->>UL: Invokes Upload Lambda
    UL-->>User: Returns Upload URL / metadata
    User->>BucketU: Uploads audio/video file
    BucketU->>TL: S3 ObjectCreated Event (Trigger)
    TL->>BucketT: Stores text transcript
    BucketT->>SL: S3 ObjectCreated Event (Trigger)
    SL->>BucketS: Stores AI generated summary
    
    loop Polling every 3s
        User->>API: GET /results/{id}
        API->>RL: Invokes Results Lambda
        RL->>BucketS: Fetch summary (if ready)
        RL->>BucketT: Fetch transcript (if ready)
        RL-->>User: Returns { summary, transcript }
    end
```

---

## 🛠️ Tech Stack & AWS Services

### Frontend
- **Framework**: Next.js 15 (App Router, Client Components)
- **Styling**: Vanilla CSS / Tailwind
- **HTTP Client**: Axios (with polling logic for background results)

### Backend (Serverless AWS)
- **AWS S3**: Three-bucket processing pipeline:
  - `meeting-ai-uploads`: Storage for raw meeting audio/video recordings.
  - `meeting-ai-transcripts`: Storage for generated transcription text.
  - `meeting-ai-summaries`: Storage for AI-generated summaries.
- **AWS Lambda**:
  - `meeting-ai-upload-lambda`: Generates presigned URLs or handles raw uploads.
  - `meeting-ai-transcription-lambda`: Triggered on raw file upload to transcribe audio using transcription services.
  - `meeting-ai-summary-lambda`: Triggered on transcript upload to summarize text using GenAI/LLM services.
  - `meeting-ai-results-lambda`: Retrieves transcript and summary from their respective buckets.
- **Amazon API Gateway**:
  - Exposes REST endpoints (`POST /upload` and `GET /results/{id}`).

---

## 📂 Project Structure

```directory
meeting-ai/
├── frontend/                   # Next.js App Router Frontend
│   ├── src/app/
│   │   ├── results/[id]/       # Dynamic results page (polls & shows summary/transcript)
│   │   └── ...
│   └── package.json
└── lambdas/                    # Node.js AWS Lambda Functions
    ├── results-lambda/         # Reads transcription and summary from S3
    ├── summary-lambda/         # Listens to transcripts bucket & summarizes content
    ├── transcription-lambda/   # Listens to uploads bucket & transcribes audio
    └── upload-lambda/          # Handles S3 upload presets and metadata
```

---

## 🚀 Getting Started

### Prerequisites
- AWS CLI configured with active credentials
- Node.js (v18.x or above)

### 1. Backend Lambda Functions
For each directory in `lambdas/`:
1. Navigate to the directory:
   ```bash
   cd lambdas/<lambda-name>
   ```
2. Install local dependencies:
   ```bash
   npm install
   ```
3. Set up your `.env` configuration file (already excluded in Git).
4. Bundle and upload the code to your AWS Lambda functions:
   ```bash
   # Zip files
   zip -r function.zip src/ node_modules/ package.json
   ```

### 2. Frontend Application
1. Navigate to `frontend/`:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Add a `.env.local` containing the API endpoint:
   ```env
   NEXT_PUBLIC_API_URL=https://<api-gateway-id>.execute-api.<region>.amazonaws.com/default
   ```
4. Run the local development server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000) to upload your recordings and view the results.

---

## 🛡️ License
Distributed under the MIT License. See `LICENSE` for more information.
