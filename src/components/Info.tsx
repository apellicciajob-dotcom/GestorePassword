/** Piccola "i" accanto a un'etichetta: passando il mouse (o con la tastiera) spiega a cosa serve il campo. */
export default function Info({ text }: { text: string }) {
  return (
    <span className="info" data-tip={text} tabIndex={0} role="img" aria-label={`Aiuto: ${text}`}>
      i
    </span>
  );
}
