import { nodeResolve } from '@rollup/plugin-node-resolve';

export default {
  // Le point de départ du code à analyser et inclure
  input: 'src/main.js', 
  output: {
    // Le nom du fichier de sortie
    file: 'dist/azure-chat-widget.js', 
    // Format "Immediately Invoked Function Expression" : fonctionne directement dans le navigateur
    format: 'iife', 
    // Nom de la variable globale (optionnel, mais bonne pratique)
    name: 'AzureChatWidget'
  },
  plugins: [
    // Permet à Rollup de trouver les imports locaux (comme "./sdk.js")
    nodeResolve()
  ]
};