import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    // 1. Verify GEMINI_API_KEY environment variable exists
    // (We reuse the env var name to avoid breaking existing configurations)
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("Backend Error: GEMINI_API_KEY environment variable is missing on the server.");
      return NextResponse.json(
        { error: "Unable to generate suggestions right now. Please try again later." },
        { status: 500 }
      );
    }

    // 2. Safely parse and validate the incoming request body
    let data;
    try {
      data = await request.json();
    } catch (parseError) {
      console.error("Backend Error: Failed to parse request body as JSON:", parseError);
      return NextResponse.json(
        { error: "Unable to generate suggestions right now. Please try again later." },
        { status: 400 }
      );
    }

    // Validate body structure
    if (!data || typeof data !== "object") {
      console.error("Backend Error: Request body is null or not an object.");
      return NextResponse.json(
        { error: "Please enter a construction material." },
        { status: 400 }
      );
    }

    const { material } = data;

    // 3. Validate input parameters
    // Check if material parameter is missing or not a string
    if (material === undefined || material === null || typeof material !== "string") {
      console.error("Backend Error: Material parameter is missing or has incorrect type.");
      return NextResponse.json(
        { error: "Please enter a construction material." },
        { status: 400 }
      );
    }

    const trimmedMaterial = material.trim();

    // Check if material is empty or only whitespace
    if (trimmedMaterial === "") {
      console.error("Backend Error: Material name is empty or contains only spaces.");
      return NextResponse.json(
        { error: "Please enter a construction material." },
        { status: 400 }
      );
    }

    // Check if material name is too short (less than 2 characters)
    if (trimmedMaterial.length < 2) {
      console.error(`Backend Error: Material name "${trimmedMaterial}" is too short (${trimmedMaterial.length} chars).`);
      return NextResponse.json(
        { error: "Material name is too short." },
        { status: 400 }
      );
    }

    // Check if material name is too long (greater than 100 characters)
    if (trimmedMaterial.length > 100) {
      console.error(`Backend Error: Material name exceeds maximum length (${trimmedMaterial.length} chars).`);
      return NextResponse.json(
        { error: "Material name is too long." },
        { status: 400 }
      );
    }

    // 4. Call Ollama Cloud API safely inside a nested try/catch
    let resultText;
    try {
      // Prepare a context-aware prompt tailored to Kanpur home buyers
      const prompt = `List 3 things a first-time homeowner in Kanpur should check before buying ${trimmedMaterial}. Keep the answer simple and practical. Return only 3 numbered points.`;

      // Call Ollama Cloud API using the native fetch
      const apiResponse = await fetch("https://ollama.com/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "gemma3:12b",
          prompt: prompt,
          stream: false,
        }),
      });
      
      // Check for non-OK response status (e.g., 403 Forbidden, 503 Overloaded)
      if (!apiResponse.ok) {
        const errorBody = await apiResponse.text();
        throw new Error(`Ollama Cloud API responded with status ${apiResponse.status}: ${errorBody}`);
      }

      const responseData = await apiResponse.json();
      
      if (!responseData || !responseData.response) {
        throw new Error("Invalid or empty response received from Ollama Cloud API.");
      }
      
      resultText = responseData.response;
    } catch (apiError) {
      console.error("Backend Error: Ollama Cloud API call failed:", apiError);
      return NextResponse.json(
        { error: "Unable to generate suggestions right now. Please try again later." },
        { status: 500 }
      );
    }

    // 5. Return success and generated text
    return NextResponse.json({ success: true, text: resultText });

  } catch (unexpectedError) {
    // Catch-all to prevent server crash
    console.error("Backend Error: Unexpected server exception:", unexpectedError);
    return NextResponse.json(
      { error: "Unable to generate suggestions right now. Please try again later." },
      { status: 500 }
    );
  }
}
