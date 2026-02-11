import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Loader2, Sparkles } from 'lucide-react';
import { useChatStore } from '@/store/chatStore';
import { useSendMessage } from '@/hooks/useChat';
import { cn } from '@/lib/utils';

export function ChatInput() {
    const [message, setMessage] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);
    const { isLoading, currentConversationId, addMessage } = useChatStore();
    const sendMessage = useSendMessage();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!message.trim() || isLoading) return;

        const userMessage = message.trim();
        setMessage('');

        // Add user message immediately
        addMessage({
            id: `user-${Date.now()}`,
            content: userMessage,
            role: 'user',
            timestamp: new Date(),
        });

        // Send to API
        sendMessage.mutate({
            message: userMessage,
            conversation_id: currentConversationId || undefined,
        });
    };

    // Focus input on mount
    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    return (
        <div className="border-t border-border bg-background/80 backdrop-blur-xl p-4">
            <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
                <div className="relative flex items-center gap-2">
                    {/* Animated Gradient Border */}
                    <div className="relative flex-1 group">
                        <div className={cn(
                            'absolute -inset-0.5 rounded-xl bg-gradient-to-r from-primary via-purple-500 to-pink-500 opacity-0 blur transition-all duration-500',
                            'group-focus-within:opacity-70 group-hover:opacity-30'
                        )} />
                        <Input
                            ref={inputRef}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            placeholder="Ask me anything! I'm always ready to help 💪"
                            disabled={isLoading}
                            className={cn(
                                'relative h-14 rounded-xl border-2 border-border bg-background px-5 text-base',
                                'placeholder:text-muted-foreground/60',
                                'focus:border-primary focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0',
                                'transition-all duration-300'
                            )}
                        />
                    </div>

                    {/* Send Button */}
                    <Button
                        type="submit"
                        size="lg"
                        disabled={!message.trim() || isLoading}
                        className={cn(
                            'h-14 w-14 rounded-xl shrink-0',
                            'bg-gradient-to-r from-primary to-primary/80',
                            'hover:from-primary/90 hover:to-primary/70',
                            'shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30',
                            'transition-all duration-300 hover:scale-105 active:scale-95',
                            'disabled:opacity-50 disabled:hover:scale-100 disabled:shadow-none'
                        )}
                    >
                        {isLoading ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                            <Send className="h-5 w-5" />
                        )}
                    </Button>
                </div>

                {/* Powered by indicator */}
                <div className="flex items-center justify-center gap-1.5 mt-3 text-xs text-muted-foreground/60">
                    <Sparkles className="h-3 w-3" />
                    <span>Powered by Sanket's positive energy</span>
                    <Sparkles className="h-3 w-3" />
                </div>
            </form>
        </div>
    );
}
