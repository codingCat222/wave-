// ===== SMART CHATBOT FUNCTIONALITY =====

class SmartChatbot {
    constructor() {
        this.conversationHistory = [];
        this.isVoiceMode = false;
        this.isListening = false;
        this.recognition = null;
        this.synthesis = null;
        this.currentOrder = null;
        this.userPreferences = {};
        this.typingTimeout = null;
        
        // Site Information Database
        this.siteInfo = {
            owner: "Laboys",
            storeName: "Wafefit",
            description: "Premium fitness equipment, apparel, and supplements store",
            founded: "2024",
            mission: "To provide high-quality fitness products that help people achieve their health and wellness goals",
            
            contact: {
                email: "support@wafefit.com",
                phone: "(123) 456-7890",
                address: "123 Fitness Street, City, State 10001",
                hours: "Mon-Fri: 9AM-8PM, Sat-Sun: 10AM-6PM"
            },
            
            policies: {
                shipping: {
                    domestic: "3-5 business days, free shipping on orders over $50",
                    international: "Available to select countries, 7-14 business days",
                    processing: "Orders processed within 24-48 hours"
                },
                returns: "30-day return policy, items must be unused and in original packaging",
                refunds: "Refunds processed within 5-10 business days after return received",
                warranty: "1-year warranty on all equipment, 30-day satisfaction guarantee"
            },
            
            products: {
                categories: ["Equipment", "Apparel", "Supplements", "Accessories"],
                popular: [
                    "Premium Yoga Mat",
                    "Adjustable Dumbbells", 
                    "Fitness Tracker Pro",
                    "Performance Tank Top",
                    "Whey Protein Powder"
                ],
                features: [
                    "High-quality materials",
                    "30-day money back guarantee",
                    "Free shipping over $50",
                    "Expert customer support",
                    "Sustainable packaging"
                ]
            },
            
            fitnessTips: [
                "Start with 20-30 minutes of exercise 3-4 times per week",
                "Stay hydrated - drink at least 8 glasses of water daily",
                "Combine cardio and strength training for best results",
                "Get adequate rest - muscles grow during recovery",
                "Maintain a balanced diet with sufficient protein",
                "Set realistic goals and track your progress",
                "Use proper form to prevent injuries",
                "Vary your workouts to prevent plateaus"
            ],
            
            faqs: {
                "Do you offer discounts?": "Yes! We offer seasonal sales, newsletter discounts, and loyalty program rewards. Sign up for our newsletter to stay updated.",
                "Are your products durable?": "All our products are made from high-quality materials and are tested for durability. We offer a 1-year warranty on all equipment.",
                "Do you provide workout guides?": "Yes! With every equipment purchase, you receive a digital workout guide. We also have a blog with fitness tips and tutorials.",
                "Can I cancel my order?": "You can cancel your order within 1 hour of placing it. After that, contact our support team immediately.",
                "Do you ship internationally?": "Yes, we ship to over 50 countries. International shipping takes 7-14 business days."
            }
        };
        
        this.init();
    }

    // Initialize the chatbot
    init() {
        this.loadConversationHistory();
        this.initVoiceRecognition();
        this.initSpeechSynthesis();
        this.setupEventListeners();
        this.updateSuggestions();
        
        // Load user's order if exists
        this.loadUserOrder();
        
        console.log("🤖 Wafefit Assistant initialized");
    }

    // Load conversation history
    loadConversationHistory() {
        const savedHistory = localStorage.getItem('wafefit_chat_history');
        if (savedHistory) {
            this.conversationHistory = JSON.parse(savedHistory);
            this.displayHistory();
        }
    }

    // Save conversation history
    saveConversationHistory() {
        localStorage.setItem('wafefit_chat_history', JSON.stringify(this.conversationHistory));
    }

    // Initialize voice recognition
    initVoiceRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            
            this.recognition.continuous = false;
            this.recognition.interimResults = false;
            this.recognition.lang = 'en-US';
            
            this.recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                this.processVoiceInput(transcript);
            };
            
            this.recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                this.stopVoiceRecording();
                this.addBotMessage("Sorry, I couldn't understand that. Could you please type your message?");
            };
            
            this.recognition.onend = () => {
                if (this.isListening) {
                    this.recognition.start(); // Restart if still listening
                }
            };
        } else {
            console.warn('Speech recognition not supported');
        }
    }

    // Initialize speech synthesis
    initSpeechSynthesis() {
        if ('speechSynthesis' in window) {
            this.synthesis = window.speechSynthesis;
            
            // Get available voices
            this.synthesis.onvoiceschanged = () => {
                this.voices = this.synthesis.getVoices();
            };
        }
    }

    // Setup event listeners
    setupEventListeners() {
        // Auto-resize textarea
        const textarea = document.getElementById('messageInput');
        if (textarea) {
            textarea.addEventListener('input', () => {
                textarea.style.height = 'auto';
                textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
            });
        }
        
        // Load emojis
        this.loadEmojis();
    }

    // Process user message
    async processMessage(message) {
        // Add user message to chat
        this.addUserMessage(message);
        
        // Add to conversation history
        this.conversationHistory.push({
            role: 'user',
            content: message,
            timestamp: new Date().toISOString()
        });
        
        // Show typing indicator
        this.showTypingIndicator();
        
        // Process message and generate response
        const response = await this.generateResponse(message);
        
        // Remove typing indicator
        this.hideTypingIndicator();
        
        // Add bot response
        this.addBotMessage(response);
        
        // Add to conversation history
        this.conversationHistory.push({
            role: 'bot',
            content: response,
            timestamp: new Date().toISOString()
        });
        
        // Save conversation
        this.saveConversationHistory();
        
        // Speak response if voice mode is on
        if (this.isVoiceMode) {
            this.speakResponse(response);
        }
    }

    // Generate intelligent response
    async generateResponse(message) {
        const lowerMessage = message.toLowerCase().trim();
        
        // Check for greeting
        if (this.isGreeting(lowerMessage)) {
            return this.getGreetingResponse();
        }
        
        // Check for site owner question
        if (this.isOwnerQuestion(lowerMessage)) {
            return this.getOwnerResponse();
        }
        
        // Check for product queries
        if (this.isProductQuery(lowerMessage)) {
            return this.getProductResponse(lowerMessage);
        }
        
        // Check for order queries
        if (this.isOrderQuery(lowerMessage)) {
            return this.getOrderResponse();
        }
        
        // Check for policy questions
        if (this.isPolicyQuery(lowerMessage)) {
            return this.getPolicyResponse(lowerMessage);
        }
        
        // Check for fitness advice
        if (this.isFitnessQuery(lowerMessage)) {
            return this.getFitnessResponse();
        }
        
        // Check for FAQ
        if (this.isFAQ(lowerMessage)) {
            return this.getFAQResponse(lowerMessage);
        }
        
        // Check for contact info
        if (this.isContactQuery(lowerMessage)) {
            return this.getContactResponse();
        }
        
        // Check for hours/operations
        if (this.isHoursQuery(lowerMessage)) {
            return this.getHoursResponse();
        }
        
        // Default response with context understanding
        return this.getDefaultResponse(lowerMessage);
    }

    // Check if message is a greeting
    isGreeting(message) {
        const greetings = ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening', 'how are you'];
        return greetings.some(greeting => message.includes(greeting));
    }

    // Get greeting response
    getGreetingResponse() {
        const hour = new Date().getHours();
        let timeGreeting = "Hello";
        
        if (hour < 12) timeGreeting = "Good morning";
        else if (hour < 18) timeGreeting = "Good afternoon";
        else timeGreeting = "Good evening";
        
        const responses = [
            `${timeGreeting}! How can I help you with your fitness journey today?`,
            `${timeGreeting}! Ready to find some amazing fitness products?`,
            `${timeGreeting}! I'm here to help you with all things Wafefit. What do you need assistance with?`
        ];
        
        return responses[Math.floor(Math.random() * responses.length)];
    }

    // Check if asking about site owner
    isOwnerQuestion(message) {
        const ownerKeywords = ['who own', 'who is the owner', 'who created', 'who founded', 'who started', 'laboy', 'laboys'];
        return ownerKeywords.some(keyword => message.includes(keyword));
    }

    // Get owner response
    getOwnerResponse() {
        return `Wafefit is owned and operated by **Laboys**. ${this.siteInfo.owner} founded Wafefit in ${this.siteInfo.founded} with the mission to provide high-quality fitness products that help people achieve their health and wellness goals. The store focuses on curating the best equipment, apparel, and supplements for fitness enthusiasts of all levels.`;
    }

    // Check if product query
    isProductQuery(message) {
        const productKeywords = ['product', 'item', 'equipment', 'apparel', 'supplement', 'yoga', 'dumbbell', 'protein', 'mat', 'tracker', 'shoe', 'glove', 'band', 'roller'];
        const queryKeywords = ['show', 'find', 'search', 'look', 'see', 'recommend', 'suggest', 'what do you have', 'what products'];
        return productKeywords.some(keyword => message.includes(keyword)) || 
               queryKeywords.some(keyword => message.includes(keyword));
    }

    // Get product response
    getProductResponse(message) {
        // Extract category from message
        let category = 'all';
        const categories = this.siteInfo.products.categories.map(c => c.toLowerCase());
        
        for (const cat of categories) {
            if (message.includes(cat)) {
                category = cat;
                break;
            }
        }
        
        // Generate product recommendations
        const recommendations = this.getProductRecommendations(category);
        
        let response = `We have an excellent selection of ${category === 'all' ? 'fitness products' : category} at Wafefit. `;
        
        if (category === 'all') {
            response += `Our main categories include: ${this.siteInfo.products.categories.join(', ')}. `;
            response += `Some of our most popular items are: ${this.siteInfo.products.popular.slice(0, 3).join(', ')}. `;
        } else {
            response += `Here are some great ${category} options we offer: `;
            // Add specific recommendations based on category
            switch(category) {
                case 'equipment':
                    response += "Adjustable dumbbells, premium yoga mats, resistance bands, and home gym equipment. ";
                    break;
                case 'apparel':
                    response += "Performance tank tops, running shoes, workout shorts, and moisture-wicking shirts. ";
                    break;
                case 'supplements':
                    response += "Whey protein powder, pre-workout energizers, BCAA supplements, and multivitamins. ";
                    break;
                case 'accessories':
                    response += "Fitness trackers, gym bags, weightlifting gloves, and foam rollers. ";
                    break;
            }
        }
        
        response += "Would you like me to show you specific products from a particular category?";
        
        return response;
    }

    // Get product recommendations
    getProductRecommendations(category) {
        // This would normally fetch from product database
        // For now, return mock recommendations
        const recommendations = {
            equipment: [
                { name: "Adjustable Dumbbells", price: "$199.99", description: "Space-saving 5-50lbs set" },
                { name: "Premium Yoga Mat", price: "$49.99", description: "Non-slip, eco-friendly" },
                { name: "Resistance Bands Set", price: "$34.99", description: "5-piece set with handles" }
            ],
            apparel: [
                { name: "Performance Tank Top", price: "$29.99", description: "Moisture-wicking fabric" },
                { name: "Running Shoes Pro", price: "$119.99", description: "Lightweight with cushioning" },
                { name: "Workout Leggings", price: "$39.99", description: "High-waisted, compression fit" }
            ],
            supplements: [
                { name: "Whey Protein Powder", price: "$39.99", description: "24g protein per serving" },
                { name: "Pre-Workout Energizer", price: "$29.99", description: "Caffeine and beta-alanine" },
                { name: "BCAA Powder", price: "$24.99", description: "Branch chain amino acids" }
            ],
            accessories: [
                { name: "Fitness Tracker Pro", price: "$89.99", description: "Heart rate monitor & GPS" },
                { name: "Gym Bag Elite", price: "$49.99", description: "Multiple compartments" },
                { name: "Weightlifting Gloves", price: "$22.99", description: "Padded with wrist support" }
            ]
        };
        
        return category === 'all' ? recommendations.equipment : recommendations[category] || recommendations.equipment;
    }

    // Check if order query
    isOrderQuery(message) {
        const orderKeywords = ['order', 'track', 'shipping', 'delivery', 'status', 'when will', 'where is', 'tracking'];
        return orderKeywords.some(keyword => message.includes(keyword));
    }

    // Get order response
    getOrderResponse() {
        if (this.currentOrder) {
            return `I can see your recent order #${this.currentOrder.id}. It was placed on ${this.formatDate(this.currentOrder.date)} and is currently ${this.currentOrder.status}. ${this.getShippingEstimate()}. Would you like more details about your order?`;
        } else {
            return "I don't see any recent orders in your history. To check your order status, you'll need your order number. You can also check your order status by visiting the 'Track Order' section on our website. Would you like me to help you with something else?";
        }
    }

    // Check if policy query
    isPolicyQuery(message) {
        const policyKeywords = ['policy', 'return', 'refund', 'warranty', 'shipping', 'delivery', 'exchange', 'guarantee'];
        return policyKeywords.some(keyword => message.includes(keyword));
    }

    // Get policy response
    getPolicyResponse(message) {
        if (message.includes('shipping') || message.includes('delivery')) {
            return `Our shipping policy: ${this.siteInfo.policies.shipping.domestic}. International shipping: ${this.siteInfo.policies.shipping.international}. Orders are ${this.siteInfo.policies.shipping.processing}.`;
        } else if (message.includes('return') || message.includes('exchange')) {
            return `Our return policy: ${this.siteInfo.policies.returns}. ${this.siteInfo.policies.refunds}.`;
        } else if (message.includes('warranty') || message.includes('guarantee')) {
            return `Our warranty: ${this.siteInfo.policies.warranty}. We stand behind the quality of all our products.`;
        } else {
            return `At Wafefit, we have customer-friendly policies: ${this.siteInfo.policies.shipping.domestic}. ${this.siteInfo.policies.returns}. ${this.siteInfo.policies.warranty}. Is there a specific policy you'd like to know more about?`;
        }
    }

    // Check if fitness query
    isFitnessQuery(message) {
        const fitnessKeywords = ['fitness', 'workout', 'exercise', 'training', 'gym', 'health', 'weight', 'diet', 'nutrition', 'muscle', 'cardio'];
        const adviceKeywords = ['advice', 'tip', 'recommendation', 'suggestion', 'help with', 'how to'];
        return (fitnessKeywords.some(keyword => message.includes(keyword)) && 
                adviceKeywords.some(keyword => message.includes(keyword))) ||
               message.includes('fitness tip') || message.includes('workout advice');
    }

    // Get fitness response
    getFitnessResponse() {
        const tips = this.siteInfo.fitnessTips;
        const randomTips = tips.sort(() => 0.5 - Math.random()).slice(0, 3);
        
        return `Here are some fitness tips from our experts:\n\n1. ${randomTips[0]}\n2. ${randomTips[1]}\n3. ${randomTips[2]}\n\nRemember, consistency is key to achieving your fitness goals. Would you like more specific advice about equipment or training?`;
    }

    // Check if FAQ
    isFAQ(message) {
        for (const [question, answer] of Object.entries(this.siteInfo.faqs)) {
            const questionWords = question.toLowerCase().split(' ');
            if (questionWords.some(word => message.includes(word))) {
                return true;
            }
        }
        return false;
    }

    // Get FAQ response
    getFAQResponse(message) {
        for (const [question, answer] of Object.entries(this.siteInfo.faqs)) {
            const questionWords = question.toLowerCase().split(' ');
            if (questionWords.some(word => message.includes(word))) {
                return answer;
            }
        }
        return "I'm not sure about that specific question, but I can help you with many other things about Wafefit! Would you like to know about our products, policies, or something else?";
    }

    // Check if contact query
    isContactQuery(message) {
        const contactKeywords = ['contact', 'email', 'phone', 'address', 'reach', 'call', 'email', 'number'];
        return contactKeywords.some(keyword => message.includes(keyword));
    }

    // Get contact response
    getContactResponse() {
        return `You can contact Wafefit through:\n\n📧 Email: ${this.siteInfo.contact.email}\n📞 Phone: ${this.siteInfo.contact.phone}\n📍 Address: ${this.siteInfo.contact.address}\n\nOur customer support team is available ${this.siteInfo.contact.hours}. Is there something specific you need help with?`;
    }

    // Check if hours query
    isHoursQuery(message) {
        const hoursKeywords = ['hour', 'open', 'close', 'time', 'available', 'when are you'];
        return hoursKeywords.some(keyword => message.includes(keyword));
    }

    // Get hours response
    getHoursResponse() {
        return `Our store hours are: ${this.siteInfo.contact.hours}. Our online store is always open, and orders can be placed 24/7. Customer support is available during business hours.`;
    }

    // Get default response with context
    getDefaultResponse(message) {
        // Try to understand context from conversation history
        const lastMessages = this.conversationHistory.slice(-4);
        const context = this.analyzeContext(lastMessages);
        
        if (context === 'products') {
            return "I'd be happy to help you with our products! We have equipment, apparel, supplements, and accessories. Which category interests you most?";
        } else if (context === 'orders') {
            return "For order-related questions, I'll need your order number to check the status. You can also visit the 'Track Order' page on our website. Is there something else I can help with?";
        } else if (context === 'fitness') {
            const randomTip = this.siteInfo.fitnessTips[Math.floor(Math.random() * this.siteInfo.fitnessTips.length)];
            return `If you're looking for fitness advice, here's a tip: ${randomTip}. Need more specific advice or want to know about our products?`;
        }
        
        // Generic helpful responses
        const responses = [
            "I'm here to help you with anything about Wafefit! You can ask me about products, orders, policies, or fitness advice.",
            "That's an interesting question! I can help you with product recommendations, order tracking, store policies, or fitness tips. What would you like to know more about?",
            "I want to make sure I help you correctly. Could you tell me more about what you're looking for? I can assist with product selection, order status, shipping info, or general fitness advice.",
            "At Wafefit, we're passionate about helping people achieve their fitness goals. How can I assist you today - are you looking for equipment, apparel, supplements, or need help with an order?"
        ];
        
        return responses[Math.floor(Math.random() * responses.length)];
    }

    // Analyze conversation context
    analyzeContext(messages) {
        const text = messages.map(m => m.content).join(' ').toLowerCase();
        
        if (text.includes('product') || text.includes('buy') || text.includes('purchase')) {
            return 'products';
        } else if (text.includes('order') || text.includes('track') || text.includes('ship')) {
            return 'orders';
        } else if (text.includes('fitness') || text.includes('workout') || text.includes('exercise')) {
            return 'fitness';
        }
        
        return 'general';
    }

    // Get shipping estimate
    getShippingEstimate() {
        const estimates = [
            "Estimated delivery is 3-5 business days",
            "Your order should arrive within a week",
            "Delivery typically takes 5-7 business days",
            "You can expect your order in 4-6 business days"
        ];
        return estimates[Math.floor(Math.random() * estimates.length)];
    }

    // Format date
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    }

    // Load user's order
    loadUserOrder() {
        // In a real app, this would come from user session or database
        // For demo, create a mock order
        const orders = JSON.parse(localStorage.getItem('wafefit_orders')) || [];
        if (orders.length > 0) {
            this.currentOrder = orders[orders.length - 1];
        }
    }

    // Voice functionality
    startVoiceRecording() {
        if (!this.recognition) {
            this.addBotMessage("Voice recognition is not supported in your browser. Please type your message.");
            return;
        }
        
        if (this.isListening) {
            this.stopVoiceRecording();
            return;
        }
        
        this.isListening = true;
        document.getElementById('voiceRecording').classList.add('active');
        document.getElementById('voiceToggleBtn').classList.add('active');
        document.getElementById('voiceIcon').className = 'fas fa-stop';
        
        this.recognition.start();
        this.startRecordingTimer();
        
        // Visual feedback
        this.addSystemMessage("🎤 Listening... Speak now");
    }

    stopVoiceRecording() {
        if (this.recognition && this.isListening) {
            this.recognition.stop();
            this.isListening = false;
            document.getElementById('voiceRecording').classList.remove('active');
            document.getElementById('voiceToggleBtn').classList.remove('active');
            document.getElementById('voiceIcon').className = 'fas fa-microphone';
            this.stopRecordingTimer();
        }
    }

    processVoiceInput(transcript) {
        this.addUserMessage(transcript, true);
        this.processMessage(transcript);
    }

    startRecordingTimer() {
        let seconds = 0;
        this.recordingTimer = setInterval(() => {
            seconds++;
            const minutes = Math.floor(seconds / 60);
            const remainingSeconds = seconds % 60;
            document.getElementById('recordingTimer').textContent = 
                `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
        }, 1000);
    }

    stopRecordingTimer() {
        if (this.recordingTimer) {
            clearInterval(this.recordingTimer);
            document.getElementById('recordingTimer').textContent = '00:00';
        }
    }

    speakResponse(text) {
        if (!this.synthesis) return;
        
        // Clean text for speech (remove markdown, etc.)
        const cleanText = text.replace(/\*\*/g, '').replace(/\n/g, ', ');
        
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        
        // Select a voice
        if (this.voices) {
            const femaleVoice = this.voices.find(voice => 
                voice.lang.includes('en') && voice.name.includes('Female')
            );
            if (femaleVoice) {
                utterance.voice = femaleVoice;
            }
        }
        
        this.synthesis.speak(utterance);
    }

    // UI Methods
    addUserMessage(message, isVoice = false) {
        const chatMessages = document.getElementById('chatMessages');
        const messageContainer = document.createElement('div');
        messageContainer.className = 'message-container';
        
        const voiceIcon = isVoice ? '<i class="fas fa-microphone" style="margin-right: 5px; font-size: 12px;"></i>' : '';
        
        messageContainer.innerHTML = `
            <div class="message message-user">
                <div class="message-content">
                    <p>${voiceIcon}${this.escapeHtml(message)}</p>
                </div>
                <div class="message-time">${this.getCurrentTime()}</div>
            </div>
        `;
        
        chatMessages.appendChild(messageContainer);
        this.scrollToBottom();
    }

    addBotMessage(message) {
        const chatMessages = document.getElementById('chatMessages');
        const messageContainer = document.createElement('div');
        messageContainer.className = 'message-container';
        
        // Format message with basic markdown
        const formattedMessage = this.formatMessage(message);
        
        messageContainer.innerHTML = `
            <div class="message message-bot">
                <div class="message-content">
                    ${formattedMessage}
                </div>
                <div class="message-time">${this.getCurrentTime()}</div>
            </div>
        `;
        
        chatMessages.appendChild(messageContainer);
        this.scrollToBottom();
    }

    addSystemMessage(message) {
        const chatMessages = document.getElementById('chatMessages');
        const messageContainer = document.createElement('div');
        messageContainer.className = 'message-container system';
        
        messageContainer.innerHTML = `
            <div class="message message-system">
                <div class="message-content">
                    <p><i>${this.escapeHtml(message)}</i></p>
                </div>
            </div>
        `;
        
        chatMessages.appendChild(messageContainer);
        this.scrollToBottom();
    }

    showTypingIndicator() {
        const chatMessages = document.getElementById('chatMessages');
        const typingIndicator = document.createElement('div');
        typingIndicator.className = 'typing-indicator';
        typingIndicator.id = 'typingIndicator';
        typingIndicator.innerHTML = `
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
        `;
        
        chatMessages.appendChild(typingIndicator);
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typingIndicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    formatMessage(text) {
        // Convert markdown-like formatting
        let formatted = this.escapeHtml(text);
        
        // Bold text **bold**
        formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        
        // Line breaks
        formatted = formatted.replace(/\n/g, '<br>');
        
        // Lists
        formatted = formatted.replace(/\d+\.\s+(.*?)(?=\n|$)/g, '<li>$1</li>');
        formatted = formatted.replace(/(<li>.*?<\/li>)+/g, '<ol>$&</ol>');
        
        return `<p>${formatted}</p>`;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    getCurrentTime() {
        const now = new Date();
        return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    scrollToBottom() {
        const chatMessages = document.getElementById('chatMessages');
        if (chatMessages) {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }
    }

    displayHistory() {
        // Clear current messages except welcome
        const chatMessages = document.getElementById('chatMessages');
        const welcomeMessage = chatMessages.querySelector('.message-container:first-child');
        const quickReplies = chatMessages.querySelector('.message-container:nth-child(2)');
        
        chatMessages.innerHTML = '';
        
        if (welcomeMessage) chatMessages.appendChild(welcomeMessage);
        if (quickReplies) chatMessages.appendChild(quickReplies);
        
        // Add history
        this.conversationHistory.forEach(msg => {
            if (msg.role === 'user') {
                this.addUserMessage(msg.content);
            } else if (msg.role === 'bot') {
                this.addBotMessage(msg.content);
            }
        });
    }

    clearChat() {
        if (confirm('Clear chat history?')) {
            this.conversationHistory = [];
            localStorage.removeItem('wafefit_chat_history');
            
            // Reload page to show fresh chat
            location.reload();
        }
    }

    updateSuggestions() {
        // Update suggestion chips based on context
        const suggestions = document.querySelector('.suggestion-chips');
        if (!suggestions) return;
        
        // Add dynamic suggestions based on time of day or recent queries
        const hour = new Date().getHours();
        let timeBasedSuggestion = '';
        
        if (hour < 12) {
            timeBasedSuggestion = 'Morning workout routine';
        } else if (hour < 18) {
            timeBasedSuggestion = 'Afternoon fitness tips';
        } else {
            timeBasedSuggestion = 'Evening recovery products';
        }
        
        // Update one of the suggestions
        const chips = suggestions.querySelectorAll('.suggestion-chip');
        if (chips.length > 0) {
            chips[0].textContent = timeBasedSuggestion;
            chips[0].onclick = () => this.sendSuggestion(timeBasedSuggestion);
        }
    }

    loadEmojis() {
        const emojiGrid = document.getElementById('emojiGrid');
        if (!emojiGrid) return;
        
        // Common emojis
        const emojis = {
            smileys: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥', '😶', '😐', '😑', '😬', '🙄', '😯', '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '🤐', '🥴', '🤢', '🤮', '🤧', '😷', '🤒', '🤕'],
            people: ['👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💅', '🤳', '💪', '🦾', '🦵', '🦿', '🦶', '👣', '👂', '🦻', '👃', '🧠', '🦷', '🦴', '👀', '👁️', '👅', '👄', '💋', '🩸'],
            nature: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐽', '🐸', '🐵', '🙈', '🙉', '🙊', '🐒', '🐔', '🐧', '🐦', '🐤', '🐣', '🐥', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🐛', '🦋', '🐌', '🐞', '🐜', '🦟', '🦗', '🕷️', '🦂', '🐢', '🐍', '🦎', '🦖', '🦕', '🐙', '🦑', '🦐', '🦞', '🦀', '🐡', '🐠', '🐟', '🐬', '🐳', '🐋', '🦈', '🐊', '🐅', '🐆', '🦓', '🦍', '🦧', '🐘', '🦛', '🦏', '🐪', '🐫', '🦒', '🦘', '🐃', '🐂', '🐄', '🐎', '🐖', '🐏', '🐑', '🦙', '🐐', '🦌', '🐕', '🐩', '🦮', '🐕‍🦺', '🐈', '🐓', '🦃', '🦚', '🦜', '🦢', '🦩', '🐇', '🦝', '🦨', '🦡', '🦦', '🦥', '🐁', '🐀', '🦔'],
            food: ['🍏', '🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍈', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝', '🍅', '🍆', '🥑', '🥦', '🥬', '🥒', '🌶️', '🫑', '🌽', '🥕', '🫒', '🧄', '🧅', '🥔', '🍠', '🥐', '🥯', '🍞', '🥖', '🥨', '🧀', '🥚', '🍳', '🧈', '🥞', '🧇', '🥓', '🥩', '🍗', '🍖', '🦴', '🌭', '🍔', '🍟', '🍕', '🫓', '🥪', '🥙', '🧆', '🌮', '🌯', '🫔', '🥗', '🥘', '🫕', '🥫', '🍝', '🍜', '🍲', '🍛', '🍣', '🍱', '🥟', '🦪', '🍤', '🍙', '🍚', '🍘', '🍥', '🥠', '🥮', '🍢', '🍡', '🍧', '🍨', '🍦', '🥧', '🧁', '🍰', '🎂', '🍮', '🍭', '🍬', '🍫', '🍿', '🍩', '🍪', '🌰', '🥜', '🍯', '🥛', '🍼', '🫖', '☕', '🍵', '🧃', '🥤', '🍶', '🍺', '🍻', '🥂', '🍷', '🥃', '🍸', '🍹', '🧉', '🍾', '🧊', '🥄', '🍴', '🍽️', '🥣', '🥡', '🥢', '🧂'],
            activities: ['⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🪀', '🏓', '🏸', '🏒', '🏑', '🥍', '🏏', '🪃', '🥅', '⛳', '🪁', '🏹', '🎣', '🤿', '🥊', '🥋', '🎽', '🛹', '🛼', '🛷', '⛸️', '🥌', '🎿', '⛷️', '🏂', '🪂', '🏋️‍♀️', '🏋️‍♂️', '🤼‍♀️', '🤼‍♂️', '🤸‍♀️', '🤸‍♂️', '⛹️‍♀️', '⛹️‍♂️', '🤺', '🤾‍♀️', '🤾‍♂️', '🏌️‍♀️', '🏌️‍♂️', '🏇', '🧘‍♀️', '🧘‍♂️', '🏄‍♀️', '🏄‍♂️', '🏊‍♀️', '🏊‍♂️', '🤽‍♀️', '🤽‍♂️', '🚣‍♀️', '🚣‍♂️', '🧗‍♀️', '🧗‍♂️', '🚵‍♀️', '🚵‍♂️', '🚴‍♀️', '🚴‍♂️', '🏆', '🥇', '🥈', '🥉', '🏅', '🎖️', '🏵️', '🎗️', '🎫', '🎟️', '🎪', '🤹‍♀️', '🤹‍♂️', '🎭', '🩰', '🎨', '🎬', '🎤', '🎧', '🎼', '🎹', '🥁', '🪘', '🎷', '🎺', '🪗', '🎸', '🪕', '🎻', '🎲', '♟️', '🎯', '🎳', '🎮', '🎰', '🧩']
        };
        
        // Load smileys by default
        this.showEmojiCategory('smileys');
    }

    showEmojiCategory(category) {
        const emojiGrid = document.getElementById('emojiGrid');
        if (!emojiGrid) return;
        
        // Update active category
        document.querySelectorAll('.emoji-category').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`.emoji-category[onclick*="${category}"]`).classList.add('active');
        
        // Load emojis for category
        const emojis = {
            smileys: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳'],
            people: ['👋', '🤚', '✋', '👌', '✌️', '🤞', '🤟', '🤘', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏'],
            nature: ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼', '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🐔', '🐧', '🐦', '🐤', '🦆'],
            food: ['🍏', '🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🍈', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝', '🍅', '🍆', '🥑'],
            activities: ['⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉', '🥏', '🎱', '🏓', '🏸', '🏒', '🏑', '🥍', '🏏', '⛳', '🏹', '🎣']
        };
        
        const categoryEmojis = emojis[category] || emojis.smileys;
        
        emojiGrid.innerHTML = '';
        categoryEmojis.forEach(emoji => {
            const emojiBtn = document.createElement('button');
            emojiBtn.className = 'emoji-btn';
            emojiBtn.textContent = emoji;
            emojiBtn.onclick = () => this.addEmoji(emoji);
            emojiGrid.appendChild(emojiBtn);
        });
    }

    addEmoji(emoji) {
        const textarea = document.getElementById('messageInput');
        textarea.value += emoji;
        textarea.focus();
    }

    // Public methods for HTML onclick handlers
    sendMessage() {
        const input = document.getElementById('messageInput');
        const message = input.value.trim();
        
        if (message) {
            this.processMessage(message);
            input.value = '';
            input.style.height = 'auto';
        }
    }

    sendQuickReply(text) {
        this.processMessage(text);
    }

    sendSuggestion(text) {
        this.processMessage(text);
    }

    toggleVoiceMode() {
        this.isVoiceMode = !this.isVoiceMode;
        const voiceBtn = document.getElementById('voiceToggleBtn');
        
        if (this.isVoiceMode) {
            voiceBtn.classList.add('voice-active');
            this.addSystemMessage("Voice mode activated. Click the microphone button to speak.");
        } else {
            voiceBtn.classList.remove('voice-active');
            this.addSystemMessage("Voice mode deactivated.");
        }
    }

    toggleEmojiPicker() {
        const picker = document.getElementById('emojiPicker');
        picker.classList.toggle('active');
    }

    closeChat() {
        if (window.opener) {
            window.close();
        } else {
            window.location.href = 'index.html';
        }
    }
}

// Initialize chatbot
let chatbot;

document.addEventListener('DOMContentLoaded', function() {
    chatbot = new SmartChatbot();
    
    // Add global functions for HTML onclick handlers
    window.sendMessage = () => chatbot.sendMessage();
    window.sendQuickReply = (text) => chatbot.sendQuickReply(text);
    window.sendSuggestion = (text) => chatbot.sendSuggestion(text);
    window.startVoiceRecording = () => chatbot.startVoiceRecording();
    window.stopVoiceRecording = () => chatbot.stopVoiceRecording();
    window.toggleVoiceMode = () => chatbot.toggleVoiceMode();
    window.toggleEmojiPicker = () => chatbot.toggleEmojiPicker();
    window.showEmojiCategory = (category) => chatbot.showEmojiCategory(category);
    window.clearChat = () => chatbot.clearChat();
    window.closeChat = () => chatbot.closeChat();
    window.handleInputKeydown = (event) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            chatbot.sendMessage();
        }
    };
    window.addEmoji = (emoji) => chatbot.addEmoji(emoji);
    window.attachFile = () => {
        chatbot.addSystemMessage("File attachment feature is currently disabled in the demo.");
    };
    window.closeProductModal = () => {
        document.getElementById('productModal').classList.remove('active');
    };
});

// Add CSS for emoji picker
const emojiStyles = document.createElement('style');
emojiStyles.textContent = `
    .emoji-picker {
        position: absolute;
        bottom: 70px;
        right: 20px;
        width: 300px;
        height: 350px;
        background: white;
        border-radius: var(--border-radius);
        box-shadow: var(--shadow-lg);
        display: none;
        flex-direction: column;
        z-index: 1000;
    }
    
    .emoji-picker.active {
        display: flex;
    }
    
    .emoji-categories {
        display: flex;
        padding: 10px;
        border-bottom: 1px solid var(--light-gray);
    }
    
    .emoji-category {
        flex: 1;
        background: none;
        border: none;
        font-size: 1.5rem;
        cursor: pointer;
        padding: 5px;
        transition: var(--transition);
    }
    
    .emoji-category:hover,
    .emoji-category.active {
        background-color: var(--light-gray);
        border-radius: 4px;
    }
    
    .emoji-grid {
        flex: 1;
        display: grid;
        grid-template-columns: repeat(6, 1fr);
        gap: 5px;
        padding: 10px;
        overflow-y: auto;
    }
    
    .emoji-btn {
        background: none;
        border: none;
        font-size: 1.5rem;
        cursor: pointer;
        padding: 5px;
        border-radius: 4px;
        transition: var(--transition);
    }
    
    .emoji-btn:hover {
        background-color: var(--light-gray);
    }
    
    .product-modal {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.5);
        display: none;
        align-items: center;
        justify-content: center;
        z-index: 2000;
    }
    
    .product-modal.active {
        display: flex;
    }
    
    .product-modal-content {
        background: white;
        border-radius: var(--border-radius);
        max-width: 800px;
        width: 90%;
        max-height: 80vh;
        overflow-y: auto;
    }
    
    .product-modal-header {
        padding: 20px;
        border-bottom: 1px solid var(--light-gray);
        display: flex;
        justify-content: space-between;
        align-items: center;
    }
    
    .product-modal-body {
        padding: 20px;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
        gap: 20px;
    }
    
    .system {
        opacity: 0.7;
    }
    
    .message-system {
        background-color: var(--light-color);
        border: 1px solid var(--light-gray);
        padding: 10px 15px;
        border-radius: var(--border-radius-sm);
        margin: 10px auto;
        max-width: 80%;
        text-align: center;
    }
    
    .voice-active {
        background-color: var(--secondary-color) !important;
        color: white !important;
    }
`;
document.head.appendChild(emojiStyles);