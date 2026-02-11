import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { Bot, User, Sparkles } from 'lucide-react';

interface ChatMessageProps {
    content: string;
    role: 'user' | 'assistant';
    timestamp: Date;
    isError?: boolean;
    isLoading?: boolean;
}

export function ChatMessage({ content, role, timestamp, isError, isLoading }: ChatMessageProps) {
    const isUser = role === 'user';

    return (
        <div
            className={cn(
                'group flex gap-4 px-4 py-6 transition-all duration-300 hover:bg-accent/30',
                isUser ? 'flex-row-reverse' : 'flex-row'
            )}
        >
            {/* Avatar */}
            <Avatar className={cn(
                'h-10 w-10 shrink-0 ring-2 ring-offset-2 ring-offset-background transition-all duration-300',
                isUser
                    ? 'ring-primary bg-gradient-to-br from-primary to-primary/80'
                    : 'ring-emerald-500 bg-gradient-to-br from-emerald-500 to-teal-500'
            )}>
                <AvatarImage src={isUser ? undefined : undefined} />
                <AvatarFallback className={cn(
                    'text-white font-semibold',
                    isUser ? 'bg-transparent' : 'bg-transparent'
                )}>
                    {isUser ? <User className="h-5 w-5" /> : <Bot className="h-5 w-5" />}
                </AvatarFallback>
            </Avatar>

            {/* Message Content */}
            <div className={cn(
                'flex flex-col gap-1 max-w-[75%]',
                isUser ? 'items-end' : 'items-start'
            )}>
                {/* Name & Time */}
                <div className={cn(
                    'flex items-center gap-2 text-xs text-muted-foreground',
                    isUser ? 'flex-row-reverse' : 'flex-row'
                )}>
                    <span className="font-medium">
                        {isUser ? 'You' : (
                            <span className="flex items-center gap-1">
                                Sanket <Sparkles className="h-3 w-3 text-yellow-500" />
                            </span>
                        )}
                    </span>
                    <span className="opacity-60">
                        {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                </div>

                {/* Message Bubble */}
                <div
                    className={cn(
                        'relative rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm transition-all duration-300',
                        isUser
                            ? 'bg-primary text-primary-foreground rounded-tr-md'
                            : 'bg-card border border-border rounded-tl-md',
                        isError && 'bg-destructive/10 border-destructive/30 text-destructive',
                        isLoading && 'animate-pulse'
                    )}
                >
                    {isLoading ? (
                        <div className="flex items-center gap-2">
                            <div className="flex gap-1">
                                <span className="h-2 w-2 rounded-full bg-current animate-bounce [animation-delay:-0.3s]" />
                                <span className="h-2 w-2 rounded-full bg-current animate-bounce [animation-delay:-0.15s]" />
                                <span className="h-2 w-2 rounded-full bg-current animate-bounce" />
                            </div>
                            <span className="text-muted-foreground">Thinking positively...</span>
                        </div>
                    ) : (
                        <p className="whitespace-pre-wrap break-words">{content}</p>
                    )}
                </div>
            </div>
        </div>
    );
}
