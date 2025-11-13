import React, { useState, useCallback } from 'react';
import { generateImageFromPrompt, generateVariations, upscaleImage, enhancePrompt, convertToBlackAndWhite, colorizeImage } from './services/geminiService';

// --- Helper Components & Icons (defined outside App to prevent re-creation on re-renders) ---

const MagicWandIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
  </svg>
);

const ImageIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);

const DownloadIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
    </svg>
);

const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const SparklesIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.293 2.293a1 1 0 010 1.414L11 15l-4 6h12l-4-6 2.293-2.293a1 1 0 011.414 0L19 9m-6 6l2-2" />
  </svg>
);

const VariationsIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
);

const UpscaleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-1v4m0 0h-4m4 0l-5-5M4 16v4m0 0h4m-4 0l5-5m11 1v-4m0 0h-4m4 0l-5 5" />
    </svg>
);

const BrainIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
    </svg>
);

const BWIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM4.332 8.027a6.012 6.012 0 011.912-2.706C6.512 5.73 6 7.5 6 9c0 1.5.512 3.27 1.244 3.679.537.29 1.166.49 1.756.662a5.986 5.986 0 01-1.742 2.646 6.002 6.002 0 01-5.89-5.969 6.001 6.001 0 012.97-5.023z" clipRule="evenodd" />
  </svg>
);

const ColorizeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
  </svg>
);

const Spinner = () => (
    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

interface PromptFormProps {
    prompt: string;
    setPrompt: (prompt: string) => void;
    onSubmit: (e: React.FormEvent) => void;
    isLoading: boolean;
    onEnhance: () => void;
    isEnhancing: boolean;
}

const PromptForm: React.FC<PromptFormProps> = ({ prompt, setPrompt, onSubmit, isLoading, onEnhance, isEnhancing }) => {
    return (
        <form onSubmit={onSubmit} className="w-full">
            <div className="relative">
                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="A majestic lion wearing a crown, photorealistic..."
                    className="w-full bg-slate-800 border border-slate-600 text-slate-100 rounded-lg p-4 pr-32 sm:pr-48 focus:ring-2 focus:ring-cyan-500 focus:outline-none resize-none transition-all duration-300 shadow-lg"
                    rows={3}
                    disabled={isLoading || isEnhancing}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            onSubmit(e);
                        }
                    }}
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    <button
                        type="button"
                        onClick={onEnhance}
                        disabled={isLoading || isEnhancing || !prompt.trim()}
                        className="bg-slate-700 hover:bg-slate-600 disabled:bg-slate-700/50 disabled:cursor-not-allowed text-white font-semibold rounded-lg p-3 flex items-center gap-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-slate-500"
                        aria-label="Enhance prompt"
                        title="Enhance prompt with AI"
                    >
                         {isEnhancing ? <Spinner /> : <BrainIcon />}
                    </button>
                    <button
                        type="submit"
                        disabled={isLoading || isEnhancing || !prompt.trim()}
                        className="bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-semibold rounded-lg px-3 py-3 sm:px-4 sm:py-3 flex items-center gap-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-cyan-500"
                        aria-label="Generate image"
                    >
                        {isLoading ? (
                            <Spinner />
                        ) : (
                            <>
                               <MagicWandIcon />
                               <span className="hidden sm:inline">Generate</span>
                            </>
                        )}
                    </button>
                 </div>
            </div>
        </form>
    );
};

interface ImageDisplayProps {
    mainImage: string | null;
    isLoading: boolean;
    isUpscaling: boolean;
    isConvertingToBW: boolean;
    isColorizing: boolean;
    prompt: string;
}

const ImageDisplay: React.FC<ImageDisplayProps> = ({ mainImage, isLoading, isUpscaling, isConvertingToBW, isColorizing, prompt }) => {
    return (
        <div className="w-full aspect-square bg-slate-800/50 rounded-lg flex items-center justify-center border-2 border-dashed border-slate-600 transition-all duration-300 overflow-hidden shadow-inner">
            {isLoading ? (
                <div className="flex flex-col items-center gap-4 text-slate-400">
                    <Spinner />
                    <p>Generating your masterpiece...</p>
                </div>
            ) : isUpscaling ? (
                <div className="flex flex-col items-center gap-4 text-slate-400">
                    <Spinner />
                    <p>Upscaling image to higher resolution...</p>
                </div>
            ) : isConvertingToBW ? (
                <div className="flex flex-col items-center gap-4 text-slate-400">
                    <Spinner />
                    <p>Converting to black & white...</p>
                </div>
            ) : isColorizing ? (
                 <div className="flex flex-col items-center gap-4 text-slate-400">
                    <Spinner />
                    <p>Colorizing image...</p>
                </div>
            ) : mainImage ? (
                <img src={mainImage} alt={prompt || 'Generated image'} className="w-full h-full object-cover" />
            ) : (
                <div className="text-center text-slate-500 p-8">
                    <ImageIcon />
                    <h3 className="mt-4 text-lg font-medium">Your generated image will appear here</h3>
                    <p className="text-sm mt-1">Enter a prompt below and let your imagination run wild.</p>
                </div>
            )}
        </div>
    );
};

interface HistoryItem {
    prompt: string;
    imageUrl: string;
}

interface PromptHistoryProps {
    history: HistoryItem[];
    onSelectPrompt: (prompt: string) => void;
    onDeleteItem: (index: number) => void;
    onSetReference: (item: HistoryItem) => void;
    disabled: boolean;
}

const PromptHistory: React.FC<PromptHistoryProps> = ({ history, onSelectPrompt, onDeleteItem, onSetReference, disabled }) => {
    if (history.length === 0) {
        return null;
    }

    return (
        <div className="w-full mb-4">
            <h3 className="text-sm font-semibold text-slate-400 mb-2 px-1">Recent Prompts</h3>
            <div className="max-h-32 overflow-y-auto flex flex-col gap-2 p-1 custom-scrollbar">
                {history.map((item, index) => (
                    <div 
                        key={`${index}-${item.prompt}`}
                        className="group relative bg-slate-700/50 rounded-lg flex items-center gap-3 p-1.5 w-full text-left"
                    >
                       <img 
                            src={item.imageUrl}
                            alt={item.prompt}
                            className={`w-10 h-10 rounded-md object-cover flex-shrink-0 transition-opacity ${disabled ? 'opacity-50' : 'cursor-pointer hover:opacity-80'}`}
                            onClick={() => !disabled && onSelectPrompt(item.prompt)}
                       />
                       <p 
                           className={`flex-grow text-slate-300 text-sm truncate pr-20 ${disabled ? 'opacity-50' : 'cursor-pointer'}`}
                           onClick={() => !disabled && onSelectPrompt(item.prompt)}
                       >
                           {item.prompt}
                       </p>
                        <button
                            onClick={() => !disabled && onSetReference(item)}
                            disabled={disabled}
                            className="absolute top-1/2 -translate-y-1/2 right-12 p-1.5 rounded-full bg-slate-800/50 text-slate-400 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-cyan-900/70 hover:text-cyan-200 disabled:opacity-0 transition-all duration-200"
                            aria-label="Use as reference"
                            title="Use as reference"
                       >
                           <SparklesIcon />
                       </button>
                       <button
                            onClick={(e) => {
                                e.stopPropagation();
                                if (!disabled) onDeleteItem(index);
                            }}
                            disabled={disabled}
                            className="absolute top-1/2 -translate-y-1/2 right-2 p-1.5 rounded-full bg-slate-800/50 text-slate-400 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-red-900/70 hover:text-red-200 disabled:opacity-0 transition-all duration-200"
                            aria-label="Delete prompt"
                       >
                           <TrashIcon />
                       </button>
                    </div>
                ))}
            </div>
        </div>
    );
};

interface ReferenceImageDisplayProps {
    item: HistoryItem;
    onClear: () => void;
    disabled: boolean;
}
    
const ReferenceImageDisplay: React.FC<ReferenceImageDisplayProps> = ({ item, onClear, disabled }) => (
    <div className="w-full mb-2">
        <div className="flex items-center justify-between bg-slate-700/50 rounded-lg p-2">
            <div className="flex items-center gap-3 overflow-hidden">
                <img src={item.imageUrl} alt="Reference image" className="w-10 h-10 rounded-md object-cover flex-shrink-0" />
                <div className="text-sm flex-grow overflow-hidden">
                    <p className="text-slate-400 font-semibold">Using as reference:</p>
                    <p className="text-slate-300 truncate">{item.prompt}</p>
                </div>
            </div>
            <button
                onClick={onClear}
                disabled={disabled}
                className="p-1.5 rounded-full text-slate-400 hover:bg-slate-600 hover:text-slate-100 disabled:opacity-50 flex-shrink-0 ml-2"
                aria-label="Clear reference image"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
    </div>
);

interface VariationsDisplayProps {
    variations: string[];
    onSelect: (index: number) => void;
    isLoading: boolean;
    count?: number;
}

const VariationsDisplay: React.FC<VariationsDisplayProps> = ({ variations, onSelect, isLoading, count = 3 }) => {
    if (variations.length === 0 && !isLoading) {
        return null;
    }

    return (
        <div className="w-full mt-4">
            <h3 className="text-sm font-semibold text-slate-400 mb-2 px-1">Variations</h3>
            <div className="grid grid-cols-3 gap-2">
                {isLoading ? (
                    Array.from({ length: count }).map((_, index) => (
                        <div key={index} className="aspect-square bg-slate-800/50 rounded-lg flex items-center justify-center border-2 border-dashed border-slate-600">
                            <Spinner />
                        </div>
                    ))
                ) : (
                    variations.map((src, index) => (
                        <img 
                            key={src} 
                            src={src} 
                            alt={`Variation ${index + 1}`}
                            onClick={() => onSelect(index)}
                            className="w-full h-full object-cover rounded-lg cursor-pointer hover:ring-2 hover:ring-cyan-500 transition-all" 
                        />
                    ))
                )}
            </div>
        </div>
    );
};


// --- Main App Component ---

export default function App() {
  const [prompt, setPrompt] = useState<string>('');
  const [mainImage, setMainImage] = useState<string | null>(null);
  const [variations, setVariations] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isGeneratingVariations, setIsGeneratingVariations] = useState<boolean>(false);
  const [isUpscaling, setIsUpscaling] = useState<boolean>(false);
  const [isEnhancingPrompt, setIsEnhancingPrompt] = useState<boolean>(false);
  const [isConvertingToBW, setIsConvertingToBW] = useState<boolean>(false);
  const [isColorizing, setIsColorizing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [promptHistory, setPromptHistory] = useState<HistoryItem[]>([]);
  const [referenceImage, setReferenceImage] = useState<HistoryItem | null>(null);
  const [lastSuccessfulPrompt, setLastSuccessfulPrompt] = useState<string>('');


  const handleGenerateImage = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt || isLoading) return;

    setIsLoading(true);
    setMainImage(null);
    setVariations([]);
    setError(null);

    try {
      const imageUrl = await generateImageFromPrompt(trimmedPrompt, referenceImage?.imageUrl);
      setMainImage(imageUrl);
      setLastSuccessfulPrompt(trimmedPrompt);
      setPromptHistory(prev => 
        [{ prompt: trimmedPrompt, imageUrl }, ...prev.filter(p => p.prompt !== trimmedPrompt)].slice(0, 15) // Limit to 15
      );
    } catch (err) {
        if (err instanceof Error) {
            setError(err.message);
        } else {
            setError('An unexpected error occurred.');
        }
    } finally {
      setIsLoading(false);
      setReferenceImage(null);
    }
  }, [prompt, isLoading, referenceImage]);

  const handleCreateVariations = useCallback(async () => {
    if (!mainImage || isLoading || isGeneratingVariations || isUpscaling || isConvertingToBW || isColorizing) return;

    setIsGeneratingVariations(true);
    setError(null);

    try {
        const newVariations = await generateVariations(lastSuccessfulPrompt, mainImage, 3);
        setVariations(newVariations);
    } catch (err) {
        if (err instanceof Error) {
            setError(err.message);
        } else {
            setError('An unexpected error occurred while generating variations.');
        }
    } finally {
        setIsGeneratingVariations(false);
    }
  }, [mainImage, lastSuccessfulPrompt, isLoading, isGeneratingVariations, isUpscaling, isConvertingToBW, isColorizing]);

  const handleUpscaleImage = useCallback(async () => {
    if (!mainImage || isLoading || isGeneratingVariations || isUpscaling || isConvertingToBW || isColorizing) return;
    
    setIsUpscaling(true);
    setError(null);
    
    try {
        const upscaledImageUrl = await upscaleImage(mainImage);
        setMainImage(upscaledImageUrl);

        // Update the image in history as well
        setPromptHistory(prev => {
            const newHistory = [...prev];
            const historyIndex = newHistory.findIndex(item => item.prompt === lastSuccessfulPrompt);
            if (historyIndex !== -1) {
                newHistory[historyIndex].imageUrl = upscaledImageUrl;
            }
            return newHistory;
        });

    } catch (err) {
        if (err instanceof Error) {
            setError(err.message);
        } else {
            setError('An unexpected error occurred while upscaling.');
        }
    } finally {
        setIsUpscaling(false);
    }
  }, [mainImage, lastSuccessfulPrompt, isLoading, isGeneratingVariations, isUpscaling, isConvertingToBW, isColorizing]);
  
  const handleConvertToBW = useCallback(async () => {
    if (!mainImage || isLoading || isGeneratingVariations || isUpscaling || isEnhancingPrompt || isColorizing || isConvertingToBW) return;
    
    setIsConvertingToBW(true);
    setError(null);
    
    try {
        const bwImageUrl = await convertToBlackAndWhite(mainImage);
        setMainImage(bwImageUrl);

        setPromptHistory(prev => {
            const newHistory = [...prev];
            const historyIndex = newHistory.findIndex(item => item.prompt === lastSuccessfulPrompt);
            if (historyIndex !== -1) {
                newHistory[historyIndex].imageUrl = bwImageUrl;
            }
            return newHistory;
        });

    } catch (err) {
        if (err instanceof Error) {
            setError(err.message);
        } else {
            setError('An unexpected error occurred while converting the image.');
        }
    } finally {
        setIsConvertingToBW(false);
    }
  }, [mainImage, lastSuccessfulPrompt, isLoading, isGeneratingVariations, isUpscaling, isEnhancingPrompt, isColorizing, isConvertingToBW]);

  const handleColorize = useCallback(async () => {
      if (!mainImage || isLoading || isGeneratingVariations || isUpscaling || isEnhancingPrompt || isConvertingToBW || isColorizing) return;
      
      setIsColorizing(true);
      setError(null);
      
      try {
          const colorizedImageUrl = await colorizeImage(mainImage);
          setMainImage(colorizedImageUrl);

          setPromptHistory(prev => {
              const newHistory = [...prev];
              const historyIndex = newHistory.findIndex(item => item.prompt === lastSuccessfulPrompt);
              if (historyIndex !== -1) {
                  newHistory[historyIndex].imageUrl = colorizedImageUrl;
              }
              return newHistory;
          });

      } catch (err) {
          if (err instanceof Error) {
              setError(err.message);
          } else {
              setError('An unexpected error occurred while colorizing the image.');
          }
      } finally {
          setIsColorizing(false);
      }
  }, [mainImage, lastSuccessfulPrompt, isLoading, isGeneratingVariations, isUpscaling, isEnhancingPrompt, isConvertingToBW, isColorizing]);

  const handleEnhancePrompt = useCallback(async () => {
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt || isLoading || isEnhancingPrompt) return;

    setIsEnhancingPrompt(true);
    setError(null);

    try {
        const enhanced = await enhancePrompt(trimmedPrompt);
        setPrompt(enhanced);
    } catch (err) {
        if (err instanceof Error) {
            setError(err.message);
        } else {
            setError('An unexpected error occurred while enhancing the prompt.');
        }
    } finally {
        setIsEnhancingPrompt(false);
    }
  }, [prompt, isLoading, isEnhancingPrompt]);

  const handleSelectVariation = useCallback((selectedIndex: number) => {
    if (!mainImage) return;
    const selectedVariation = variations[selectedIndex];
    
    setMainImage(selectedVariation);
    setVariations(prev => {
        const newVariations = [...prev];
        newVariations[selectedIndex] = mainImage;
        return newVariations;
    });
  }, [mainImage, variations]);

  const handleDeleteHistoryItem = useCallback((indexToDelete: number) => {
    setPromptHistory(prev => prev.filter((_, index) => index !== indexToDelete));
  }, []);
  
  const handleSetReference = useCallback((item: HistoryItem) => {
    setReferenceImage(item);
    setPrompt(item.prompt); 
  }, []);

  const handleClearReference = useCallback(() => {
    setReferenceImage(null);
  }, []);

  const handleDownloadImage = useCallback(() => {
    if (!mainImage) return;

    const link = document.createElement('a');
    link.href = mainImage;
    
    const sanitizedPrompt = lastSuccessfulPrompt
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .slice(0, 50);

    const filename = sanitizedPrompt || 'creative-image';
    link.download = `${filename}.jpeg`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [mainImage, lastSuccessfulPrompt]);

  const anyLoading = isLoading || isGeneratingVariations || isUpscaling || isEnhancingPrompt || isConvertingToBW || isColorizing;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center">
        <main className="w-full max-w-2xl flex flex-col items-center gap-6 flex-grow p-4 sm:p-6 lg:p-8">
            <header className="text-center w-full">
                <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-indigo-500">
                    Creative Image Assistant
                </h1>
                <p className="mt-3 text-lg text-slate-400">
                    Powered by Gemini. Describe any image you can imagine.
                </p>
            </header>

            <ImageDisplay 
                mainImage={mainImage} 
                isLoading={isLoading} 
                isUpscaling={isUpscaling} 
                isConvertingToBW={isConvertingToBW}
                isColorizing={isColorizing}
                prompt={prompt} 
            />
            
            {mainImage && !isLoading && (
                 <div className="w-full flex justify-center gap-4 flex-wrap">
                    <button
                       onClick={handleDownloadImage}
                       disabled={anyLoading}
                       className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg px-5 py-3 flex items-center gap-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-indigo-500 shadow-lg disabled:bg-slate-800 disabled:cursor-not-allowed"
                       aria-label="Download generated image"
                   >
                       <DownloadIcon />
                       <span>Download</span>
                   </button>
                    <button
                       onClick={handleConvertToBW}
                       disabled={anyLoading}
                       className="bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg px-5 py-3 flex items-center gap-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-slate-500 shadow-lg disabled:bg-slate-800 disabled:cursor-not-allowed"
                       aria-label="Convert to Black and White"
                   >
                       {isConvertingToBW ? <Spinner /> : <BWIcon />}
                       <span>{isConvertingToBW ? 'Converting...' : 'B&W'}</span>
                   </button>
                    <button
                       onClick={handleColorize}
                       disabled={anyLoading}
                       className="bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg px-5 py-3 flex items-center gap-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-slate-500 shadow-lg disabled:bg-slate-800 disabled:cursor-not-allowed"
                       aria-label="Colorize Image"
                   >
                       {isColorizing ? <Spinner /> : <ColorizeIcon />}
                       <span>{isColorizing ? 'Colorizing...' : 'Colorize'}</span>
                   </button>
                    <button
                       onClick={handleUpscaleImage}
                       disabled={anyLoading}
                       className="bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg px-5 py-3 flex items-center gap-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-slate-500 shadow-lg disabled:bg-slate-800 disabled:cursor-not-allowed"
                       aria-label="Upscale image"
                   >
                       {isUpscaling ? <Spinner /> : <UpscaleIcon />}
                       <span>{isUpscaling ? 'Upscaling...' : 'Upscale'}</span>
                   </button>
                   <button
                       onClick={handleCreateVariations}
                       disabled={anyLoading}
                       className="bg-slate-700 hover:bg-slate-600 text-white font-semibold rounded-lg px-5 py-3 flex items-center gap-2 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-slate-500 shadow-lg disabled:bg-slate-800 disabled:cursor-not-allowed"
                       aria-label="Create image variations"
                   >
                       {isGeneratingVariations ? <Spinner /> : <VariationsIcon />}
                       <span>{isGeneratingVariations ? 'Generating...' : 'Variations'}</span>
                   </button>
               </div>
            )}

            {error && (
                <div className="w-full bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg text-center" role="alert">
                    <p className="font-bold">Generation Failed</p>
                    <p className="text-sm">{error}</p>
                </div>
            )}
            
            <VariationsDisplay
                variations={variations}
                onSelect={handleSelectVariation}
                isLoading={isGeneratingVariations}
                count={3}
            />
        </main>
        
        <footer className="w-full max-w-2xl sticky bottom-0 bg-slate-900/80 backdrop-blur-sm rounded-t-xl shadow-[0_-10px_25px_-5px_rgba(0,0,0,0.2)]">
            <div className="p-4">
                {referenceImage && (
                    <ReferenceImageDisplay 
                        item={referenceImage} 
                        onClear={handleClearReference} 
                        disabled={anyLoading}
                    />
                )}
                <PromptHistory
                    history={promptHistory}
                    onSelectPrompt={setPrompt}
                    onDeleteItem={handleDeleteHistoryItem}
                    onSetReference={handleSetReference}
                    disabled={anyLoading}
                />
                <PromptForm
                    prompt={prompt}
                    setPrompt={setPrompt}
                    onSubmit={handleGenerateImage}
                    isLoading={isLoading}
                    onEnhance={handleEnhancePrompt}
                    isEnhancing={isEnhancingPrompt}
                />
            </div>
        </footer>
    </div>
  );
}