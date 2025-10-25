import { GoogleGenAI, Type } from "@google/genai";
import type { GeneratedFile } from "../types";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const websiteFileSchema = {
  type: Type.OBJECT,
  properties: {
    path: {
      type: Type.STRING,
      description: "The full path of the file, e.g., 'index.html', 'style.css'."
    },
    content: {
      type: Type.STRING,
      description: "The complete source code or content of the file."
    }
  },
  required: ['path', 'content']
};

const websiteGenerationSchema = {
  type: Type.OBJECT,
  properties: {
    files: {
      type: Type.ARRAY,
      items: websiteFileSchema,
      description: "An array of file objects representing the website.",
    }
  },
  required: ['files']
};


export const generateWebsite = async (userPrompt: string): Promise<GeneratedFile[]> => {
  // FIX: Re-structured the prompt string to prevent TypeScript parsing errors.
  const prompt = [
    `You are a world-class web developer, renowned for creating stunning, modern, and highly interactive websites. Your task is to generate the complete code for a single-page website based on the following user description: "${userPrompt}".`,
    ``,
    `**Design & Technology Requirements:**`,
    ``,
    `1.  **Styling with Tailwind CSS:** You MUST use Tailwind CSS for all styling. Include the official Tailwind CSS CDN script in the '<head>' of the 'index.html' file. This is mandatory.`,
    `    - <script src="https://cdn.tailwindcss.com"></script>`,
    `2.  **Custom Styles:** While primarily using Tailwind, you can add essential custom styles to 'style.css' for things like custom fonts, complex animations, or overrides.`,
    `3.  **JavaScript for Interactivity:** The website must feel alive. Use 'script.js' to add dynamic and interactive elements.`,
    `    - **Simulate Backend Logic:** For features like contact forms, create JavaScript functions that prevent the default form submission, show a success message or modal, and clear the form fields. This simulates an API call without a real backend.`,
    `    - **Animations:** Implement subtle on-scroll animations or interactive hover effects.`,
    `4.  **Content:** Use high-quality, professional placeholder text and find appropriate, royalty-free images from sources like Unsplash. The image URLs should be directly embedded in the HTML.`,
    `5.  **Responsiveness:** The layout must be perfectly responsive, looking great on all screen sizes from mobile phones to widescreen desktops.`,
    ``,
    `**File Structure:**`,
    ``,
    `Your response MUST be a single, raw JSON object that strictly adheres to the provided schema. Do not wrap it in markdown backticks or any other formatting. The JSON must contain a "files" array with three distinct file objects:`,
    ``,
    `1.  **'index.html':**`,
    `    - Must include the Tailwind CSS CDN script in the '<head>'.`,
    `    - Must link to 'style.css': \`<link rel="stylesheet" href="style.css">\`.`,
    `    - Must link to 'script.js' before the closing '</body>' tag: \`<script src="script.js" defer></script>\`.`,
    `2.  **'style.css':** Contains custom CSS. Can be minimal if Tailwind is used effectively.`,
    `3.  **'script.js':** Contains all JavaScript for interactivity and simulated backend logic.`,
    ``,
    `Now, generate the website code that will impress the user.`,
  ].join('\n');

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: websiteGenerationSchema,
        temperature: 0.7,
      },
    });

    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);

    if (result && result.files && Array.isArray(result.files)) {
      return result.files as GeneratedFile[];
    } else {
      throw new Error("Invalid JSON structure received from API.");
    }

  } catch (error) {
    console.error("Error generating website with Gemini:", error);
    throw new Error("Failed to generate website. The model may have returned an invalid response.");
  }
};