(function () {
  'use strict';

  //La classe AzureAIClient (communication API)
  // export class AzureAIClient {
  //   constructor({ baseUrl }) {
  //     this.baseUrl = baseUrl;
  //   }

  //   async ask(question) {
  //     const response = await fetch(`${this.baseUrl}/ask`, {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json"
  //       },
  //       body: JSON.stringify({ question })
  //     });

  //     if (!response.ok) {
  //       throw new Error("Erreur API: " + response.status);
  //     }

  //     const data = await response.json();
  //     return data.answer;
  //   }
  // }
  // src/sdk.js (Version temporaire pour le Mocking)

  class AzureAIClient {
    constructor({ baseUrl }) {
      this.baseUrl = baseUrl; // L'URL est ignorée dans ce mode
    }

    async ask(question) {
      await new Promise(resolve => setTimeout(resolve, 1500)); 

      let mockAnswer = `Réponse MOCK pour votre question : "${question}".`;
      
      if (question.toLowerCase().includes("angular")) {
          mockAnswer += "\n\nCeci est une réponse mock spécifique pour les questions sur Angular. Tout fonctionne !";
      } else {
          mockAnswer += "\n\nLe backend AI simulé vous confirme que l'interface est bien connectée.";
      }

      return mockAnswer;
    }
  }

  // src/azure-chat.js


  // Icône de base du chatbot (un smiley simple pour un style plus "flat")
  const CHAT_ICON = `<svg viewBox="0 0 24 24" fill="white"><path d="M20 2H4c-1.1 0-1.99.9-1.99 2L2 22l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/></svg>`;
  // Icône de fermeture simple (X)
  const CLOSE_ICON = `<svg viewBox="0 0 24 24" fill="white"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>`;

  // La classe AzureChat (le Web Component UI)
  class AzureChat extends HTMLElement {
      
      isOpen = false;

      connectedCallback() {
          const shadowRoot = this.attachShadow({ mode: 'open' });

          // NOUVELLE STRUCTURE HTML/CSS pour le bouton
          shadowRoot.innerHTML = `
            <style>
                /* --- Conteneur du Widget Flottant --- */
                :host {
                    position: fixed;
                    bottom: 25px;
                    right: 25px;
                    z-index: 9999; 
                }

                .widget-wrapper {
                    position: relative;
                    display: flex;
                    flex-direction: column;
                    align-items: flex-end;
                }

                /* --- Bouton d'Ouverture/Fermeture (Design Simple/Flat) --- */
                .chat-toggle {
                    background: #0078d4; /* Bleu Azure simple */
                    color: white;
                    border: none;
                    border-radius: 50%;
                    width: 55px;
                    height: 55px;
                    cursor: pointer;
                    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: background 0.3s, transform 0.2s;
                    position: relative;
                    z-index: 1000;
                }
                .chat-toggle:hover {
                    background: #005a9e;
                    transform: scale(1.05);
                }
                
                /* Icône SVG à l'intérieur du bouton */
                .chat-toggle svg {
                    width: 30px; 
                    height: 30px;
                    fill: white;
                    transition: transform 0.2s;
                }

                /* --- Tooltip (Bulle de Texte au Survol) --- */
                .chat-tooltip {
                    position: absolute;
                    bottom: 70px; 
                    right: 0; 
                    background: #fff;
                    color: #333;
                    padding: 8px 12px;
                    border-radius: 8px;
                    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
                    white-space: nowrap; 
                    opacity: 0; 
                    visibility: hidden;
                    transform: translateY(10px); 
                    transition: opacity 0.3s, visibility 0.3s, transform 0.3s;
                    pointer-events: none; 
                    z-index: 999; 
                    font-family: 'Segoe UI', sans-serif;
                }
                /* Afficher le tooltip quand on survole le bouton */
                .chat-toggle:hover ~ .chat-tooltip {
                    opacity: 1;
                    visibility: visible;
                    transform: translateY(0);
                }
                /* Cacher le tooltip quand le chat est ouvert */
                .chat-container.is-open ~ .chat-tooltip {
                     display: none;
                }


                /* --- Conteneur de la Boîte de Chat (Reste comme avant) --- */
                .chat-container {
                    display: none; 
                    position: absolute;
                    bottom: 75px; 
                    right: 0; 
                    
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    background: #fff;
                    border: 1px solid #ced4da;
                    border-radius: 10px; 
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                    width: 350px; 
                    height: 400px;
                    flex-direction: column;
                    overflow: hidden;
                }
                
                .chat-container.is-open {
                    display: flex; 
                }

                /* --- Header, History, Messages, Input Forms (Reste inchangé) --- */
                .chat-header {
                    background: #0078d4;
                    color: white;
                    padding: 12px 15px;
                    font-size: 16px;
                    font-weight: 600;
                }

                .chat-history {
                    flex-grow: 1;
                    padding: 15px;
                    overflow-y: auto;
                    background: #f7f9fc;
                    display: flex; 
                    flex-direction: column; 
                }

                .message {
                    margin-bottom: 10px;
                    max-width: 80%;
                    padding: 8px 12px;
                    border-radius: 18px;
                    line-height: 1.4;
                    word-wrap: break-word;
                }
                .message.ai {
                    background: #e9ecef;
                    align-self: flex-start;
                    margin-right: auto;
                    border-bottom-left-radius: 4px;
                }
                .message.user {
                    background: #0078d4;
                    color: white;
                    align-self: flex-end;
                    margin-left: auto;
                    border-bottom-right-radius: 4px;
                }

                .chat-form {
                    display: flex;
                    padding: 10px;
                    border-top: 1px solid #dee2e6;
                    background: #fff;
                }
                .chat-input {
                    flex-grow: 1;
                    padding: 10px;
                    border: 1px solid #ced4da;
                    border-radius: 4px;
                    margin-right: 10px;
                }
                .chat-send {
                    background: #28a745;
                    color: white;
                    border: none;
                    padding: 10px 15px;
                    border-radius: 4px;
                    cursor: pointer;
                    transition: background 0.2s;
                }
                .chat-send:hover:not(:disabled) {
                    background: #218838;
                }
                .chat-send:disabled {
                    background: #adb5bd;
                    cursor: not-allowed;
                }
                .status-message {
                    text-align: center;
                    font-style: italic;
                    color: #6c757d;
                    padding: 5px 0;
                }
                .status-message.error {
                    color: #dc3545;
                }
            </style>

            <div class="widget-wrapper">
                <button class="chat-toggle" aria-label="Open chat assistant">
                    <span id="toggle-icon-container">${CHAT_ICON}</span>
                </button>
                
                <span class="chat-tooltip">Hey ! Can I help you?</span>

                <div class="chat-container">
                    <div class="chat-header">
                        🤖 Azure AI Assistant
                    </div>
                    <div class="chat-history" id="chat-history">
                        <div class="message ai">Hello! Ask me anything about our services.</div>
                    </div>
                    <div class="chat-form">
                        <input class="chat-input" placeholder="Type your question..." />
                        <button class="chat-send">Send</button>
                    </div>
                </div>
            </div>
        `;

          // LOGIQUE D'INTERACTION
          
          const chatContainer = shadowRoot.querySelector(".chat-container");
          const chatToggle = shadowRoot.querySelector(".chat-toggle");
          const iconContainer = shadowRoot.querySelector("#toggle-icon-container"); // 🎯 Le conteneur de l'icône
          const chatTooltip = shadowRoot.querySelector(".chat-tooltip");
          const input = shadowRoot.querySelector(".chat-input");
          const button = shadowRoot.querySelector(".chat-send");
          const historyContainer = shadowRoot.querySelector("#chat-history");

          const api = new AzureAIClient({
              baseUrl: this.getAttribute("api-url")
          });
          
          const scrollToBottom = () => {
               historyContainer.scrollTop = historyContainer.scrollHeight;
          };
          
          // --- Fonction de Bascule ---
          const toggleChat = () => {
              this.isOpen = !this.isOpen;
              if (this.isOpen) {
                  chatContainer.classList.add('is-open');
                  iconContainer.innerHTML = CLOSE_ICON; // Met l'icône 'X'
                  chatTooltip.style.display = 'none';
                  input.focus();
                  scrollToBottom();
              } else {
                  chatContainer.classList.remove('is-open');
                  iconContainer.innerHTML = CHAT_ICON; // Met l'icône Chatbot
                  chatTooltip.style.display = '';
              }
          };

          chatToggle.addEventListener("click", toggleChat);

          // --- Logique du Bouton "Send" (CORRIGÉE et fonctionnelle) ---
          button.addEventListener("click", async () => {
              const question = input.value.trim();
              if (!question) return;

              // 1. Afficher le message de l'utilisateur
              const userMessage = document.createElement('div');
              userMessage.className = 'message user';
              userMessage.textContent = question;
              historyContainer.appendChild(userMessage);

              // 2. Afficher le message de chargement de l'IA
              const loadingMessage = document.createElement('div');
              loadingMessage.className = 'status-message';
              loadingMessage.textContent = "AI is typing...";
              historyContainer.appendChild(loadingMessage);
              
              scrollToBottom();

              input.disabled = true;
              button.disabled = true;
              input.value = '';

              try {
                  const answer = await api.ask(question);
                  
                  // 3. Remplacer le message de chargement par la réponse de l'IA
                  historyContainer.removeChild(loadingMessage);

                  const aiResponse = document.createElement('div');
                  aiResponse.className = 'message ai';
                  aiResponse.innerHTML = answer;
                  historyContainer.appendChild(aiResponse);

              } catch (err) {
                  loadingMessage.className = 'status-message error';
                  loadingMessage.textContent = `Error: ${err.message}`;
              } finally {
                  input.disabled = false;
                  button.disabled = false;
                  scrollToBottom();
              }
          });
      }
  }

  customElements.define("azure-chat", AzureChat);

})();
