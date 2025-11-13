import { GoogleGenAI, Modality } from "@google/genai";

function dataUrlToInlineData(dataUrl: string) {
    const [header, data] = dataUrl.split(',');
    const mimeType = header.match(/:(.*?);/)?.[1] || 'image/jpeg';
    return { mimeType, data };
}

export async function generateImageFromPrompt(prompt: string, referenceImageUrl?: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
      if (referenceImageUrl) {
          const { mimeType, data } = dataUrlToInlineData(referenceImageUrl);
          const imagePart = {
              inlineData: { mimeType, data },
          };
          const textPart = { text: prompt };

          const response = await ai.models.generateContent({
              model: 'gemini-2.5-flash-image',
              contents: { parts: [imagePart, textPart] },
              config: {
                  responseModalities: [Modality.IMAGE],
              },
          });
          
          const parts = response.candidates?.[0]?.content?.parts;
          if (parts) {
              for (const part of parts) {
                  if (part.inlineData) {
                      const base64ImageBytes: string = part.inlineData.data;
                      const responseMimeType = part.inlineData.mimeType;
                      return `data:${responseMimeType};base64,${base64ImageBytes}`;
                  }
              }
          }
          throw new Error("The API returned a successful response but with no images. Please try a different prompt.");

      } else {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/jpeg',
              aspectRatio: '1:1',
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
          const base64ImageBytes: string = response.generatedImages[0].image.imageBytes;
          return `data:image/jpeg;base64,${base64ImageBytes}`;
        } else {
          throw new Error("The API returned a successful response but with no images. Please try a different prompt.");
        }
    }
  } catch (error) {
    console.error("Error generating image:", error);

    let userFriendlyError = "An unknown error occurred while generating the image. Please check the console for details.";

    if (error instanceof Error) {
        const errorMessage = error.message.toLowerCase();
        
        if (errorMessage.includes('api key not valid')) {
            userFriendlyError = 'The provided API Key is invalid. Please ensure it is configured correctly.';
        } else if (errorMessage.includes('prompt was blocked') || errorMessage.includes('safety policy')) {
            userFriendlyError = 'Your prompt was blocked due to safety settings. Please modify your prompt and try again.';
        } else if (errorMessage.includes('quota')) {
             userFriendlyError = 'You have exceeded your API quota. Please check your billing account or try again later.';
        } else if (errorMessage.includes('429')) { 
             userFriendlyError = 'Too many requests sent. Please wait a moment before trying again.';
        } else if (errorMessage.includes('500') || errorMessage.includes('503') || errorMessage.includes('internal error')) {
            userFriendlyError = 'The image generation service is currently unavailable. Please try again later.';
        } else {
            userFriendlyError = `An error occurred: ${error.message}`;
        }
    }
    
    throw new Error(userFriendlyError);
  }
}

export async function generateVariations(prompt: string, referenceImageUrl: string, count: number = 3): Promise<string[]> {
    const generationPromises = Array.from({ length: count }, () => 
        generateImageFromPrompt(prompt, referenceImageUrl)
    );

    try {
        const results = await Promise.all(generationPromises);
        return results;
    } catch (error) {
        console.error("Error generating variations:", error);
        if (error instanceof Error) {
            // The error from generateImageFromPrompt is already user-friendly
            throw new Error(error.message);
        }
        throw new Error("An unknown error occurred while generating variations.");
    }
}

export async function upscaleImage(imageUrl: string): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    try {
        const { mimeType, data } = dataUrlToInlineData(imageUrl);
        const imagePart = {
            inlineData: { mimeType, data },
        };
        const textPart = { text: "Upscale this image, enhancing its resolution and details to 4K quality without changing the content." };
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: [imagePart, textPart] },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });
        
        const parts = response.candidates?.[0]?.content?.parts;
        if (parts) {
            for (const part of parts) {
                if (part.inlineData) {
                    const base64ImageBytes: string = part.inlineData.data;
                    const responseMimeType = part.inlineData.mimeType;
                    return `data:${responseMimeType};base64,${base64ImageBytes}`;
                }
            }
        }
        throw new Error("The API returned a successful response but with no upscaled image.");
    } catch (error) {
        console.error("Error upscaling image:", error);
        if (error instanceof Error && error.message.toLowerCase().includes('prompt was blocked')) {
             throw new Error('The image could not be upscaled due to safety filters.');
        }
        throw new Error("An error occurred while upscaling the image. Please try again later.");
    }
}

export async function convertToBlackAndWhite(imageUrl: string): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    try {
        const { mimeType, data } = dataUrlToInlineData(imageUrl);
        const imagePart = {
            inlineData: { mimeType, data },
        };
        const textPart = { text: "Convert this image to a high-contrast black and white photograph. Do not change the subject or composition." };
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: [imagePart, textPart] },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });
        
        const parts = response.candidates?.[0]?.content?.parts;
        if (parts) {
            for (const part of parts) {
                if (part.inlineData) {
                    const base64ImageBytes: string = part.inlineData.data;
                    const responseMimeType = part.inlineData.mimeType;
                    return `data:${responseMimeType};base64,${base64ImageBytes}`;
                }
            }
        }
        throw new Error("The API returned a successful response but with no edited image.");
    } catch (error) {
        console.error("Error converting to B&W:", error);
        if (error instanceof Error && error.message.toLowerCase().includes('prompt was blocked')) {
             throw new Error('The image could not be converted due to safety filters.');
        }
        throw new Error("An error occurred while converting the image to black and white.");
    }
}

export async function colorizeImage(imageUrl: string): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    try {
        const { mimeType, data } = dataUrlToInlineData(imageUrl);
        const imagePart = {
            inlineData: { mimeType, data },
        };
        const textPart = { text: "Colorize this black and white image with realistic, natural, and vibrant colors. Restore the original colors if it was previously a color image." };
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: { parts: [imagePart, textPart] },
            config: {
                responseModalities: [Modality.IMAGE],
            },
        });
        
        const parts = response.candidates?.[0]?.content?.parts;
        if (parts) {
            for (const part of parts) {
                if (part.inlineData) {
                    const base64ImageBytes: string = part.inlineData.data;
                    const responseMimeType = part.inlineData.mimeType;
                    return `data:${responseMimeType};base64,${base64ImageBytes}`;
                }
            }
        }
        throw new Error("The API returned a successful response but with no colorized image.");
    } catch (error) {
        console.error("Error colorizing image:", error);
        if (error instanceof Error && error.message.toLowerCase().includes('prompt was blocked')) {
             throw new Error('The image could not be colorized due to safety filters.');
        }
        throw new Error("An error occurred while colorizing the image.");
    }
}

export async function enhancePrompt(prompt: string): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `The user wants to generate an image. Please enhance this prompt to make it more descriptive and visually rich for an AI image generator: "${prompt}"`,
            config: {
                systemInstruction: "You are an expert prompt engineer for AI image generation. Your task is to take a user's idea and expand it into a detailed, descriptive prompt. The new prompt should be creative and suggest details like style (e.g., photorealistic, oil painting), lighting (e.g., cinematic), composition, and mood. Only return the enhanced prompt text, without any introductory phrases like 'Here is the enhanced prompt:' or explanations.",
                temperature: 0.8,
            }
        });
        
        const enhancedPrompt = response.text.trim();
        if (!enhancedPrompt) {
            throw new Error("The model returned an empty enhanced prompt.");
        }
        return enhancedPrompt;

    } catch (error) {
        console.error("Error enhancing prompt:", error);
        let userFriendlyError = "An error occurred while enhancing the prompt. Please try again.";
        if (error instanceof Error) {
            const errorMessage = error.message.toLowerCase();
            if (errorMessage.includes('api key not valid')) {
                userFriendlyError = 'The provided API Key is invalid. Please ensure it is configured correctly.';
            } else if (errorMessage.includes('prompt was blocked') || errorMessage.includes('safety policy')) {
                userFriendlyError = 'Your prompt could not be enhanced due to safety settings. Please modify it and try again.';
            } else if (errorMessage.includes('quota')) {
                 userFriendlyError = 'You have exceeded your API quota for prompt enhancement.';
            }
        }
        throw new Error(userFriendlyError);
    }
}