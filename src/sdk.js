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

export class AzureAIClient {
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

