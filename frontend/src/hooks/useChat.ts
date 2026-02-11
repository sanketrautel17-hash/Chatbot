import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { chatApi, type ChatRequest } from '@/lib/api';
import { useChatStore } from '@/store/chatStore';

export const useSendMessage = () => {
    const queryClient = useQueryClient();
    const { addMessage, setCurrentConversationId, setIsLoading, currentConversationId } = useChatStore();

    return useMutation({
        mutationFn: (data: ChatRequest) => chatApi.sendMessage(data),
        onMutate: () => {
            setIsLoading(true);
        },
        onSuccess: (data) => {
            // Update conversation ID if new conversation
            if (data.conversation_id && data.conversation_id !== currentConversationId) {
                setCurrentConversationId(data.conversation_id);
            }

            // Add assistant response
            addMessage({
                id: data.message_id || `assistant-${Date.now()}`,
                content: data.response,
                role: 'assistant',
                timestamp: new Date(),
                isError: !!data.error,
            });

            // Invalidate conversations query to refresh sidebar
            queryClient.invalidateQueries({ queryKey: ['conversations'] });
        },
        onError: (error) => {
            addMessage({
                id: `error-${Date.now()}`,
                content: `Oops! Something went wrong: ${error.message}. Stay positive, let's try again! 💪`,
                role: 'assistant',
                timestamp: new Date(),
                isError: true,
            });
        },
        onSettled: () => {
            setIsLoading(false);
        },
    });
};

export const useConversations = () => {
    return useQuery({
        queryKey: ['conversations'],
        queryFn: chatApi.getAllConversations,
        staleTime: 30000,
    });
};

export const useConversation = (conversationId: string | null) => {
    const { loadConversationMessages, setCurrentConversationId } = useChatStore();

    return useQuery({
        queryKey: ['conversation', conversationId],
        queryFn: () => chatApi.getConversation(conversationId!),
        enabled: !!conversationId,
        staleTime: 30000,
        // Load messages into store when data is fetched
        select: (data) => {
            if (data.messages) {
                loadConversationMessages(data.messages);
                setCurrentConversationId(data.conversation_id);
            }
            return data;
        },
    });
};

export const useDeleteConversation = () => {
    const queryClient = useQueryClient();
    const { clearMessages, currentConversationId } = useChatStore();

    return useMutation({
        mutationFn: chatApi.deleteConversation,
        onSuccess: (_, deletedId) => {
            // Clear messages if deleted conversation was active
            if (deletedId === currentConversationId) {
                clearMessages();
            }
            // Refresh conversations list
            queryClient.invalidateQueries({ queryKey: ['conversations'] });
        },
    });
};
