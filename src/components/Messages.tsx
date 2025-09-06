import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { Id } from "../../convex/_generated/dataModel";

export function Messages() {
  const [selectedConversationId, setSelectedConversationId] = useState<Id<"conversations"> | null>(null);
  const [newMessage, setNewMessage] = useState("");

  const loggedInUser = useQuery(api.auth.loggedInUser);
  const conversations = useQuery(api.messages.getConversations);
  const messages = useQuery(
    api.messages.getMessages,
    selectedConversationId ? { conversationId: selectedConversationId } : "skip"
  );
  const sendMessage = useMutation(api.messages.sendMessage);
  const markAsRead = useMutation(api.messages.markMessagesAsRead);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !selectedConversationId) return;

    try {
      await sendMessage({
        conversationId: selectedConversationId,
        content: newMessage,
        messageType: "text",
      });
      setNewMessage("");
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const handleSelectConversation = async (conversationId: Id<"conversations">) => {
    setSelectedConversationId(conversationId);
    try {
      await markAsRead({ conversationId });
    } catch (error) {
      console.error("Error marking messages as read:", error);
    }
  };

  if (conversations === undefined) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden" style={{ height: '600px' }}>
      <div className="flex h-full">
        {/* Conversations list */}
        <div className="w-1/3 border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Messages</h2>
          </div>
          
          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                <div className="text-4xl mb-2">💬</div>
                <p>No conversations yet</p>
                <p className="text-sm">Start by contacting a seller!</p>
              </div>
            ) : (
              conversations.map((conversation) => (
                <button
                  key={conversation._id}
                  onClick={() => handleSelectConversation(conversation._id)}
                  className={`w-full p-4 text-left border-b border-gray-100 hover:bg-gray-50 ${
                    selectedConversationId === conversation._id ? 'bg-green-50 border-green-200' : ''
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {conversation.otherUser?.image ? (
                      <img
                        src={conversation.otherUser.image}
                        alt={conversation.otherUser.name || 'User'}
                        className="w-10 h-10 rounded-full"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center">
                        👤
                      </div>
                    )}
                    
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-gray-900 truncate">
                        {conversation.otherUser?.name || 'Unknown User'}
                      </div>
                      {conversation.product && (
                        <div className="text-sm text-gray-500 truncate">
                          Re: {conversation.product.title}
                        </div>
                      )}
                      <div className="text-sm text-gray-500 truncate">
                        {conversation.lastMessage}
                      </div>
                    </div>
                    
                    <div className="text-xs text-gray-400">
                      {new Date(conversation.lastMessageTime).toLocaleDateString()}
                    </div>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Messages area */}
        <div className="flex-1 flex flex-col">
          {selectedConversationId ? (
            <>
              {/* Messages header */}
              <div className="p-4 border-b border-gray-200">
                {(() => {
                  const conversation = conversations.find(c => c._id === selectedConversationId);
                  return (
                    <div className="flex items-center gap-3">
                      {conversation?.otherUser?.image ? (
                        <img
                          src={conversation.otherUser.image}
                          alt={conversation.otherUser.name || 'User'}
                          className="w-8 h-8 rounded-full"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-sm">
                          👤
                        </div>
                      )}
                      <div>
                        <div className="font-medium text-gray-900">
                          {conversation?.otherUser?.name || 'Unknown User'}
                        </div>
                        {conversation?.product && (
                          <div className="text-sm text-gray-500">
                            About: {conversation.product.title} - ₹{conversation.product.price.toLocaleString('en-IN')}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Messages list */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages === undefined ? (
                  <div className="flex justify-center">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600"></div>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center text-gray-500">
                    <p>No messages yet. Start the conversation!</p>
                  </div>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message._id}
                      className={`flex ${message.sender?._id !== loggedInUser?._id ? 'justify-start' : 'justify-end'}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          message.sender?._id !== loggedInUser?._id
                            ? 'bg-gray-100 text-gray-900'
                            : 'bg-green-600 text-white'
                        }`}
                      >
                        {message.messageType === "offer" && (
                          <div className="text-sm font-medium mb-1">
                            💰 Offer: ₹{message.offerAmount?.toLocaleString('en-IN')}
                          </div>
                        )}
                        <div>{message.content}</div>
                        <div
                          className={`text-xs mt-1 ${
                            message.sender?._id !== loggedInUser?._id ? 'text-gray-500' : 'text-green-100'
                          }`}
                        >
                          {new Date(message._creationTime).toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Message input */}
              <div className="p-4 border-t border-gray-200">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Type a message..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-green-500"
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim()}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
                  >
                    Send
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              <div className="text-center">
                <div className="text-4xl mb-2">💬</div>
                <p>Select a conversation to start messaging</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
