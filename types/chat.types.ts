/**
 * @module chat.types
 * Contratos de datos para el componente de chat IA (ChatBubble).
 */

/** Un mensaje en la conversación del chat */
export interface Message {
  /** Quién envió el mensaje */
  sender: 'user' | 'ai';
  /** Contenido del mensaje */
  text: string;
}
