import ReactMarkdown from "react-markdown";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, Check, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ResultDisplayProps {
  result: string;
  isLoading: boolean;
  title?: string;
}

export function ResultDisplay({ result, isLoading, title = "Result" }: ResultDisplayProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy. Please try again.");
    }
  };

  if (!result && !isLoading) {
    return null;
  }

  return (
    <Card className="animate-fade-in">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
          {title}
        </CardTitle>
        {result && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleCopy}
            className="gap-2"
            aria-label={copied ? "Copied" : "Copy to clipboard"}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-success" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy
              </>
            )}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <div
          className={cn(
            "prose prose-sm max-w-none dark:prose-invert",
            "prose-headings:text-foreground prose-p:text-foreground",
            "prose-strong:text-foreground prose-li:text-foreground",
            "[&_strong]:font-semibold",
            isLoading && !result && "min-h-[100px] flex items-center justify-center"
          )}
        >
          {isLoading && !result ? (
            <div className="flex items-center gap-3 text-muted-foreground">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Analyzing your text...</span>
            </div>
          ) : (
            <ReactMarkdown>{result}</ReactMarkdown>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
