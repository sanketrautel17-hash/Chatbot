import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger
} from '@/components/ui/tooltip';
import { useChatStore } from '@/store/chatStore';
import { useConversations, useDeleteConversation } from '@/hooks/useChat';
import { cn } from '@/lib/utils';
import {
    MessageSquarePlus,
    MessageSquare,
    Trash2,
    ChevronLeft,
    Sparkles,
    Sun,
    Moon
} from 'lucide-react';
import { useEffect, useState } from 'react';

export function Sidebar() {
    const {
        isSidebarOpen,
        toggleSidebar,
        currentConversationId,
        setCurrentConversationId,
        clearMessages,
        loadConversationMessages
    } = useChatStore();

    const { data: conversationsData, isLoading } = useConversations();
    const deleteConversation = useDeleteConversation();
    const [isDark, setIsDark] = useState(true);

    // Toggle dark mode
    useEffect(() => {
        document.documentElement.classList.toggle('dark', isDark);
    }, [isDark]);

    const conversations = conversationsData?.conversations || {};
    const conversationList = Object.entries(conversations).map(([id, conv]) => ({
        id,
        ...conv,
    }));

    const handleNewChat = () => {
        clearMessages();
    };

    const handleSelectConversation = (convId: string, messages: any[]) => {
        setCurrentConversationId(convId);
        loadConversationMessages(messages);
    };

    const handleDeleteConversation = (e: React.MouseEvent, convId: string) => {
        e.stopPropagation();
        deleteConversation.mutate(convId);
    };

    return (
        <>
            {/* Sidebar */}
            <div
                className={cn(
                    'h-full bg-card/50 backdrop-blur-xl border-r border-border flex flex-col transition-all duration-300 ease-in-out',
                    isSidebarOpen ? 'w-72' : 'w-0 overflow-hidden border-r-0'
                )}
            >
                {/* Header */}
                <div className="p-4 border-b border-border">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
                            <Sparkles className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <h1 className="font-bold text-lg">Sanket Chat</h1>
                            <p className="text-xs text-muted-foreground">Stay Positive! 💪</p>
                        </div>
                    </div>

                    <Button
                        onClick={handleNewChat}
                        className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white shadow-lg shadow-emerald-500/20 hover:shadow-xl hover:shadow-emerald-500/30 transition-all duration-300"
                    >
                        <MessageSquarePlus className="h-4 w-4 mr-2" />
                        New Chat
                    </Button>
                </div>

                {/* Conversations List */}
                <ScrollArea className="flex-1 p-2">
                    <div className="space-y-1">
                        {isLoading ? (
                            <div className="p-4 text-center text-muted-foreground text-sm">
                                Loading conversations...
                            </div>
                        ) : conversationList.length === 0 ? (
                            <div className="p-4 text-center text-muted-foreground text-sm">
                                No conversations yet.<br />Start chatting! 🚀
                            </div>
                        ) : (
                            conversationList.map((conv) => (
                                <div
                                    key={conv.id}
                                    onClick={() => handleSelectConversation(conv.id, conv.messages || [])}
                                    className={cn(
                                        'group flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200',
                                        currentConversationId === conv.id
                                            ? 'bg-accent border border-primary/30'
                                            : 'hover:bg-accent/50'
                                    )}
                                >
                                    <MessageSquare className="h-4 w-4 shrink-0 text-muted-foreground" />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium truncate">
                                            {conv.messages?.[0]?.user_message?.slice(0, 30) || 'New conversation'}
                                            {(conv.messages?.[0]?.user_message?.length || 0) > 30 && '...'}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {conv.messages?.length || 0} messages
                                        </p>
                                    </div>

                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                                                onClick={(e) => handleDeleteConversation(e, conv.id)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>Delete conversation</TooltipContent>
                                    </Tooltip>
                                </div>
                            ))
                        )}
                    </div>
                </ScrollArea>

                {/* Footer */}
                <Separator />
                <div className="p-4 space-y-3">
                    {/* Theme Toggle */}
                    <Button
                        variant="outline"
                        className="w-full justify-start"
                        onClick={() => setIsDark(!isDark)}
                    >
                        {isDark ? (
                            <>
                                <Sun className="h-4 w-4 mr-2" />
                                Light Mode
                            </>
                        ) : (
                            <>
                                <Moon className="h-4 w-4 mr-2" />
                                Dark Mode
                            </>
                        )}
                    </Button>

                    {/* Credits */}
                    <div className="text-center">
                        <p className="text-xs text-muted-foreground">
                            Made with ❤️ by Sanket
                        </p>
                    </div>
                </div>
            </div>

            {/* Toggle Button */}
            <Button
                variant="ghost"
                size="icon"
                onClick={toggleSidebar}
                className={cn(
                    'absolute top-4 z-50 h-8 w-8 rounded-lg bg-card border border-border shadow-lg transition-all duration-300',
                    isSidebarOpen ? 'left-[17rem]' : 'left-4'
                )}
            >
                <ChevronLeft className={cn(
                    'h-4 w-4 transition-transform duration-300',
                    !isSidebarOpen && 'rotate-180'
                )} />
            </Button>
        </>
    );
}
