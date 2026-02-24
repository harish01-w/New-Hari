import React from 'react';

const ProductImageWithWatermark = ({ 
  src, 
  alt, 
  style = {}, 
  watermarkText = 'Hari Silks',
  watermarkOpacity = 0.3,
  watermarkFontSize = '24px',
  onError,
  ...props 
}) => {
  return (
    <div style={{
      position: 'relative',
      display: 'inline-block',
      width: '100%',
      ...style
    }}>
      <img
        src={src}
        alt={alt}
        style={{
          width: '100%',
          display: 'block',
          userSelect: 'none',
          ...style
        }}
        onError={onError}
        onContextMenu={(e) => e.preventDefault()}
        draggable={false}
        onDragStart={(e) => e.preventDefault()}
        onMouseDown={(e) => e.preventDefault()}
        {...props}
      />
      
      {/* Watermark Overlay */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 2,
      }}>
        <span style={{
          fontSize: watermarkFontSize,
          fontWeight: '700',
          color: `rgba(255, 255, 255, ${watermarkOpacity})`,
          textShadow: '2px 2px 4px rgba(0, 0, 0, 0.3)',
          transform: 'rotate(-45deg)',
          whiteSpace: 'nowrap',
          letterSpacing: '2px',
          fontFamily: "'Playfair Display', serif"
        }}>
          {watermarkText}
        </span>
      </div>
    </div>
  );
};

export default ProductImageWithWatermark;
