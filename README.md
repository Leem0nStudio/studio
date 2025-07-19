
# Character Engine - Firebase Studio

This is a Next.js starter project for building a character generation application using AI.

## Getting Started

To get the application fully functional, you need to connect it to your own Firebase project.

### 1. Firebase Configuration

You will need to provide credentials for both the client-side Firebase SDK (for authentication, Firestore on the client) and the server-side Firebase Admin SDK (for server actions and administrative tasks).

**Create a `.env` file** in the root of your project by copying the `.env.example` file:

```bash
cp .env.example .env
```

Now, fill in the values in your new `.env` file by following the steps below.

#### Client-Side Credentials (NEXT_PUBLIC_...)

These keys allow the Next.js frontend to connect to your Firebase project.

1.  Go to your [Firebase Console](https://console.firebase.google.com/).
2.  Select your project.
3.  Click the gear icon (⚙️) next to "Project Overview" and select **Project settings**.
4.  In the "Your apps" card, select the web app you have registered. If you haven't registered one, click the `</>` (Web) icon to create one.
5.  In the "Firebase SDK snippet" section, choose **Config**.
6.  You will see a configuration object. Copy the corresponding values into your `.env` file for all variables starting with `NEXT_PUBLIC_FIREBASE_`.

#### Server-Side Credentials (Admin SDK)

These keys allow the backend (API Routes, Server Actions) to perform privileged actions.

1.  Go to your [Firebase Console](https://console.firebase.google.com/).
2.  Select your project.
3.  Click the gear icon and go to **Project settings**.
4.  Navigate to the **Service accounts** tab.
5.  Click **Generate new private key**. A JSON file will be downloaded.
6.  Open the JSON file and copy the following values into your `.env` file:
    *   `project_id` -> `FIREBASE_PROJECT_ID`
    *   `client_email` -> `FIREBASE_CLIENT_EMAIL`
    *   `private_key` -> `FIREBASE_PRIVATE_KEY` 
    
    **Important:** For the `FIREBASE_PRIVATE_KEY`, you must copy the entire key, including the `-----BEGIN PRIVATE KEY-----` and `-----END PRIVATE KEY-----` lines. You also **must** wrap the entire key in double quotes (`"`) in your `.env` file to handle the newline characters correctly.

    It should look like this in your `.env` file:
    ```
    FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nxxxxxxxxxxxxxxxxxxxxxxxxxx\nxxxxxxxxxxxxxxxxxxxxxxxxxx\n-----END PRIVATE KEY-----\n"
    ```

### 2. Running the Application

Once your `.env` file is configured, you can run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
