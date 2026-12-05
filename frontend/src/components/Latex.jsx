import React, { useEffect, useRef } from 'react';

export default function Latex({ children, style }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const text = children == null ? '' : String(children);
    
    // Check if KaTeX library is loaded
    if (!window.katex) {
      containerRef.current.textContent = text;
      return;
    }

    // Split text by $$...$$ (block math) and $...$ (inline math)
    const parts = text.split(/(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/);
    
    containerRef.current.innerHTML = '';

    parts.forEach(part => {
      if (!part) return;
      if (part.length >= 4 && part.startsWith('$$') && part.endsWith('$$')) {
        const formula = part.slice(2, -2).trim();
        const blockElement = document.createElement('div');
        blockElement.className = 'katex-block-wrapper';
        blockElement.style.margin = '1rem 0';
        blockElement.style.overflowX = 'auto';
        blockElement.style.textAlign = 'center';
        try {
          window.katex.render(formula, blockElement, { displayMode: true, throwOnError: false });
        } catch (e) {
          blockElement.textContent = part;
        }
        containerRef.current.appendChild(blockElement);
      } else if (part.length >= 2 && part.startsWith('$') && part.endsWith('$')) {
        const formula = part.slice(1, -1).trim();
        const inlineElement = document.createElement('span');
        inlineElement.className = 'katex-inline-wrapper';
        try {
          window.katex.render(formula, inlineElement, { displayMode: false, throwOnError: false });
        } catch (e) {
          inlineElement.textContent = part;
        }
        containerRef.current.appendChild(inlineElement);
      } else {
        const spanNode = document.createElement('span');
        spanNode.textContent = part;
        containerRef.current.appendChild(spanNode);
      }
    });
  }, [children]);

  return <span ref={containerRef} style={style} />;
}
