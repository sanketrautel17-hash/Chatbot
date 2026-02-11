import { create } from 'zustand';
import type { ChatMessage } from '@/lib/api';

interface Message {
    id: string;
    content: string;
    role: 'user' | 'assistant';
    timestamp: Date;
    isError?: boolean;
}

interface ChatState {
    // Current conversation
    currentConversationId: string | null;
    messages: Message[];

    // UI State
    isLoading: boolean;
    isSidebarOpen: boolean;

    // Actions
    setCurrentConversationId: (id: string | null) => void;
    addMessage: (message: Message) => void;
    setMessages: (messages: Message[]) => void;
    clearMessages: () => void;
    setIsLoading: (loading: boolean) => void;
    toggleSidebar: () => void;
    setSidebarOpen: (open: boolean) => void;

    // Helper to convert API messages to store format
    loadConversationMessages: (messages: ChatMessage[]) => void;
}

export const useChatStore = create<ChatState>((set) => ({
    currentConversationId: null,
    messages: [],
    isLoading: false,
    isSidebarOpen: true,

    setCurrentConversationId: (id) => set({ currentConversationId: id }),

    addMessage: (message) => set((state) => ({
        messages: [...state.messages, message]
    })),

    setMessages: (messages) => set({ messages }),

    clearMessages: () => set({ messages: [], currentConversationId: null }),

    setIsLoading: (loading) => set({ isLoading: loading }),

    toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

    setSidebarOpen: (open) => set({ isSidebarOpen: open }),

    loadConversationMessages: (apiMessages) => {
        const messages: Message[] = [];
        apiMessages.forEach((msg) => {
            messages.push({
                id: `user-${msg.id}`,
                content: msg.user_message,
                role: 'user',
                timestamp: new Date(msg.timestamp),
            });
            messages.push({
                id: `assistant-${msg.id}`,
                content: msg.assistant_response,
                role: 'assistant',
                timestamp: new Date(msg.timestamp),
            });
        });
        set({ messages });
    },
}));
