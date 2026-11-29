export type MessagePart = { text: string; fill: boolean };

/**
 * Splits a message into plain text and the parts the app fills in, so
 * "Couldn’t find {show}." becomes the text, a "show" part, then ".".
 */
export function messageParts(message: string): MessagePart[] {
  return message
    .split(/(\{[a-z]+\})/)
    .filter((piece) => piece !== '')
    .map((piece) =>
      /^\{[a-z]+\}$/.test(piece)
        ? { text: piece.slice(1, -1), fill: true }
        : { text: piece, fill: false },
    );
}
