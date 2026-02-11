import { useEffect, useRef } from 'react';
import { ChatMessage } from './ChatMessage';
import { useChatStore } from '@/store/chatStore';
import { Sunrise, Dumbbell, Smile, Heart } from 'lucide-react';

export function ChatContainer() {
    const { messages, isLoading } = useChatStore();
    const scrollRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom on new messages
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, isLoading]);

    if (messages.length === 0) {
        return (
            <div className="flex-1 flex items-center justify-center p-8 overflow-hidden">

                <div className="text-center max-w-lg space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                    {/* Welcome Illustration */}
                    <div className="relative">
                        <div className="w-32 h-32 mx-auto rounded-full bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 flex items-center justify-center shadow-2xl shadow-emerald-500/25">
                            <span className="text-6xl">🌟</span>
                        </div>
                        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-background border border-border shadow-lg">
                            <span className="text-sm font-medium bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">
                                Always Positive!
                            </span>
                        </div>
                    </div>

                    {/* Welcome Text */}
                    <div className="space-y-3">
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground via-foreground/80 to-foreground bg-clip-text">
                            Hey there! I'm <span className="bg-gradient-to-r from-emerald-500 to-teal-500 bg-clip-text text-transparent">Sanket</span> 👋
                        </h1>
                        <p className="text-muted-foreground text-lg leading-relaxed">
                            Your enthusiastic companion who believes in positivity, early mornings,
                            staying healthy, and treating everyone equally. Let's chat!
                        </p>
                    </div>

                    {/* Feature Cards */}
                    <div className="grid grid-cols-2 gap-3 pt-4">
                        <FeatureCard
                            icon={<Sunrise className="h-5 w-5 text-orange-500" />}
                            title="Early Riser"
                            description="Wake up early, seize the day!"
                        />
                        <FeatureCard
                            icon={<Dumbbell className="h-5 w-5 text-blue-500" />}
                            title="Stay Fit"
                            description="Exercise daily for energy"
                        />
                        <FeatureCard
                            icon={<Smile className="h-5 w-5 text-yellow-500" />}
                            title="Think Positive"
                            description="Good vibes only!"
                        />
                        <FeatureCard
                            icon={<Heart className="h-5 w-5 text-red-500" />}
                            title="Treat Everyone Equal"
                            description="Kindness is key"
                        />
                    </div>

                    {/* Suggestions */}
                    <div className="pt-6 space-y-3">
                        <p className="text-sm text-muted-foreground">Try asking me:</p>
                        <div className="flex flex-wrap justify-center gap-2">
                            {[
                                "How can I stay motivated?",
                                "Tips for morning routine?",
                                "How to think positive?",
                            ].map((suggestion) => (
                                <button
                                    key={suggestion}
                                    className="px-4 py-2 rounded-full bg-accent/50 hover:bg-accent text-sm text-muted-foreground hover:text-foreground border border-border hover:border-primary/50 transition-all duration-300 hover:scale-105"
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 w-full min-h-0">
            <div className="h-full w-full overflow-y-auto px-4 custom-scrollbar">
                <div className="max-w-4xl mx-auto py-4">
                    {messages.map((message) => (
                        <ChatMessage
                            key={message.id}
                            content={message.content}
                            role={message.role}
                            timestamp={message.timestamp}
                            isError={message.isError}
                        />
                    ))}

                    {/* Loading Indicator */}
                    {isLoading && (
                        <ChatMessage
                            content=""
                            role="assistant"
                            timestamp={new Date()}
                            isLoading
                        />
                    )}

                    {/* Scroll anchor */}
                    <div ref={scrollRef} className="h-4" />
                </div>
            </div>
        </div>
    );
}

interface FeatureCardProps {
    icon: React.ReactNode;
    title: string;
    description: string;
}

function FeatureCard({ icon, title, description }: FeatureCardProps) {
    return (
        <div className="p-4 rounded-xl bg-card border border-border hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 group">
            <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-accent group-hover:scale-110 transition-transform duration-300">
                    {icon}
                </div>
                <div className="text-left">
                    <h3 className="font-semibold text-sm">{title}</h3>
                    <p className="text-xs text-muted-foreground">{description}</p>
                </div>
            </div>
        </div>
    );
}
